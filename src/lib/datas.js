// Cálculo de datas comemorativas (fixas e móveis) e da sequência de dias do desafio diário.

/** Domingo de Páscoa pelo algoritmo de Meeus/Jones/Butcher (calendário gregoriano). */
export function pascoa(ano) {
  const a = ano % 19,
    b = Math.floor(ano / 100),
    c = ano % 100;
  const d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31),
    dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}

/** Data de uma regra em um ano. */
export function dataDaRegra(regra, ano) {
  if (regra.tipo === 'pascoa') {
    const p = pascoa(ano);
    return new Date(ano, p.getMonth(), p.getDate() + (regra.dias || 0));
  }
  if (regra.tipo === 'domingo') {
    const primeiro = new Date(ano, regra.mes - 1, 1);
    const ateDomingo = (7 - primeiro.getDay()) % 7;
    return new Date(ano, regra.mes - 1, 1 + ateDomingo + 7 * (regra.n - 1));
  }
  return new Date(ano, regra.mes - 1, regra.dia);
}

/** Próxima ocorrência a partir de hoje (inclusive). */
export function proximaOcorrencia(regra, hoje = new Date()) {
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const esteAno = dataDaRegra(regra, base.getFullYear());
  return esteAno >= base ? esteAno : dataDaRegra(regra, base.getFullYear() + 1);
}

const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
export function porExtenso(data, comAno = true) {
  const dia = data.getDate() === 1 ? '1º' : String(data.getDate());
  return `${dia} de ${MESES[data.getMonth()]}${comAno ? ' de ' + data.getFullYear() : ''}`;
}

const dia = texto => {
  const [a, m, d] = texto.split('-').map(Number);
  return Date.UTC(a, m - 1, d) / 86400000;
};

/**
 * Atualiza a sequência de dias seguidos do desafio diário.
 * @param {{ultimo?:string, dias?:number, melhor?:number}|null} estado
 * @param {string} hoje AAAA-MM-DD
 */
export function registrarDia(estado, hoje) {
  const e = estado && estado.ultimo ? estado : { ultimo: '', dias: 0, melhor: 0 };
  if (e.ultimo === hoje) return { ...e };
  const dias = e.ultimo && dia(hoje) - dia(e.ultimo) === 1 ? e.dias + 1 : 1;
  return { ultimo: hoje, dias, melhor: Math.max(e.melhor || 0, dias) };
}

/** Sequência que ainda vale hoje (zera se a pessoa pulou um dia). */
export function sequenciaAtual(estado, hoje) {
  if (!estado || !estado.ultimo) return 0;
  const distancia = dia(hoje) - dia(estado.ultimo);
  return distancia === 0 || distancia === 1 ? estado.dias : 0;
}
