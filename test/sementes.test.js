// Restrição nº 1 do AGENTS.md: a mesma semente gera a mesma folha para sempre. O código impresso no rodapé e os links
// compartilhados dependem disso. Se um destes valores mudar, as folhas já impressas deixam de reabrir iguais: o erro
// está na mudança do gerador, não aqui.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { ATIVIDADES } from '../src/lib/atividades.js';

const SEMENTES = ['teste01', 'abc234', 'dia-2027-01-05'];
const IMPRESSOES = {
  'caca-palavras': 'c4acef008df0',
  cruzadinha: '03838f787f75',
  sudoku: '63b513d547d9',
  labirinto: 'e05a56fe88cf',
  continhas: 'a87405ebb769',
  bingo: 'b19db52b54af',
};

const listar = (_, valor) => (valor instanceof Set || valor instanceof Map ? [...valor] : valor);

function impressao(tipo) {
  const { padrao } = ATIVIDADES[tipo];
  const hash = createHash('sha1');
  for (const s of SEMENTES) hash.update(JSON.stringify(ATIVIDADES[tipo].gerar({ ...padrao, s }, {}), listar));
  return hash.digest('hex').slice(0, 12);
}

for (const [tipo, esperada] of Object.entries(IMPRESSOES)) {
  test(`${tipo}: cada semente continua gerando exatamente a mesma folha`, () => {
    assert.equal(impressao(tipo), esperada);
  });
}

test('toda atividade com sorteio próprio tem a folha protegida aqui', () => {
  const comSorteio = Object.keys(ATIVIDADES).filter(tipo => ATIVIDADES[tipo].gerar);
  assert.deepEqual(comSorteio.sort(), Object.keys(IMPRESSOES).sort());
});

test('tabuada embaralhada: a ordem das contas de cada semente é fixa', () => {
  const { padrao, montar } = ATIVIDADES.tabuada;
  const site = { nome: 'Imprime Aí', endereco: 'exemplo.test' };
  const { folhas } = montar.call(ATIVIDADES.tabuada, { ...padrao, modo: 'embaralhada', s: 'teste01' }, { site });
  const texto = folhas.join(' ').replace(/<[^>]+>/g, ' ');
  const contas = [...texto.matchAll(/(\d+)\s*×\s*(\d+)/g)].slice(0, 8).map(m => `${m[1]}x${m[2]}`);
  assert.deepEqual(contas, ['4x6', '6x9', '6x7', '9x10', '4x2', '4x7', '7x9', '5x9']);
});
