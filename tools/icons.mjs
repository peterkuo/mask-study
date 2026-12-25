// Original MaskStudy stationery icon: warm cream paper, yellow masking tape, and crimson red sheet.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)
  ];
}

function insideRoundRect(px, py, x, y, w, h, r) {
  const cx = Math.max(x + r, Math.min(x + w - r, px));
  const cy = Math.max(y + r, Math.min(y + h - r, py));
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
const bg = [249, 248, 244];       // #F9F8F4 warm paper
const grid = [232, 229, 221];     // subtle grid
const paper = [255, 255, 255];    // notebook page
const border = [223, 219, 209];   // paper border
const ink = [64, 58, 54];         // dark rule text line
const redInk = [255, 56, 56];     // red keyword bar
const tape = [250, 204, 21];      // #FACC15 fluorescent yellow tape
const tapeStripe = [253, 224, 71];
const redSheet = [239, 68, 68];   // #EF4444 red acrylic sheet
const redEdge = [220, 38, 38];    // #DC2626 edge

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const s = n / 100;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = (x + 0.5) / s;
      const py = (y + 0.5) / s;
      let col = bg;

      // Subtle stationery grid
      if (Math.abs((px % 16) - 0) < 0.65 || Math.abs((py % 16) - 0) < 0.65) {
        col = grid;
      }

      // Rounded notebook sheet
      const inOuter = insideRoundRect(px, py, 16, 12, 68, 76, 8);
      const inInner = insideRoundRect(px, py, 18, 14, 64, 72, 6.5);
      if (inOuter) col = inInner ? paper : border;

      if (inInner) {
        // Horizontal faint ruled lines
        for (const ly of [28, 42, 56, 70]) {
          if (Math.abs(py - ly) < 0.7 && px > 24 && px < 76) col = [234, 238, 243];
        }
        // Dark prompt lines
        if (py > 24 && py < 28 && px > 25 && px < 64) col = ink;
        if (py > 52 && py < 56 && px > 25 && px < 58) col = ink;
        // Red keyword under top area
        if (py > 35 && py < 41 && px > 25 && px < 68) col = redInk;
      }

      // Yellow washi tape tilted slightly across upper keyword
      const rx = (px - 50) * Math.cos(0.06) - (py - 37) * Math.sin(0.06);
      const ry = (px - 50) * Math.sin(0.06) + (py - 37) * Math.cos(0.06);
      if (Math.abs(rx) < 33 && Math.abs(ry) < 9.5) {
        const stripe = ((rx + ry) % 8 + 8) % 8 < 3.2;
        const baseTape = stripe ? tapeStripe : tape;
        col = mix(col, baseTape, 0.94);
      }

      // Bottom crimson translucent acrylic red sheet
      if (insideRoundRect(px, py, 12, 56, 76, 32, 6)) {
        const gloss = px + py < 126 ? 0.14 : 0;
        let tinted = [
          Math.round((col[0] * redSheet[0]) / 255),
          Math.round((col[1] * redSheet[1]) / 255),
          Math.round((col[2] * redSheet[2]) / 255)
        ];
        tinted = mix(tinted, redSheet, 0.35);
        if (gloss > 0) tinted = mix(tinted, [255, 255, 255], gloss);
        if (py < 58.6) tinted = redEdge;
        col = tinted;
      }

      // Small white handle pill on top edge of red sheet
      if (insideRoundRect(px, py, 39, 51.5, 22, 8.5, 4.2)) {
        col = insideRoundRect(px, py, 40.6, 53.1, 18.8, 5.3, 2.6) ? paper : redEdge;
      }

      const idx = y * (n * 3 + 1) + 1 + x * 3;
      data[idx] = col[0];
      data[idx + 1] = col[1];
      data[idx + 2] = col[2];
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated MaskStudy icons (180, 192, 512).');
