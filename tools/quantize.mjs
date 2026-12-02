// Dev only: shrinks a screenshot into an 8-bit palette PNG so every capture stays under the gate's
// 256 KiB limit. Flat art like this loses almost nothing at 256 colours, and the file is still an
// ordinary PNG. Usage: node tools/quantize.mjs <file.png> [more.png ...]

import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';

function readChunks(buffer) {
  const chunks = [];
  let offset = 8;
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    chunks.push({ type, data: buffer.subarray(offset + 8, offset + 8 + length) });
    offset += length + 12;
  }
  return chunks;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

function decode(buffer) {
  const chunks = readChunks(buffer);
  const header = chunks.find((chunk) => chunk.type === 'IHDR').data;
  const width = header.readUInt32BE(0);
  const height = header.readUInt32BE(4);
  const depth = header[8];
  const colorType = header[9];
  const interlace = header[12];
  if (depth !== 8 || interlace !== 0 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`unsupported PNG: depth ${depth} type ${colorType} interlace ${interlace}`);
  }
  const channels = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(chunks.filter((chunk) => chunk.type === 'IDAT').map((chunk) => chunk.data)));
  const stride = width * channels;
  const pixels = Buffer.alloc(width * height * 3);
  let previous = Buffer.alloc(stride);
  let offset = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[offset];
    offset += 1;
    const line = Buffer.from(raw.subarray(offset, offset + stride));
    offset += stride;
    for (let i = 0; i < stride; i += 1) {
      const a = i >= channels ? line[i - channels] : 0;
      const b = previous[i];
      const c = i >= channels ? previous[i - channels] : 0;
      if (filter === 1) line[i] = (line[i] + a) & 0xff;
      else if (filter === 2) line[i] = (line[i] + b) & 0xff;
      else if (filter === 3) line[i] = (line[i] + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) line[i] = (line[i] + paeth(a, b, c)) & 0xff;
    }
    for (let x = 0; x < width; x += 1) {
      pixels[(y * width + x) * 3] = line[x * channels];
      pixels[(y * width + x) * 3 + 1] = line[x * channels + 1];
      pixels[(y * width + x) * 3 + 2] = line[x * channels + 2];
    }
    previous = line;
  }
  return { width, height, pixels };
}

/** Median cut over the distinct colours, then a nearest-colour map for every pixel. */
function paletteOf(pixels, max) {
  const counts = new Map();
  for (let i = 0; i < pixels.length; i += 3) {
    const key = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let boxes = [Array.from(counts.entries())];
  while (boxes.length < max) {
    let best = -1;
    let bestScore = -1;
    boxes.forEach((box, index) => {
      if (box.length < 2) return;
      for (let channel = 0; channel < 3; channel += 1) {
        let low = 255;
        let high = 0;
        for (const [key] of box) {
          const value = (key >> (16 - channel * 8)) & 0xff;
          if (value < low) low = value;
          if (value > high) high = value;
        }
        const score = (high - low) * Math.log2(box.length + 1);
        if (score > bestScore) {
          bestScore = score;
          best = index;
        }
      }
    });
    if (best < 0) break;
    const box = boxes[best];
    let channel = 0;
    let spread = -1;
    for (let c = 0; c < 3; c += 1) {
      let low = 255;
      let high = 0;
      for (const [key] of box) {
        const value = (key >> (16 - c * 8)) & 0xff;
        if (value < low) low = value;
        if (value > high) high = value;
      }
      if (high - low > spread) {
        spread = high - low;
        channel = c;
      }
    }
    const shift = 16 - channel * 8;
    box.sort((a, b) => ((a[0] >> shift) & 0xff) - ((b[0] >> shift) & 0xff));
    let total = 0;
    for (const [, count] of box) total += count;
    let running = 0;
    let split = 1;
    for (let i = 0; i < box.length - 1; i += 1) {
      running += box[i][1];
      if (running >= total / 2) {
        split = i + 1;
        break;
      }
    }
    boxes = [...boxes.slice(0, best), box.slice(0, split), box.slice(split), ...boxes.slice(best + 1)];
  }

  return boxes.filter((box) => box.length > 0).map((box) => {
    let r = 0;
    let g = 0;
    let b = 0;
    let total = 0;
    for (const [key, count] of box) {
      r += ((key >> 16) & 0xff) * count;
      g += ((key >> 8) & 0xff) * count;
      b += (key & 0xff) * count;
      total += count;
    }
    return [Math.round(r / total), Math.round(g / total), Math.round(b / total)];
  });
}

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'ascii');
  const body = Buffer.concat([head.subarray(4), data]);
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([head, data, tail]);
}

function encode(width, height, pixels, palette) {
  const index = new Map();
  const nearest = (r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    if (index.has(key)) return index.get(key);
    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < palette.length; i += 1) {
      const [pr, pg, pb] = palette[i];
      const distance = (pr - r) ** 2 + (pg - g) ** 2 + (pb - b) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    index.set(key, best);
    return best;
  };

  const stride = width + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * stride] = 0;
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 3;
      // Ordered dithering keeps the soft dusk gradients from banding.
      const threshold = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][y % 4][x % 4] / 16 - 0.5;
      const r = Math.max(0, Math.min(255, pixels[i] + threshold * 12));
      const g = Math.max(0, Math.min(255, pixels[i + 1] + threshold * 12));
      const b = Math.max(0, Math.min(255, pixels[i + 2] + threshold * 12));
      raw[y * stride + 1 + x] = nearest(Math.round(r), Math.round(g), Math.round(b));
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 3;
  const table = Buffer.alloc(palette.length * 3);
  palette.forEach(([r, g, b], i) => {
    table[i * 3] = r;
    table[i * 3 + 1] = g;
    table[i * 3 + 2] = b;
  });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('PLTE', table),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const path of process.argv.slice(2)) {
  const before = readFileSync(path);
  const { width, height, pixels } = decode(before);
  const palette = paletteOf(pixels, 256);
  const after = encode(width, height, pixels, palette);
  if (after.length >= before.length) {
    console.log(`${path}: kept as is (${before.length} bytes)`);
    continue;
  }
  writeFileSync(path, after);
  console.log(`${path}: ${before.length} -> ${after.length} bytes, ${palette.length} colours`);
}
