// Gerador de PNG sem dependências (zlib do Node) com uma fonte de pixels própria.
// Usado no build para as imagens de compartilhamento (Open Graph) e os ícones.
import { deflateSync } from 'node:zlib';
import { criarRng } from '../src/lib/rng.js';

const GLIFOS = {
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
// Acentos desenhados uma linha acima (ou abaixo, no Ç) da letra base
const ACENTOS = {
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

export class Imagem {
  constructor(largura, altura, cor = [255, 255, 255]) {
    this.w = largura;
    this.h = altura;
    this.px = Buffer.alloc(largura * altura * 3);
    this.retangulo(0, 0, largura, altura, cor);
  }
  ponto(x, y, [r, g, b], alfa = 1) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = Math.round(this.px[i] * (1 - alfa) + r * alfa);
    this.px[i + 1] = Math.round(this.px[i + 1] * (1 - alfa) + g * alfa);
    this.px[i + 2] = Math.round(this.px[i + 2] * (1 - alfa) + b * alfa);
  }
  retangulo(x, y, w, h, cor, raio = 0, alfa = 1) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (raio) {
          const dx = i < raio ? raio - i - 0.5 : i >= w - raio ? i - (w - raio) + 0.5 : 0;
          const dy = j < raio ? raio - j - 0.5 : j >= h - raio ? j - (h - raio) + 0.5 : 0;
          if (dx && dy && dx * dx + dy * dy > raio * raio) continue;
        }
        this.ponto(x + i, y + j, cor, alfa);
      }
  }
  /** Texto na fonte de pixels. escala = tamanho de cada pixel da fonte. Devolve a largura desenhada. */
  texto(texto, x, y, escala, cor) {
    let cx = x;
    for (const ch of texto.toUpperCase()) {
      const ac = ACENTOS[ch];
      const linhas = (GLIFOS[ac ? ac[0] : ch] || GLIFOS[' ']).split(' ');
      linhas.forEach((linha, j) => {
        for (let i = 0; i < 5; i++)
          if (linha[i] === '1') this.retangulo(cx + i * escala, y + j * escala, escala, escala, cor);
      });
      if (ac && ac[1])
        ac[1].split(' ').forEach((linha, j) => {
          for (let i = 0; i < 5; i++)
            if (linha[i] === '1') this.retangulo(cx + i * escala, y + (j - 3) * escala, escala, escala, cor);
        });
      if (ch === 'Ç') {
        this.retangulo(cx + 2 * escala, y + 7 * escala, escala, escala, cor);
        this.retangulo(cx + escala, y + 8 * escala, escala * 2, escala, cor);
      }
      cx += 6 * escala;
    }
    return cx - x - escala;
  }
  static larguraTexto(texto, escala) {
    return [...texto].length * 6 * escala - escala;
  }
  png() {
    const bruto = Buffer.alloc((this.w * 3 + 1) * this.h);
    for (let y = 0; y < this.h; y++) {
      bruto[y * (this.w * 3 + 1)] = 0;
      this.px.copy(bruto, y * (this.w * 3 + 1) + 1, y * this.w * 3, (y + 1) * this.w * 3);
    }
    const bloco = (tipo, dados) => {
      const cab = Buffer.alloc(8);
      cab.writeUInt32BE(dados.length, 0);
      cab.write(tipo, 4, 'ascii');
      const crc = Buffer.alloc(4);
      crc.writeUInt32BE(crc32(Buffer.concat([cab.subarray(4), dados])), 0);
      return Buffer.concat([cab, dados, crc]);
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.w, 0);
    ihdr.writeUInt32BE(this.h, 4);
    ihdr[8] = 8;
    ihdr[9] = 2; // 8 bits, RGB
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      bloco('IHDR', ihdr),
      bloco('IDAT', deflateSync(bruto, { level: 9 })),
      bloco('IEND', Buffer.alloc(0)),
    ]);
  }
}

let tabelaCrc = null;
function crc32(buf) {
  if (!tabelaCrc) {
    tabelaCrc = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      tabelaCrc[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = tabelaCrc[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const PAPEL = hex('#fbf6ec'),
  TINTA = hex('#1e2a3a'),
  CINZA = hex('#9aa3ae'),
  AMARELO = hex('#f6c445'),
  PAUTA = hex('#c9dcf2');

/** Imagem 1200 × 630 com cara de caça-palavras: a palavra em destaque no meio das letras. */
export function imagemOg({ destaque, cor = '#e4572e', marca = 'IMPRIME AÍ', rodape = '' }) {
  const img = new Imagem(1200, 630, PAPEL);
  const corTipo = hex(cor);
  img.retangulo(0, 0, 1200, 14, corTipo);
  img.retangulo(66, 58, 1080, 520, [0, 0, 0], 22, 0.08);
  img.retangulo(60, 50, 1080, 520, [255, 255, 255], 22);
  // Cabeçalho da "folha"
  img.texto(marca, 104, 96, 7, TINTA);
  img.retangulo(104, 166, 992, 4, PAUTA);
  const sub = 'ATIVIDADES PARA IMPRIMIR E JOGAR';
  img.texto(sub, 1096 - Imagem.larguraTexto(sub, 3), 118, 3, CINZA);
  // Diagrama de letras
  const colunas = 13,
    linhas = 4,
    passo = 76,
    x0 = 104 + (992 - colunas * passo) / 2,
    y0 = 204;
  const rng = criarRng(`og:${destaque}`);
  const letras = [...destaque.toUpperCase()];
  const inicio = Math.floor((colunas - letras.length) / 2);
  const linhaDestaque = 1;
  img.retangulo(
    x0 + inicio * passo - 6,
    y0 + linhaDestaque * passo - 4,
    letras.length * passo + 4,
    passo - 8,
    AMARELO,
    30
  );
  for (let l = 0; l < linhas; l++)
    for (let c = 0; c < colunas; c++) {
      const noDestaque = l === linhaDestaque && c >= inicio && c < inicio + letras.length;
      const ch = noDestaque ? letras[c - inicio] : 'ABCDEFGHIJLMNOPRSTUVXZ'[rng.int(22)];
      img.texto(ch, x0 + c * passo + 19, y0 + l * passo + 11, 6, noDestaque ? TINTA : CINZA);
    }
  if (rodape) img.texto(rodape, 104, 530, 3, corTipo);
  return img.png();
}

/** Ícone quadrado: folhinha com linhas sobre fundo laranja. */
export function icone(tamanho) {
  const img = new Imagem(tamanho, tamanho, hex('#e4572e'));
  const u = tamanho / 32;
  img.retangulo(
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
    img.retangulo(Math.round(10 * u), Math.round(y * u), Math.round(w * u), Math.max(1, Math.round(1.6 * u)), TINTA);
  img.retangulo(
    Math.round(19 * u),
    Math.round(20.2 * u),
    Math.round(3 * u),
    Math.round(3 * u),
    AMARELO,
    Math.round(1.5 * u)
  );
  return img.png();
}
