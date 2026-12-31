// Etapa 4: cada jogo é jogado até o fim, no tamanho de tela de um celular.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ATIVIDADES } from '../../src/lib/atividades.js';
import { celulasDaPalavra } from '../../src/lib/caca-palavras.js';
import { dataLocal, sementeDoDia } from '../../src/lib/rng.js';
import { DIST, etapa, ir, novaAba, ok, SAIDA } from './apoio.mjs';

const lerTema = () => JSON.parse(readFileSync(join(DIST, 'dados/tema/animais.json'), 'utf8'));
const fimVisivel = pagina =>
  pagina
    .waitForFunction(
      () => {
        const f = document.getElementById('fim');
        return f && !f.hidden && f.dataset.terminado === '1';
      },
      { timeout: 8000 }
    )
    .then(
      () => true,
      () => false
    );

/** Caça-palavras: toca na primeira e na última letra de cada palavra. */
async function cacaPalavras(pagina, tema) {
  await ir(pagina, '/jogar/caca-palavras/#s=e2e1&tema=animais&nivel=dificil&tam=m');
  await pagina.waitForSelector('.cpj-grade button');
  const { jogo } = ATIVIDADES['caca-palavras'].gerar(
    { ...ATIVIDADES['caca-palavras'].padrao, s: 'e2e1', nivel: 'dificil', tam: 'm' },
    { tema }
  );
  const naTela = await pagina.$$eval('.cpj-grade button', bs => bs.map(b => b.textContent).join(''));
  ok(
    naTela === jogo.grade.map(l => l.join('')).join(''),
    'caça-palavras: o diagrama da tela é o mesmo que a semente gera fora do navegador'
  );
  for (const palavra of jogo.palavras) {
    const cel = celulasDaPalavra(palavra);
    for (const [l, c] of [cel[0], cel[cel.length - 1]])
      await pagina.tap(`.cpj-grade button[data-l="${l}"][data-c="${c}"]`);
  }
  const achadas = await pagina.$$eval('.cpj-lista li.achada', l => l.length);
  ok(
    achadas === jogo.palavras.length && (await fimVisivel(pagina)),
    `caça-palavras: ${achadas} de ${jogo.palavras.length} palavras marcadas e tela de fim exibida`
  );
  await pagina.screenshot({ path: join(SAIDA, 'jogo-caca-palavras.png'), fullPage: true });
}

/** Sudoku: desafio do dia, até o fim, conferindo a sequência de dias. */
async function sudoku(pagina) {
  await ir(pagina, '/jogar/sudoku/');
  await pagina.waitForSelector('.sdj-grade button');
  const hoje = dataLocal();
  const diaSemana = new Date(`${hoje}T12:00:00`).getDay();
  const nivelDoDia = diaSemana === 0 || diaSemana === 6 ? 'dificil' : diaSemana <= 2 ? 'facil' : 'medio';
  const [sud] = ATIVIDADES.sudoku.gerar({ s: sementeDoDia(hoje, 'sudoku'), tam: '9', nivel: nivelDoDia, q: '1' });
  const dadas = await pagina.$$eval('.sdj-grade button', bs => bs.map(b => Number(b.textContent) || 0));
  ok(
    dadas.join('') === sud.enunciado.join(''),
    `sudoku do dia (${nivelDoDia}): o enunciado da tela confere com o gerador`
  );
  await pagina.screenshot({ path: join(SAIDA, 'jogo-sudoku-inicio.png'), fullPage: true });
  // primeiro um número errado, para ver o destaque de conflito
  const vazia = sud.enunciado.findIndex(v => !v);
  const linha = Math.floor(vazia / 9),
    repetido = sud.enunciado.slice(linha * 9, linha * 9 + 9).find(v => v);
  await pagina.tap(`.sdj-grade button[data-i="${vazia}"]`);
  await pagina.tap(`.teclado button[data-v="${repetido}"]`);
  ok(
    (await pagina.$$eval('.sdj-grade button.conflito', l => l.length)) >= 2,
    'sudoku: número repetido na linha fica destacado'
  );
  for (let i = 0; i < 81; i++) {
    if (sud.enunciado[i]) continue;
    await pagina.tap(`.sdj-grade button[data-i="${i}"]`);
    await pagina.tap(`.teclado button[data-v="${sud.solucao[i]}"]`);
  }
  const fimSudoku = await fimVisivel(pagina);
  const seq = await pagina.evaluate(() => JSON.parse(localStorage.getItem('imprimeai:sequencia:sudoku')));
  ok(
    fimSudoku && seq && seq.dias === 1 && seq.ultimo === hoje,
    'sudoku: resolvido até o fim; sequência do desafio do dia = 1 dia, guardada no aparelho'
  );
  await pagina.screenshot({ path: join(SAIDA, 'jogo-sudoku-fim.png'), fullPage: true });
  await ir(pagina, '/jogar/');
  ok(
    (await pagina.$eval('[data-seq-jogo="sudoku"]', el => el.textContent)).startsWith('Feito hoje'),
    'a página de jogos mostra "Feito hoje" para o sudoku'
  );
}

/** Cruzadinha: digita todas as letras. */
async function cruzadinha(pagina, tema) {
  await ir(pagina, '/jogar/cruzadinha/#s=e2e3&tema=animais&q=8');
  await pagina.waitForSelector('.czj-casa input');
  const { cruz } = ATIVIDADES.cruzadinha.gerar({ ...ATIVIDADES.cruzadinha.padrao, s: 'e2e3', q: '8' }, { tema });
  await pagina.evaluate(celulas => {
    for (const el of document.querySelectorAll('.czj-casa')) {
      const [l, c] = el.dataset.k.split(',').map(Number);
      const input = el.querySelector('input');
      input.value = celulas[l][c].letra;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, cruz.celulas);
  ok(
    await fimVisivel(pagina),
    `cruzadinha: ${cruz.horizontais.length + cruz.verticais.length} palavras preenchidas e tela de fim exibida`
  );
}

/** Labirinto: segue a solução pelo teclado. */
async function labirinto(pagina) {
  await ir(pagina, '/jogar/labirinto/#s=e2e4&nivel=facil');
  await pagina.waitForSelector('.lbj svg');
  const { lab } = ATIVIDADES.labirinto.gerar({ s: 'e2e4', nivel: 'facil' });
  await pagina.focus('.lbj svg').catch(() => {});
  for (let i = 1; i < lab.solucao.length; i++) {
    const [l0, c0] = lab.solucao[i - 1],
      [l1, c1] = lab.solucao[i];
    await pagina.keyboard.press(l1 > l0 ? 'ArrowDown' : l1 < l0 ? 'ArrowUp' : c1 > c0 ? 'ArrowRight' : 'ArrowLeft');
  }
  ok(await fimVisivel(pagina), `labirinto: bolinha levada até a chegada em ${lab.solucao.length - 1} passos`);
  await pagina.screenshot({ path: join(SAIDA, 'jogo-labirinto.png'), fullPage: true });
}

/** Tabuada: responde as 20 perguntas pelo teclado da tela. */
async function tabuada(pagina) {
  await ir(pagina, '/jogar/tabuada/#s=e2e5&tab=7');
  await pagina.waitForSelector('#ttj-conta');
  let respondidas = 0;
  for (let i = 0; i < 20; i++) {
    await pagina.waitForFunction(
      n =>
        /×/.test(document.getElementById('ttj-conta').textContent) &&
        document.getElementById('ttj-resp').textContent === '' &&
        document.getElementById('j-info').textContent.startsWith(`Pergunta ${n} `),
      { timeout: 5000 },
      i + 1
    );
    const [a, b] = (await pagina.$eval('#ttj-conta', el => el.textContent)).split('×').map(x => Number(x.trim()));
    for (const d of String(a * b)) await pagina.tap(`.ttj .teclado button[data-v="${d}"]`);
    respondidas++;
  }
  ok(
    (await fimVisivel(pagina)) &&
      respondidas === 20 &&
      /20 de 20/.test(await pagina.$eval('#fim-texto', el => el.textContent)),
    'treino de tabuada: 20 de 20 respostas certas e tempo registrado'
  );
  await pagina.screenshot({ path: join(SAIDA, 'jogo-tabuada.png'), fullPage: true });
}

export async function jogosAteOFim(navegador) {
  etapa('4. Jogos online jogados até o fim (celular, 390 × 844)');
  const contexto = await navegador.createBrowserContext();
  const { pagina, externas, erros } = await novaAba(contexto);
  const tema = lerTema();
  await cacaPalavras(pagina, tema);
  await sudoku(pagina);
  await cruzadinha(pagina, tema);
  await labirinto(pagina);
  await tabuada(pagina);
  ok(
    externas.length === 0 && erros.length === 0,
    `jogos: sem requisição externa nem erro${erros.length ? ': ' + erros.slice(0, 2).join(' | ') : ''}`
  );
  await contexto.close();
}
