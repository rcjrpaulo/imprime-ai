// PNG generator without dependencies (Node's zlib) with its own pixel font.
// Used in the build for the sharing images (Open Graph) and the icons.
import { deflateSync } from 'node:zlib';
import { createRng } from '../src/lib/rng.js';

const GLYPHS = {
  A: '01110 10001 10001 11111 10001 10001 10001',
  B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110',
  D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111',
  F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01110',
  H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110',
  J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001',
  L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001',
  N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101',
  R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110',
  T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001',
  X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100',
  Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110',
  1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00010 00100 01000 11111',
  3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010',
  5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110',
  7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110',
  9: '01110 10001 10001 01111 00001 00010 01100',
  '-': '00000 00000 00000 01110 00000 00000 00000',
  '.': '00000 00000 00000 00000 00000 01100 01100',
  '/': '00001 00001 00010 00100 01000 10000 10000',
  ' ': '00000 00000 00000 00000 00000 00000 00000',
  '×': '00000 10001 01010 00100 01010 10001 00000',
  '+': '00000 00100 00100 11111 00100 00100 00000',
};
// Accents drawn one row above (or below, in the Ç) the base letter
const ACCENTS = {
  Á: ['A', '00010 00100'],
  É: ['E', '00010 00100'],
  Í: ['I', '00010 00100'],
  Ó: ['O', '00010 00100'],
  Ú: ['U', '00010 00100'],
  Ã: ['A', '01101 10110'],
  Õ: ['O', '01101 10110'],
  Â: ['A', '00100 01010'],
  Ê: ['E', '00100 01010'],
  Ô: ['O', '00100 01010'],
  Ç: ['C', null],
};

export class Image {
  constructor(width, height, color = [255, 255, 255]) {
    this.w = width;
    this.h = height;
    this.px = Buffer.alloc(width * height * 3);
    this.rectangle(0, 0, width, height, color);
  }
  point(x, y, [r, g, b], alpha = 1) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = Math.round(this.px[i] * (1 - alpha) + r * alpha);
    this.px[i + 1] = Math.round(this.px[i + 1] * (1 - alpha) + g * alpha);
    this.px[i + 2] = Math.round(this.px[i + 2] * (1 - alpha) + b * alpha);
  }
  rectangle(x, y, w, h, color, radius = 0, alpha = 1) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (radius) {
          const dx = i < radius ? radius - i - 0.5 : i >= w - radius ? i - (w - radius) + 0.5 : 0;
          const dy = j < radius ? radius - j - 0.5 : j >= h - radius ? j - (h - radius) + 0.5 : 0;
          if (dx && dy && dx * dx + dy * dy > radius * radius) continue;
        }
        this.point(x + i, y + j, color, alpha);
      }
  }
  /** Text in the pixel font. scale = size of each font pixel. Returns the width drawn. */
  text(text, x, y, scale, color) {
    let cx = x;
    for (const ch of text.toUpperCase()) {
      const ac = ACCENTS[ch];
      const rows = (GLYPHS[ac ? ac[0] : ch] || GLYPHS[' ']).split(' ');
      rows.forEach((row, j) => {
        for (let i = 0; i < 5; i++)
          if (row[i] === '1') this.rectangle(cx + i * scale, y + j * scale, scale, scale, color);
      });
      if (ac && ac[1])
        ac[1].split(' ').forEach((row, j) => {
          for (let i = 0; i < 5; i++)
            if (row[i] === '1') this.rectangle(cx + i * scale, y + (j - 3) * scale, scale, scale, color);
        });
      if (ch === 'Ç') {
        this.rectangle(cx + 2 * scale, y + 7 * scale, scale, scale, color);
        this.rectangle(cx + scale, y + 8 * scale, scale * 2, scale, color);
      }
      cx += 6 * scale;
    }
    return cx - x - scale;
  }
  static textWidth(text, scale) {
    return [...text].length * 6 * scale - scale;
  }
  png() {
    const raw = Buffer.alloc((this.w * 3 + 1) * this.h);
    for (let y = 0; y < this.h; y++) {
      raw[y * (this.w * 3 + 1)] = 0;
      this.px.copy(raw, y * (this.w * 3 + 1) + 1, y * this.w * 3, (y + 1) * this.w * 3);
    }
    const block = (type, data) => {
      const header = Buffer.alloc(8);
      header.writeUInt32BE(data.length, 0);
      header.write(type, 4, 'ascii');
      const crc = Buffer.alloc(4);
      crc.writeUInt32BE(crc32(Buffer.concat([header.subarray(4), data])), 0);
      return Buffer.concat([header, data, crc]);
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.w, 0);
    ihdr.writeUInt32BE(this.h, 4);
    ihdr[8] = 8;
    ihdr[9] = 2; // 8 bits, RGB
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      block('IHDR', ihdr),
      block('IDAT', deflateSync(raw, { level: 9 })),
      block('IEND', Buffer.alloc(0)),
    ]);
  }
}

let crcTable = null;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const PAPER = hex('#fbf6ec'),
  INK = hex('#1e2a3a'),
  GREY = hex('#9aa3ae'),
  YELLOW = hex('#f6c445'),
  RULED = hex('#c9dcf2');

/** 1200 × 630 image that looks like a word search: the word highlighted among the letters. */
export function ogImage({ highlight, color = '#e4572e', brand = 'IMPRIME AÍ', footer = '' }) {
  const img = new Image(1200, 630, PAPER);
  const typeColor = hex(color);
  img.rectangle(0, 0, 1200, 14, typeColor);
  img.rectangle(66, 58, 1080, 520, [0, 0, 0], 22, 0.08);
  img.rectangle(60, 50, 1080, 520, [255, 255, 255], 22);
  // Header of the "sheet"
  img.text(brand, 104, 96, 7, INK);
  img.rectangle(104, 166, 992, 4, RULED);
  const sub = 'ATIVIDADES PARA IMPRIMIR E JOGAR';
  img.text(sub, 1096 - Image.textWidth(sub, 3), 118, 3, GREY);
  // Diagram of letters
  const columns = 13,
    rows = 4,
    step = 76,
    x0 = 104 + (992 - columns * step) / 2,
    y0 = 204;
  const rng = createRng(`og:${highlight}`);
  const letters = [...highlight.toUpperCase()];
  const start = Math.floor((columns - letters.length) / 2);
  const highlightRow = 1;
  img.rectangle(x0 + start * step - 6, y0 + highlightRow * step - 4, letters.length * step + 4, step - 8, YELLOW, 30);
  for (let l = 0; l < rows; l++)
    for (let c = 0; c < columns; c++) {
      const inHighlight = l === highlightRow && c >= start && c < start + letters.length;
      const ch = inHighlight ? letters[c - start] : 'ABCDEFGHIJLMNOPRSTUVXZ'[rng.int(22)];
      img.text(ch, x0 + c * step + 19, y0 + l * step + 11, 6, inHighlight ? INK : GREY);
    }
  if (footer) img.text(footer, 104, 530, 3, typeColor);
  return img.png();
}

/** Square icon: little sheet with lines on an orange background. */
export function icon(size) {
  const img = new Image(size, size, hex('#e4572e'));
  const u = size / 32;
  img.rectangle(
    Math.round(7 * u),
    Math.round(4 * u),
    Math.round(18 * u),
    Math.round(24 * u),
    [255, 255, 255],
    Math.round(2 * u)
  );
  for (const [y, w] of [
    [9, 12],
    [13, 12],
    [17, 12],
    [21, 7],
  ])
    img.rectangle(Math.round(10 * u), Math.round(y * u), Math.round(w * u), Math.max(1, Math.round(1.6 * u)), INK);
  img.rectangle(
    Math.round(19 * u),
    Math.round(20.2 * u),
    Math.round(3 * u),
    Math.round(3 * u),
    YELLOW,
    Math.round(1.5 * u)
  );
  return img.png();
}
