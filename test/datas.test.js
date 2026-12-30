import test from 'node:test';
import assert from 'node:assert/strict';
import { pascoa, dataDaRegra, proximaOcorrencia, porExtenso, registrarDia, sequenciaAtual } from '../src/lib/datas.js';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

test('Páscoa em anos conhecidos', () => {
  assert.equal(iso(pascoa(2024)), '2024-03-31');
  assert.equal(iso(pascoa(2025)), '2025-04-20');
  assert.equal(iso(pascoa(2026)), '2026-04-05');
  assert.equal(iso(pascoa(2027)), '2027-03-28');
  assert.equal(iso(pascoa(2028)), '2028-04-16');
});

test('Carnaval, Dia das Mães e Dia dos Pais', () => {
  assert.equal(iso(dataDaRegra({ tipo: 'pascoa', dias: -47 }, 2026)), '2026-02-17');
  assert.equal(iso(dataDaRegra({ tipo: 'pascoa', dias: -47 }, 2027)), '2027-02-09');
  assert.equal(iso(dataDaRegra({ tipo: 'domingo', n: 2, mes: 5 }, 2026)), '2026-05-10');
  assert.equal(iso(dataDaRegra({ tipo: 'domingo', n: 2, mes: 5 }, 2027)), '2027-05-09');
  assert.equal(iso(dataDaRegra({ tipo: 'domingo', n: 2, mes: 8 }, 2026)), '2026-08-09');
  assert.equal(iso(dataDaRegra({ tipo: 'domingo', n: 2, mes: 8 }, 2027)), '2027-08-08');
  assert.equal(iso(dataDaRegra({ tipo: 'fixa', dia: 12, mes: 10 }, 2027)), '2027-10-12');
});

test('próxima ocorrência vira o ano quando a data já passou', () => {
  const hoje = new Date(2026, 11, 30);
  assert.equal(iso(proximaOcorrencia({ tipo: 'fixa', dia: 25, mes: 12 }, hoje)), '2027-12-25');
  assert.equal(iso(proximaOcorrencia({ tipo: 'fixa', dia: 31, mes: 12 }, hoje)), '2026-12-31');
  assert.equal(iso(proximaOcorrencia({ tipo: 'fixa', dia: 30, mes: 12 }, hoje)), '2026-12-30');
  assert.equal(iso(proximaOcorrencia({ tipo: 'pascoa', dias: 0 }, hoje)), '2027-03-28');
  assert.equal(porExtenso(new Date(2027, 2, 28)), '28 de março de 2027');
  assert.equal(porExtenso(new Date(2027, 0, 1), false), '1º de janeiro');
});

test('sequência de dias do desafio diário', () => {
  let e = registrarDia(null, '2026-12-30');
  assert.deepEqual(e, { ultimo: '2026-12-30', dias: 1, melhor: 1 });
  assert.deepEqual(registrarDia(e, '2026-12-30'), e, 'repetir no mesmo dia não conta de novo');
  e = registrarDia(e, '2026-12-31');
  e = registrarDia(e, '2027-01-01');
  assert.deepEqual(e, { ultimo: '2027-01-01', dias: 3, melhor: 3 }, 'atravessa a virada do ano');
  assert.equal(sequenciaAtual(e, '2027-01-01'), 3);
  assert.equal(sequenciaAtual(e, '2027-01-02'), 3, 'ainda dá tempo de jogar hoje');
  assert.equal(sequenciaAtual(e, '2027-01-03'), 0, 'pulou um dia: zera');
  e = registrarDia(e, '2027-01-05');
  assert.deepEqual(e, { ultimo: '2027-01-05', dias: 1, melhor: 3 });
  assert.equal(sequenciaAtual(null, '2027-01-05'), 0);
});
