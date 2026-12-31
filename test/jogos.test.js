// Jogos online: joga de verdade (clique, teclado e arrasto) até o fim, com o relógio controlado pelo teste.
import test from 'node:test';
import assert from 'node:assert/strict';
import { construir } from './apoio/site.mjs';
import { abrir } from './apoio/navegador.mjs';
import { ATIVIDADES } from '../src/lib/atividades.js';
import { gerarSudoku } from '../src/lib/sudoku.js';
import { celulasDaPalavra } from '../src/lib/caca-palavras.js';

const site = construir('jogos');
assert.equal(site.codigo, 0, site.texto);
const jogar = async (jogo, hash = '', op = {}) =>
  (await abrir(site, `/jogar/${jogo}/`, { hash, ...op })).importar(`jogo-${jogo}.js`);
const tema = slug => JSON.parse(site.ler(`dados/tema/${slug}.json`));
const acabou = pg => !pg.$('#fim').hidden;
const seq = (ultimo, dias, melhor = dias) => JSON.stringify({ ultimo, dias, melhor });

// ---------------------------------------------------------------- sudoku
const S4 = 'tam=4&nivel=facil&s=abc';
const sud4 = gerarSudoku({ tamanho: 4, nivel: 'facil', semente: 'abc' });
const vazias = sud4.enunciado.flatMap((v, i) => (v ? [] : [i]));
const casa = (pg, i) => pg.$(`.sdj-grade [data-i="${i}"]`);
const numero = (pg, v) => pg.clicar(`.teclado [data-v="${v}"]`);
const preencher = async (pg, casas) => {
  for (const i of casas) {
    await pg.clicar(casa(pg, i));
    await numero(pg, sud4.solucao[i]);
  }
};

test('sudoku: resolver até o fim para o relógio e mostra o tempo', async () => {
  const pg = await jogar('sudoku', S4);
  assert.equal(pg.texto('.titulo-jogo'), 'Sudoku 4 × 4, nível fácil');
  assert.equal(pg.$('#jogo-opcoes').hidden, false);
  assert.equal(pg.$('#jogo-opcoes [name=tam]').value, '4');
  assert.match(pg.$('#j-imprimir').href, /\/imprime-ai\/sudoku\/#s=abc&tam=4&nivel=facil&q=1$/);
  await preencher(pg, vazias.slice(1));
  assert.equal(pg.texto('#j-info'), 'Faltam 1 casa');
  await pg.passar(65000);
  assert.match(pg.texto('#j-tempo'), /^01:0\d$/);
  await preencher(pg, vazias.slice(0, 1));
  assert.equal(pg.texto('#j-info'), 'Completo!');
  assert.ok(acabou(pg));
  assert.match(pg.texto('#fim-texto'), /^Tempo: 01:0\d\. Sudoku 4 × 4 resolvido\.$/);
  const parado = pg.texto('#j-tempo');
  await pg.passar(60000);
  assert.equal(pg.texto('#j-tempo'), parado);
  await numero(pg, sud4.solucao[vazias[0]]);
  assert.equal(pg.window.localStorage.getItem('imprimeai:sequencia:sudoku'), null, 'jogo livre não conta na sequência');
});

test('sudoku: casa fixa não muda, repetido fica marcado e apagar desfaz', async () => {
  const pg = await jogar('sudoku', S4);
  const fixa = sud4.enunciado.findIndex(Boolean);
  await pg.clicar(casa(pg, fixa));
  await numero(pg, (sud4.enunciado[fixa] % 4) + 1);
  assert.equal(casa(pg, fixa).textContent, String(sud4.enunciado[fixa]));
  assert.match(casa(pg, fixa).getAttribute('aria-label'), /\(fixa\)$/);
  const i = vazias.find(v => sud4.enunciado.some((o, j) => o && Math.floor(j / 4) === Math.floor(v / 4)));
  const repetido = sud4.enunciado.find((o, j) => o && Math.floor(j / 4) === Math.floor(i / 4));
  await pg.clicar(casa(pg, i));
  await numero(pg, repetido);
  assert.ok(casa(pg, i).classList.contains('conflito'));
  await numero(pg, 0);
  assert.equal(casa(pg, i).textContent, '');
  assert.equal(pg.$('.sdj-grade .conflito'), null);
  // completo, mas com repetidos
  await preencher(pg, vazias);
  await pg.clicar(casa(pg, i));
  await numero(pg, repetido);
  assert.equal(pg.texto('#j-info'), 'Há números repetidos: confira as casas em vermelho');
  pg.evento('.sdj-grade', 'click');
  pg.evento('.teclado', 'click');
  assert.equal(casa(pg, i).textContent, String(repetido), 'clique fora dos botões não faz nada');
});

test('sudoku: teclado anda sem sair da grade, digita e apaga', async () => {
  const pg = await jogar('sudoku', S4);
  const sel = () => Number(pg.$('.sdj-grade .sel').dataset.i);
  await pg.clicar(casa(pg, 0));
  const tecla = k => pg.tecla(casa(pg, sel()), k);
  tecla('ArrowUp');
  tecla('ArrowLeft');
  assert.equal(sel(), 0);
  tecla('ArrowRight');
  tecla('ArrowDown');
  assert.equal(sel(), 5);
  tecla('ArrowLeft');
  tecla('ArrowLeft');
  assert.equal(sel(), 4, 'não pula para a linha de cima');
  tecla('ArrowDown');
  tecla('ArrowDown');
  tecla('ArrowDown');
  assert.equal(sel(), 12);
  assert.equal(tecla('Tab').defaultPrevented, false);
  await pg.clicar(casa(pg, vazias[0]));
  tecla('9');
  assert.equal(casa(pg, vazias[0]).textContent, '', '9 não existe no 4 × 4');
  tecla('3');
  assert.equal(casa(pg, vazias[0]).textContent, '3');
  for (const k of ['Backspace', 'Delete', '0']) {
    tecla('2');
    tecla(k);
    assert.equal(casa(pg, vazias[0]).textContent, '');
  }
});

test('sudoku: progresso salvo volta conferido; lixo no armazenamento vira casa vazia', async () => {
  const chave = 'imprimeai:sudoku:abc:4:facil';
  const salvo = sud4.solucao.slice();
  salvo[vazias[0]] = '<b>';
  salvo[vazias[1]] = 99;
  salvo[vazias[2]] = -1;
  const pg = await jogar('sudoku', S4, { guardado: { [chave]: JSON.stringify(salvo) } });
  assert.deepEqual(
    [0, 1, 2].map(k => casa(pg, vazias[k]).textContent),
    ['', '', '']
  );
  assert.equal(casa(pg, vazias[3]).textContent, String(sud4.solucao[vazias[3]]));
  await preencher(pg, vazias.slice(0, 1));
  assert.equal(pg.guardado(chave)[vazias[0]], sud4.solucao[vazias[0]]);
  const curto = await jogar('sudoku', S4, { guardado: { [chave]: '[1]' } });
  assert.equal(casa(curto, vazias[3]).textContent, '');
  const pronto = await jogar('sudoku', S4, { guardado: { [chave]: JSON.stringify(sud4.solucao) } });
  assert.ok(acabou(pronto));
  assert.equal(pronto.$('.sdj-grade .sel'), null);
  pronto.tecla('.sdj', '1');
  await numero(pronto, 1);
  assert.equal(pronto.guardado(chave).join(), sud4.solucao.join());
});

test('sudoku: teclar depois de "Novo jogo" não mexe no jogo anterior nem termina o novo', async () => {
  const pg = await jogar('sudoku', S4);
  await preencher(pg, vazias.slice(1));
  await pg.clicar(casa(pg, vazias[0]));
  await pg.irPara('tam=4&nivel=facil&s=outro');
  const anterior = pg.window.localStorage.getItem('imprimeai:sudoku:abc:4:facil');
  pg.tecla(pg.$('.sdj-grade .sel'), String(sud4.solucao[vazias[0]]));
  assert.equal(pg.window.localStorage.getItem('imprimeai:sudoku:abc:4:facil'), anterior);
  assert.equal(acabou(pg), false);
});

test('sudoku do dia: a dificuldade muda com o dia da semana e o formato 6 × 6 tem teclado próprio', async () => {
  for (const [dia, nivel] of [
    ['2026-12-28', 'fácil'],
    ['2026-12-30', 'médio'],
    ['2026-12-27', 'difícil'],
    ['2026-12-26', 'difícil'],
  ]) {
    const pg = await jogar('sudoku', '', { agora: `${dia}T09:00:00` });
    assert.equal(pg.texto('.titulo-jogo'), `Sudoku 9 × 9, nível ${nivel}`, dia);
  }
  const seis = await jogar('sudoku', 'tam=6&nivel=constructor&s=a');
  assert.equal(seis.texto('.titulo-jogo'), 'Sudoku 6 × 6, nível fácil');
  assert.equal(seis.$$('.teclado button').length, 7);
});

// ---------------------------------------------------------------- comum
const correrAteOFim = async (pg, op) => {
  const { lab } = ATIVIDADES.labirinto.gerar(op);
  for (let i = 1; i < lab.solucao.length && !acabou(pg); i++) {
    const [l, c] = posicao(pg);
    const aqui = lab.solucao.findIndex(([a, b]) => a === l && b === c);
    const [nl, nc] = lab.solucao[aqui + 1];
    await pg.clicar(`.direcional [data-d="${nl - l},${nc - c}"]`);
  }
  return lab;
};
const posicao = pg => ['cy', 'cx'].map(a => (Number(pg.$('#lbj-bola').getAttribute(a)) - 5) / 10);

test('desafio do dia: concluir aumenta a sequência, uma vez só por dia', async () => {
  const op = { agora: '2026-12-30T09:00:00', guardado: { 'imprimeai:sequencia:labirinto': seq('2026-12-29', 4, 9) } };
  const pg = await jogar('labirinto', '', op);
  assert.equal(pg.texto('#j-seq'), 'Sequência: 4 dias');
  assert.equal(pg.$('[data-modo=dia]').getAttribute('aria-pressed'), 'true');
  assert.equal(pg.$('#jogo-opcoes').hidden, true);
  const s = new URLSearchParams(pg.$('#j-imprimir').href.split('#')[1]).get('s');
  await correrAteOFim(pg, { s, nivel: 'medio' });
  assert.match(pg.texto('#fim-texto'), /Desafio de hoje concluído: 5 dias seguidos \(recorde: 9\)\. Volte amanhã!/);
  assert.deepEqual(pg.guardado('imprimeai:sequencia:labirinto'), { ultimo: '2026-12-30', dias: 5, melhor: 9 });
  await pg.clicar('#j-reiniciar');
  assert.equal(acabou(pg), false);
  await correrAteOFim(pg, { s, nivel: 'medio' });
  assert.equal(pg.guardado('imprimeai:sequencia:labirinto').dias, 5);
});

test('primeiro dia da sequência, com armazenamento bloqueado: joga normalmente', async () => {
  const pg = await jogar('labirinto', '', { semArmazenamento: true });
  assert.equal(pg.texto('#j-seq'), '');
  const s = new URLSearchParams(pg.$('#j-imprimir').href.split('#')[1]).get('s');
  await correrAteOFim(pg, { s, nivel: 'medio' });
  assert.match(pg.texto('#fim-texto'), /concluído: 1 dia seguido \(recorde: 1\)/);
  const um = await jogar('labirinto', '', { guardado: { 'imprimeai:sequencia:labirinto': seq('2026-12-30', 1) } });
  assert.equal(um.texto('#j-seq'), 'Sequência: 1 dia');
});

test('modos: jogo livre guarda as opções no endereço, mudar opção sorteia outro e o desafio limpa o endereço', async () => {
  const pg = await jogar('labirinto');
  await pg.clicar('[data-modo=livre]');
  assert.equal(pg.hash().nivel, 'medio');
  assert.match(pg.hash().s, /^[A-Za-z0-9-]+$/);
  assert.equal(pg.$('#jogo-opcoes').hidden, false);
  const antes = pg.hash().s;
  await pg.digitar('#jogo-opcoes [name=nivel]', 'facil', 'change');
  assert.equal(pg.hash().nivel, 'facil');
  assert.notEqual(pg.hash().s, antes);
  assert.match(pg.texto('.titulo-jogo'), /Labirinto fácil/);
  assert.equal(pg.evento('#jogo-opcoes', 'submit').defaultPrevented, true);
  await pg.clicar('#j-novo');
  assert.equal(pg.hash().nivel, 'facil', 'novo jogo mantém as opções');
  await pg.clicar('[data-modo=dia]');
  assert.equal(pg.window.location.hash, '');
  assert.equal(pg.$('#jogo-opcoes').hidden, true);
});

test('copiar o link: o do dia sai limpo, o do jogo livre leva o jogo; sem permissão, orienta', async () => {
  const dia = await jogar('labirinto');
  await dia.clicar('#fim-copiar');
  assert.deepEqual(dia.copiados, ['https://rcjrpaulo.github.io/imprime-ai/jogar/labirinto/']);
  assert.equal(dia.texto('#fim-copiar'), 'Link copiado!');
  const livre = await jogar('labirinto', 'nivel=facil&s=abc', { copiar: 'nao' });
  await livre.clicar('#fim-copiar');
  assert.equal(livre.texto('#fim-copiar'), 'Copie o endereço do navegador');
  assert.deepEqual(livre.copiados, []);
});

test('tema que não existe ou nome de tema malicioso: mensagem clara, sem pedir nada fora do site', async () => {
  const pg = await jogar('caca-palavras', 'tema=nao-existe&s=a');
  assert.equal(pg.texto('#palco'), 'Não deu para montar o jogo: Não foi possível carregar /dados/tema/nao-existe.json');
  const mau = await jogar('caca-palavras', 'tema=../../x&s=a');
  assert.deepEqual(mau.pedidos, ['/imprime-ai/dados/tema/animais.json']);
  const { buscarJson } = await import('../src/cliente/jogo-comum.js');
  await assert.rejects(buscarJson('//mau.example/x.json'), /Tema desconhecido/);
  const semDicas = await jogar('cruzadinha', 'tema=praia&s=a');
  assert.equal(
    semDicas.texto('#palco'),
    'Não deu para montar o jogo: Este tema não tem dicas para cruzadinha. Escolha outro tema.'
  );
});

test('rede lenta: o jogo pedido por último é o que fica na tela', async () => {
  for (const jogo of ['caca-palavras', 'cruzadinha']) {
    const pg = await jogar(jogo, 'tema=animais&s=a');
    const rapido = globalThis.fetch;
    const liberar = [];
    globalThis.fetch = async (url, op) => {
      if (/frutas|nao-existe/.test(url))
        await new Promise(r => {
          liberar.push(r);
        });
      return rapido(url, op);
    };
    await pg.irPara('tema=frutas&s=b');
    await pg.irPara('tema=nao-existe&s=b');
    await pg.irPara('tema=animais&s=c');
    for (const r of liberar) r();
    await pg.assentar();
    assert.equal(pg.texto('.titulo-jogo'), 'Tema: Animais', jogo);
  }
  // O mesmo para o desafio do dia, trocado por um jogo livre antes de carregar
  const pg = await jogar('caca-palavras', 'tema=animais&s=a');
  const rapido = globalThis.fetch;
  let liberar;
  globalThis.fetch = async (url, op) => {
    if (/temas\.json/.test(url))
      await new Promise(r => {
        liberar = r;
      });
    return rapido(url, op);
  };
  await pg.clicar('[data-modo=dia]');
  await pg.irPara('tema=frutas&s=z');
  liberar();
  await pg.assentar();
  assert.equal(pg.texto('.titulo-jogo'), 'Tema: Frutas');
  assert.equal(pg.$('[data-modo=livre]').getAttribute('aria-pressed'), 'true');
});

// ---------------------------------------------------------------- labirinto
test('labirinto: parede segura, seta corre pelo corredor, voltar apaga o rastro', async () => {
  const pg = await jogar('labirinto', 'nivel=facil&s=abc');
  const rastro = () => pg.$('#lbj-rastro').getAttribute('points').split(' ').length;
  assert.equal(pg.texto('#j-info'), '0 passos');
  pg.tecla(pg.document.body, 'ArrowUp');
  assert.deepEqual(posicao(pg), [0, 0]);
  const { lab } = ATIVIDADES.labirinto.gerar({ s: 'abc', nivel: 'facil' });
  const [l, c] = lab.solucao[1];
  const [ida, volta] = l ? ['s', 'w'] : ['d', 'a'];
  const ev = pg.tecla(pg.document.body, ida);
  assert.equal(ev.defaultPrevented, true);
  assert.notDeepEqual(posicao(pg), [0, 0]);
  const longe = rastro();
  pg.tecla(pg.document.body, volta);
  assert.ok(rastro() < longe);
  assert.ok(c || l);
  assert.equal(pg.tecla(pg.document.body, 'x').defaultPrevented, false);
  const onde = posicao(pg);
  pg.tecla('#jogo-opcoes select', ida);
  assert.deepEqual(posicao(pg), onde, 'seta dentro do formulário não move a bolinha');
  pg.evento('.direcional', 'click');
  assert.deepEqual(posicao(pg), onde);
});

test('labirinto: arrastar o dedo pelo caminho leva até a estrela', async () => {
  const pg = await jogar('labirinto', 'nivel=facil&s=arr');
  const { lab } = ATIVIDADES.labirinto.gerar({ s: 'arr', nivel: 'facil' });
  const W = lab.colunas * 10 + 6,
    H = lab.linhas * 10 + 6;
  const svg = pg.$('#palco svg');
  pg.posicionar(svg, W, H);
  const em = (tipo, [l, c]) => pg.ponteiro(svg, tipo, c * 10 + 8, l * 10 + 8);
  em('pointermove', lab.solucao[1]);
  assert.deepEqual(posicao(pg), [0, 0], 'sem encostar o dedo, nada anda');
  em('pointerdown', [0, 0]);
  em('pointermove', [lab.linhas - 1, lab.colunas - 1]);
  assert.equal(acabou(pg), false, 'não atravessa parede pulando para o fim');
  em('pointercancel', [0, 0]);
  await pg.clicar('#j-reiniciar');
  const svg2 = pg.$('#palco svg');
  pg.posicionar(svg2, W, H);
  const em2 = (tipo, [l, c]) => pg.ponteiro(svg2, tipo, c * 10 + 8, l * 10 + 8);
  em2('pointerdown', [0, 0]);
  em2('pointermove', lab.solucao[1]);
  assert.equal(pg.texto('#j-info'), '1 passo');
  for (const p of lab.solucao.slice(2)) em2('pointermove', p);
  em2('pointerup', lab.solucao.at(-1));
  assert.match(
    pg.texto('#fim-texto'),
    new RegExp(`em ${lab.solucao.length - 1} passos \\(o caminho mais curto tem ${lab.solucao.length - 1}\\)`)
  );
  const passos = pg.texto('#j-info');
  pg.tecla(pg.document.body, 'ArrowUp');
  assert.notEqual(passos, '0 passos');
});

test('labirinto: arrasto na diagonal desvia da parede pelo lado aberto', async () => {
  // Labirinto em que só dá para descer na primeira casa
  let s = 0;
  while (ATIVIDADES.labirinto.gerar({ s: `d${s}`, nivel: 'facil' }).lab.casas[0][0] !== 4) s++;
  const { lab } = ATIVIDADES.labirinto.gerar({ s: `d${s}`, nivel: 'facil' });
  const pg = await jogar('labirinto', `nivel=facil&s=d${s}`);
  const svg = pg.$('#palco svg');
  pg.posicionar(svg, lab.colunas * 10 + 6, lab.linhas * 10 + 6);
  pg.ponteiro(svg, 'pointerdown', 8, 8);
  pg.ponteiro(svg, 'pointermove', 38, 18);
  assert.ok(posicao(pg)[0] >= 1, 'desceu, porque à direita há parede');
});

// ---------------------------------------------------------------- caça-palavras
const caca = (op, dados) =>
  ATIVIDADES['caca-palavras'].gerar({ ...ATIVIDADES['caca-palavras'].padrao, ...op }, { tema: dados }).jogo;
const toque = (pg, [l, c]) => {
  const x = c * 10 + 5,
    y = l * 10 + 5;
  pg.ponteiro('#cpj-quadro', 'pointerdown', x, y);
  pg.ponteiro('#cpj-quadro', 'pointerup', x, y);
};
const arrastar = (pg, [l0, c0], [l1, c1]) => {
  pg.ponteiro('#cpj-quadro', 'pointerdown', c0 * 10 + 5, l0 * 10 + 5);
  pg.ponteiro('#cpj-quadro', 'pointermove', c1 * 10 + 5, l1 * 10 + 5);
  pg.ponteiro('#cpj-quadro', 'pointerup', c1 * 10 + 5, l1 * 10 + 5);
};
const pontas = p => {
  const cel = celulasDaPalavra(p);
  return [cel[0], cel.at(-1)];
};

test('caça-palavras: achar todas arrastando, tocando e ao contrário termina o jogo', async () => {
  const pg = await jogar('caca-palavras', 'tema=animais&nivel=dificil&tam=p&s=abc');
  const jogo = caca({ s: 'abc', nivel: 'dificil', tam: 'p' }, tema('animais'));
  pg.posicionar('.cpj-grade', jogo.colunas * 10, jogo.linhas * 10);
  assert.equal(pg.texto('#j-info'), `0 de ${jogo.palavras.length} palavras`);
  assert.equal(
    pg
      .$$('.cpj-grade button')
      .map(b => b.textContent)
      .join(''),
    jogo.grade.flat().join('')
  );
  jogo.palavras.forEach((p, i) => {
    const [a, b] = pontas(p);
    if (i % 3 === 0) arrastar(pg, a, b);
    else if (i % 3 === 1) {
      toque(pg, b);
      toque(pg, a);
    } else arrastar(pg, b, a);
    assert.equal(pg.$$('.cpj-lista .achada').length, i + 1, p.texto);
  });
  assert.equal(pg.$$('#cpj-achadas line').length, jogo.palavras.length);
  assert.match(pg.texto('#fim-texto'), new RegExp(`Você encontrou as ${jogo.palavras.length} palavras`));
});

test('caça-palavras: seleção errada, toque repetido, botão direito e cancelamento não marcam nada', async () => {
  const pg = await jogar('caca-palavras', 'tema=animais&nivel=facil&tam=p&s=abc');
  const jogo = caca({ s: 'abc', nivel: 'facil', tam: 'p' }, tema('animais'));
  pg.posicionar('.cpj-grade', jogo.colunas * 10, jogo.linhas * 10);
  const [a, b] = pontas(jogo.palavras[0]);
  const Q = '#cpj-quadro';
  arrastar(pg, [0, 0], [1, 0]);
  toque(pg, a);
  assert.ok(pg.$('.ancora'));
  toque(pg, a);
  assert.equal(pg.$('.ancora'), null);
  pg.ponteiro(Q, 'pointerdown', a[1] * 10 + 5, a[0] * 10 + 5, { button: 2 });
  pg.ponteiro(Q, 'pointermove', b[1] * 10 + 5, b[0] * 10 + 5);
  pg.ponteiro(Q, 'pointerup', b[1] * 10 + 5, b[0] * 10 + 5);
  pg.ponteiro(Q, 'pointerdown', a[1] * 10 + 5, a[0] * 10 + 5);
  pg.ponteiro(Q, 'pointermove', b[1] * 10 + 5, b[0] * 10 + 5);
  assert.equal(pg.$('#cpj-previa').getAttribute('visibility'), 'visible');
  pg.ponteiro(Q, 'pointermove', a[1] * 10 + 5, a[0] * 10 + 5);
  pg.ponteiro(Q, 'pointercancel', 0, 0);
  assert.equal(pg.$('#cpj-previa').getAttribute('visibility'), 'hidden');
  assert.equal(pg.$$('.achada').length, 0);
  // Arrasto torto: a prévia se ajusta à direção válida mais próxima e não sai do quadro
  pg.ponteiro(Q, 'pointerdown', 5, 25);
  pg.ponteiro(Q, 'pointermove', 95, 1000);
  const v = n => Number(pg.$('#cpj-previa').getAttribute(n));
  assert.ok(v('x2') === v('x1') || Math.abs(v('x2') - v('x1')) === Math.abs(v('y2') - v('y1')));
  assert.ok(v('y2') <= jogo.linhas && v('x2') <= jogo.colunas);
  pg.ponteiro(Q, 'pointercancel', 0, 0);
  pg.ponteiro(Q, 'pointerdown', 5, 25);
  pg.ponteiro(Q, 'pointermove', 95, -40);
  assert.ok(v('y2') >= 0);
  pg.ponteiro(Q, 'pointerup', 5, 25);
  assert.ok(pg.$('.ancora'), 'voltar ao começo vale como um toque');
});

test('caça-palavras: dá para jogar só com o teclado', async () => {
  const pg = await jogar('caca-palavras', 'nivel=facil&tam=p&s=abc&lista=bola,casa,dado,vaca');
  assert.equal(pg.texto('.titulo-jogo'), 'Lista personalizada');
  assert.deepEqual(pg.pedidos, []);
  assert.match(pg.$('#j-imprimir').href, /\/caca-palavras\/#s=abc&nivel=facil&tam=p&lista=bola/);
  const jogo = caca({ s: 'abc', nivel: 'facil', tam: 'p', lista: 'bola,casa,dado,vaca' }, null);
  const foco = () => {
    const b = pg.$('.cpj-grade [tabindex="0"]');
    return [Number(b.dataset.l), Number(b.dataset.c)];
  };
  const tecla = k => pg.tecla('.cpj-grade [tabindex="0"]', k);
  const ir = ([l, c]) => {
    while (foco()[0] !== l) tecla(foco()[0] < l ? 'ArrowDown' : 'ArrowUp');
    while (foco()[1] !== c) tecla(foco()[1] < c ? 'ArrowRight' : 'ArrowLeft');
  };
  tecla('ArrowUp');
  tecla('ArrowLeft');
  assert.deepEqual(foco(), [0, 0]);
  assert.equal(tecla('a').defaultPrevented, false);
  pg.tecla('.cpj-grade', 'Enter');
  for (const p of jogo.palavras) {
    const [a, b] = pontas(p);
    ir(a);
    tecla('Enter');
    ir(b);
    tecla(' ');
  }
  assert.ok(acabou(pg));
});

test('desafio do dia do caça-palavras e da cruzadinha: mesmo tema para todo mundo no mesmo dia', async () => {
  const titulo = async (jogo, agora) => (await jogar(jogo, '', { agora })).texto('.titulo-jogo');
  for (const jogo of ['caca-palavras', 'cruzadinha']) {
    const dias = [];
    for (const d of ['2026-12-28', '2026-12-29', '2026-12-30']) dias.push(await titulo(jogo, `${d}T08:00:00`));
    assert.equal(await titulo(jogo, '2026-12-28T22:00:00'), dias[0]);
    assert.ok(new Set(dias).size > 1);
  }
});

// ---------------------------------------------------------------- cruzadinha
const cruzada = (op, dados) =>
  ATIVIDADES.cruzadinha.gerar({ ...ATIVIDADES.cruzadinha.padrao, ...op }, { tema: dados }).cruz;
const CZ = 'tema=animais&q=6&s=abc';
const cruz = cruzada({ s: 'abc', q: '6' }, tema('animais'));
const entrada = (pg, l, c) => pg.$(`[data-k="${l},${c}"] input`);
const casasDe = (p, h) => Array.from({ length: p.tamanho }, (_, i) => [p.l + (h ? 0 : i), p.c + (h ? i : 0)]);
const palavras = [
  ...cruz.horizontais.map(p => ({ ...p, h: true, casas: casasDe(p, true) })),
  ...cruz.verticais.map(p => ({ ...p, h: false, casas: casasDe(p, false) })),
];
const botaoDica = p => `.czj-listas [data-id="${p.h ? 'h' : 'v'}${p.numero}"]`;

test('cruzadinha: tocar na dica e digitar; o cursor anda sozinho até completar', async () => {
  const pg = await jogar('cruzadinha', CZ);
  assert.equal(pg.texto('#j-info'), `0 de ${palavras.length} palavras`);
  for (const p of palavras) {
    await pg.clicar(botaoDica(p));
    if (acabou(pg)) break;
    assert.equal(
      pg.texto('#czj-dica'),
      `${p.numero} ${p.h ? 'horizontal' : 'vertical'}: ${p.dica} (${p.tamanho} letras)`
    );
    for (const [i, [l, c]] of p.casas.entries()) {
      entrada(pg, l, c).focus();
      await pg.digitar(entrada(pg, l, c), p.chave[i].toLowerCase());
      if (i < p.tamanho - 1) assert.equal(pg.document.activeElement, entrada(pg, ...p.casas[i + 1]));
    }
    assert.ok(pg.$(botaoDica(p)).classList.contains('feita'));
  }
  assert.match(pg.texto('#fim-texto'), new RegExp(`Cruzadinha completa, com ${palavras.length} palavras`));
  await pg.clicar(botaoDica(palavras[0]));
  assert.equal(
    pg.document.activeElement,
    entrada(pg, ...palavras[0].casas[0]),
    'palavra completa: volta à primeira letra'
  );
  await pg.clicar('#czj-letra');
  assert.ok(acabou(pg));
});

test('cruzadinha: conferir pinta certo e errado, revelar corrige, acento e número são tratados', async () => {
  const pg = await jogar('cruzadinha', CZ);
  const p = palavras[0];
  const [a, b] = p.casas.map(x => entrada(pg, ...x));
  await pg.clicar(botaoDica(p));
  await pg.digitar(a, 'á');
  assert.equal(a.value, 'A');
  await pg.digitar(a, '7');
  assert.equal(a.value, '');
  await pg.digitar(a, p.chave[0]);
  await pg.digitar(b, p.chave[1] === 'Z' ? 'X' : 'Z');
  await pg.clicar('#czj-conferir');
  assert.ok(a.parentElement.classList.contains('certa') && b.parentElement.classList.contains('errada'));
  await pg.clicar('#czj-letra');
  assert.equal(b.value, p.chave[1]);
  assert.equal(b.parentElement.classList.contains('errada'), false);
  const sem = await jogar('cruzadinha', CZ);
  await sem.clicar('#czj-letra');
  assert.equal(
    sem.$$('.czj-casa input').filter(i => i.value).length,
    1,
    'sem palavra escolhida, revela a primeira casa'
  );
});

test('cruzadinha: segundo toque no cruzamento troca a direção; teclas andam e apagam', async () => {
  const pg = await jogar('cruzadinha', CZ);
  const h = palavras.find(p => p.h),
    chave = x => x.join();
  const v = palavras.find(p => !p.h && p.casas.some(x => h.casas.map(chave).includes(chave(x))));
  const cruzamento = h.casas.find(x => v.casas.map(chave).includes(chave(x)));
  const el = entrada(pg, ...cruzamento);
  const primeira = entrada(pg, ...h.casas[0]);
  assert.equal(
    pg.tecla(primeira, 'ArrowRight').defaultPrevented,
    false,
    'sem palavra escolhida, as setas não fazem nada'
  );
  el.focus();
  await pg.clicar(el);
  assert.match(pg.texto('#czj-dica'), / horizontal: /);
  await pg.clicar(el);
  assert.match(pg.texto('#czj-dica'), / vertical: /);
  const soUma = h.casas.find(x => !palavras.some(p => !p.h && p.casas.map(chave).includes(chave(x))));
  entrada(pg, ...soUma).focus();
  await pg.clicar(entrada(pg, ...soUma));
  await pg.clicar(entrada(pg, ...soUma));
  assert.match(pg.texto('#czj-dica'), / horizontal: /);
  const soV = v.casas.find(x => !palavras.some(p => p.h && p.casas.map(chave).includes(chave(x))));
  entrada(pg, ...soV).focus();
  assert.match(pg.texto('#czj-dica'), / vertical: /);

  await pg.clicar(botaoDica(h));
  primeira.focus();
  assert.equal(pg.tecla(primeira, 'ArrowRight').defaultPrevented, true);
  const segunda = entrada(pg, ...h.casas[1]);
  assert.equal(pg.document.activeElement, segunda);
  pg.tecla(segunda, 'ArrowLeft');
  assert.equal(pg.document.activeElement, primeira);
  pg.tecla(primeira, 'ArrowLeft');
  assert.equal(pg.document.activeElement, primeira, 'fora do diagrama não anda');
  assert.equal(pg.tecla(primeira, 'q').defaultPrevented, false);
  pg.tecla(primeira, 'Backspace');
  assert.equal(pg.document.activeElement, primeira);
  await pg.digitar(primeira, 'A');
  assert.equal(pg.document.activeElement, segunda);
  pg.tecla(segunda, 'Backspace');
  assert.equal(primeira.value, '', 'apagar em casa vazia limpa a anterior');
  assert.equal(pg.document.activeElement, primeira);
  el.focus();
  const [l, c] = cruzamento;
  const abaixo = v.casas.find(x => x[0] === l + 1);
  const mov = abaixo ? ['ArrowDown', abaixo] : ['ArrowUp', [l - 1, c]];
  pg.tecla(el, mov[0]);
  assert.equal(pg.document.activeElement, entrada(pg, ...mov[1]));
  pg.evento('.czj-listas', 'click');
});

test('cruzadinha com lista própria: dica maliciosa aparece como texto e não há pedido de rede', async () => {
  const lista = 'gato = <img src=x onerror=alert(1)>\npato = nada\nrato = roe\ntatu = cava';
  const pg = await jogar('cruzadinha', new URLSearchParams({ s: 'abc', q: '6', lista }).toString());
  assert.equal(pg.texto('.titulo-jogo'), 'Lista personalizada');
  assert.equal(pg.$('#palco img'), null);
  assert.match(pg.texto('.czj-listas'), /<img src=x/);
  assert.deepEqual(pg.pedidos, []);
  assert.match(pg.$('#j-imprimir').href, /\/cruzadinha\/#s=abc&q=6&lista=/);
});

// ---------------------------------------------------------------- tabuada
const conta = pg => pg.texto('#ttj-conta').split(' × ').map(Number);
const responder = async (pg, valor, comTeclado) => {
  for (const d of String(valor))
    if (comTeclado) pg.tecla(pg.document.body, d);
    else await pg.clicar(`.teclado [data-v="${d}"]`);
};
const acertarTodas = async (pg, antesDaUltima = async () => {}) => {
  for (let i = 0; i < 20; i++) {
    if (i === 19) await antesDaUltima();
    const [a, b] = conta(pg);
    await responder(pg, a * b, i % 2);
    await pg.passar(280);
  }
};

test('tabuada: vinte certas terminam o treino e registram o recorde; mais lento não bate', async () => {
  const chave = 'imprimeai:tabuada:recorde:7';
  const pg = await jogar('tabuada', 'tab=7&s=abc');
  assert.equal(pg.texto('.titulo-jogo'), 'Tabuada do 7: 20 perguntas');
  assert.equal(pg.texto('#j-info'), 'Pergunta 1 de 20');
  await acertarTodas(pg);
  assert.match(pg.texto('#fim-texto'), /20 de 20 certas\. Novo recorde neste aparelho!/);
  assert.ok(pg.guardado(chave) > 0);
  await pg.clicar('.teclado [data-v="1"]');
  assert.equal(pg.texto('#ttj-resp'), '', 'depois do fim o teclado não faz nada');
  const lento = await jogar('tabuada', 'tab=7&s=abc', { guardado: { [chave]: '2' } });
  await acertarTodas(lento, () => lento.passar(90000));
  assert.match(lento.texto('#fim-texto'), /Seu recorde: 00:02\./);
  assert.equal(lento.guardado(chave), 2);
  for (const lixo of ['"<b>"', '-5', '1e999', '99999999']) {
    const outro = await jogar('tabuada', 'tab=7&s=abc', { guardado: { [chave]: lixo } });
    await acertarTodas(outro);
    assert.match(outro.texto('#fim-texto'), /Novo recorde/, lixo);
  }
});

test('tabuada: erro mostra a conta certa e entra na revisão do fim', async () => {
  const pg = await jogar('tabuada', 'tab=2,3&s=abc');
  assert.equal(pg.texto('.titulo-jogo'), 'Tabuadas do 2, 3: 20 perguntas');
  const [a, b] = conta(pg);
  const errado = String(a * b).replace(/\d/g, d => (d === '9' ? '8' : '9'));
  await responder(pg, errado);
  assert.equal(pg.texto('#ttj-retorno'), `${a} × ${b} = ${a * b}`);
  await responder(pg, 1);
  assert.equal(pg.texto('#ttj-resp'), errado, 'enquanto mostra a correção, não aceita outra resposta');
  await pg.passar(1500);
  for (let i = 1; i < 20; i++) {
    const [x, y] = conta(pg);
    await responder(pg, x * y);
    await pg.passar(280);
  }
  assert.match(pg.texto('#fim-texto'), /19 de 20 certas\. Revise as contas/);
  assert.deepEqual(
    pg.$$('#ttj-erros li').map(li => li.textContent),
    [`${a} × ${b} = ${a * b}`]
  );
  assert.equal(pg.window.localStorage.getItem('imprimeai:tabuada:recorde:2,3'), null);
});

test('tabuada: apagar, OK, Enter e teclas em campos do formulário', async () => {
  const pg = await jogar('tabuada', 'tab=10&s=abc');
  const corpo = pg.document.body;
  while (conta(pg)[1] === 1) await pg.irPara(`tab=10&s=x${Math.random().toString(36).slice(2, 6)}`);
  pg.tecla(corpo, 'Enter');
  assert.equal(pg.texto('#ttj-retorno'), '', 'sem número, OK não faz nada');
  pg.tecla(corpo, '5');
  assert.equal(pg.texto('#ttj-resp'), '5');
  pg.tecla(corpo, 'Backspace');
  assert.equal(pg.texto('#ttj-resp'), '');
  pg.tecla(corpo, 'x');
  assert.equal(pg.texto('#ttj-resp'), '');
  const marcar = pg.$('.ttj-tabs input');
  pg.tecla(marcar, '5');
  assert.equal(pg.texto('#ttj-resp'), '5', 'com o foco na caixa de escolha ainda dá para digitar');
  await pg.clicar('.teclado [data-v=apagar]');
  marcar.type = 'text';
  pg.tecla(marcar, '5');
  assert.equal(pg.texto('#ttj-resp'), '');
  pg.evento('.teclado', 'click');
  await pg.clicar('.teclado [data-v="5"]');
  await pg.clicar('.teclado [data-v=ok]');
  assert.match(pg.$('#ttj-retorno').className, /errado/);
});

test('tabuada: escolher as tabuadas do treino; desmarcar todas mantém o jogo; lista inválida usa 2 a 9', async () => {
  const pg = await jogar('tabuada', 'tab=5&s=abc');
  const caixas = () => pg.$$('.ttj-tabs input');
  caixas()[4].checked = false;
  pg.evento(caixas()[4], 'change');
  await pg.assentar();
  assert.equal(pg.hash().tab, '5');
  caixas()[4].checked = true;
  caixas()[6].checked = true;
  pg.evento(caixas()[6], 'change');
  await pg.assentar();
  assert.equal(pg.hash().tab, '5,7');
  assert.equal(pg.texto('.titulo-jogo'), 'Tabuadas do 5, 7: 20 perguntas');
  await pg.irPara('tab=99,0&s=abc');
  assert.equal(pg.texto('.titulo-jogo'), 'Tabuadas do 2 ao 9: 20 perguntas');
  await pg.irPara('tab=2,3,4,5,6,7,8,10&s=abc');
  assert.equal(pg.texto('.titulo-jogo'), 'Tabuadas do 2, 3, 4, 5, 6, 7, 8, 10: 20 perguntas');
  await pg.clicar('#j-novo');
  assert.equal(pg.hash().tab, '2,3,4,5,6,7,8,10', 'novo jogo mantém as tabuadas');
  await pg.clicar('[data-modo=dia]');
  assert.equal(pg.$('.ttj-tabs'), null, 'no desafio do dia não há escolha');
});

test('site sem basePath: "Novo jogo" no desafio do dia abre o jogo livre com as tabuadas padrão', async () => {
  const raiz = construir('jogos-raiz', { config: { baseUrl: 'https://exemplo.test', basePath: '' } });
  const pg = await (await abrir(raiz, '/jogar/tabuada/')).importar('jogo-tabuada.js');
  await pg.clicar('#j-novo');
  assert.equal(pg.hash().tab, '2,3,4,5,6,7,8,9');
  assert.equal(pg.$('[data-modo=livre]').getAttribute('aria-pressed'), 'true');
  const lab = await (await abrir(raiz, '/jogar/labirinto/')).importar('jogo-labirinto.js');
  assert.match(lab.$('#j-imprimir').getAttribute('href'), /^\/labirinto\/#s=/);
  const folha = await (await abrir(raiz, '/sudoku/')).importar('oficina.js');
  assert.match(folha.$('#btn-jogar').getAttribute('href'), /^\/jogar\/sudoku\/#s=/);
});

test('tabuada: recomeçar logo depois da última resposta não termina o treino novo', async () => {
  const pg = await jogar('tabuada', 'tab=7&s=abc');
  for (let i = 0; i < 20; i++) {
    const [a, b] = conta(pg);
    await responder(pg, a * b);
    if (i < 19) await pg.passar(280);
  }
  await pg.clicar('#j-reiniciar');
  await pg.passar(2000);
  assert.equal(acabou(pg), false);
  assert.equal(pg.texto('#j-info'), 'Pergunta 1 de 20');
  pg.tecla(pg.document.body, '1');
  assert.equal(pg.texto('#ttj-resp'), '1', 'o teclado do treino anterior foi desligado');
});
