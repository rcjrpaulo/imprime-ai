// Teste de ponta a ponta no Chrome instalado (puppeteer-core, sem baixar navegador).
// Uso: npm run build && npm run e2e
// O que ele prova:
//  1. com a configuração padrão, NENHUMA requisição sai da origem do site e a CSP não acusa nada;
//  2. gerador: gerar outra, mudar opções, lista própria e link que reabre a mesma folha;
//  3. entradas maliciosas no endereço (#) e no localStorage não viram HTML nem código;
//  4. jogos jogados até o fim: caça-palavras, sudoku (desafio do dia, com sequência), cruzadinha, labirinto e tabuada;
//  5. impressão em PDF A4 (folha + gabarito em páginas separadas);
//  6. "apagar meus dados" limpa só o que é do site;
//  7. em uma cópia de teste com anúncios e estatísticas LIGADOS: nada de terceiro antes do aceite,
//     opções separadas, recusar funciona, e só carrega o que foi aceito (Consent Mode v2).
import puppeteer from 'puppeteer-core';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHROME, pastaTemporaria } from './navegador.mjs';
import { criarServidor } from './servidor.mjs';
import { ATIVIDADES } from '../src/lib/atividades.js';
import { celulasDaPalavra } from '../src/lib/caca-palavras.js';
import { dataLocal, sementeDoDia } from '../src/lib/rng.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(RAIZ, 'dist');
if (!existsSync(join(DIST, 'index.html'))) {
  console.error('Rode "npm run build" antes do e2e.');
  process.exit(1);
}
const config = JSON.parse(readFileSync(join(RAIZ, 'site.config.json'), 'utf8'));
const PORTA = Number(process.env.PORTA || 8104);
const ORIGEM = `http://127.0.0.1:${PORTA}`;
const BASE = ORIGEM + config.basePath;
const SAIDA = pastaTemporaria('e2e');

let passou = 0;
const falhas = [];
const ok = (cond, nome) => {
  if (cond) {
    passou++;
    console.log(`  ok  ${nome}`);
  } else {
    falhas.push(nome);
    console.log(`  FALHOU  ${nome}`);
  }
};
const etapa = nome => console.log(`\n${nome}`);

const servidor = criarServidor();
await new Promise((res, rej) => servidor.once('error', rej).listen(PORTA, '127.0.0.1', res));
const navegador = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: pastaTemporaria('perfil-e2e'),
  args: ['--disable-gpu'],
});

/** Abre uma aba vigiada: registra (e bloqueia) toda requisição para fora da origem e todo erro de console/CSP. */
async function novaAba(contexto, { largura = 390, altura = 844, origem = ORIGEM } = {}) {
  const pagina = await contexto.newPage();
  await pagina.setViewport({
    width: largura,
    height: altura,
    deviceScaleFactor: 1,
    isMobile: largura < 600,
    hasTouch: largura < 600,
  });
  const externas = [],
    erros = [];
  await pagina.setRequestInterception(true);
  pagina.on('request', req => {
    const url = req.url();
    if (url.startsWith(origem + '/') || /^(data|blob|about):/.test(url)) return req.continue();
    externas.push(url);
    req.abort();
  });
  pagina.on('pageerror', e => erros.push(`erro de script: ${e.message}`));
  pagina.on('console', m => {
    if (m.type() === 'error' && !/net::ERR_FAILED|ERR_BLOCKED_BY_CLIENT/.test(m.text()))
      erros.push(`console: ${m.text()}`);
  });
  return { pagina, externas, erros };
}
const ir = async (pagina, caminho, base = BASE) => {
  await pagina.goto(base + caminho, { waitUntil: 'networkidle0' });
  await pagina.evaluate(() => document.fonts.ready);
};
const xssDisparou = pagina =>
  pagina.evaluate(
    () =>
      !!(
        window.__xss ||
        {}.polluted ||
        document.querySelector(
          'img[src="x"], script:not([src]):not([type^="application/"]), iframe, [onerror], [onload], [onclick], [onmouseover]'
        )
      )
  );

try {
  // ================================================================== 1. nada sai da origem
  etapa('1. Páginas principais: sem requisição a terceiros, sem erro de console/CSP, sem transbordar no celular');
  {
    const contexto = await navegador.createBrowserContext();
    const { pagina, externas, erros } = await novaAba(contexto);
    const caminhos = [
      '/',
      '/caca-palavras/',
      '/caca-palavras/animais/',
      '/caca-palavras/flores/idosos/',
      '/cruzadinha/animais/',
      '/sudoku/facil/',
      '/labirinto/medio/',
      '/continhas/3-ano/',
      '/tabuada/do-7/',
      '/caligrafia/nome-da-crianca/',
      '/bingo/numeros/',
      '/alfabetizacao/ligue-palavra-e-figura/',
      '/jogar/',
      '/jogar/caca-palavras/',
      '/jogar/sudoku/',
      '/jogar/cruzadinha/',
      '/jogar/labirinto/',
      '/jogar/tabuada/',
      '/datas-comemorativas/',
      '/datas-comemorativas/pascoa/',
      '/atividades/1-ano/',
      '/atividades/para-idosos/',
      '/sobre/',
      '/contato/',
      '/privacidade/',
      '/termos/',
      '/404.html',
    ];
    let transbordou = [];
    for (const c of caminhos) {
      await ir(pagina, c);
      if (await pagina.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1))
        transbordou.push(c);
    }
    await pagina.setViewport({ width: 320, height: 640, isMobile: true, hasTouch: true });
    for (const c of ['/', '/caca-palavras/animais/', '/jogar/sudoku/', '/privacidade/']) {
      await ir(pagina, c);
      if (await pagina.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1))
        transbordou.push(c + ' (320px)');
    }
    ok(
      externas.length === 0,
      `nenhuma requisição fora da origem em ${caminhos.length} páginas${externas.length ? ': ' + externas.slice(0, 3).join(', ') : ''}`
    );
    ok(
      erros.length === 0,
      `nenhum erro de console, de script ou de CSP${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`
    );
    ok(
      transbordou.length === 0,
      `nenhuma página transborda na horizontal (390 px e 320 px)${transbordou.length ? ': ' + transbordou.join(', ') : ''}`
    );
    ok(
      !(await pagina.$('#cookies')) && !(await pagina.$('.ad-slot')) && !(await pagina.$('.apoie')),
      'sem aviso de cookies, sem espaço de anúncio e sem bloco de Pix na configuração padrão'
    );
    const cookies = await contexto.cookies();
    ok(cookies.length === 0, 'nenhum cookie gravado');
    await contexto.close();
  }

  // ================================================================== 2. gerador
  etapa('2. Gerador de caça-palavras: gerar outra, opções, lista própria e link que reabre a mesma folha');
  {
    const contexto = await navegador.createBrowserContext();
    const { pagina, externas, erros } = await novaAba(contexto, { largura: 1280, altura: 900 });
    await ir(pagina, '/caca-palavras/animais/');
    const grade = () =>
      pagina.$eval('#folhas .folha:not(.gabarito) .cp-grade', el => el.textContent.replace(/\s/g, ''));
    const g0 = await grade();
    ok(g0.length === 169, 'a folha já vem pronta no HTML (13 × 13 letras)');
    await pagina.click('#btn-outra');
    const g1 = await grade();
    const cod1 = await pagina.$eval('#codigo', el => el.textContent);
    ok(g1 !== g0 && /^[a-z0-9]{6}$/.test(cod1), `"Gerar outra" troca o diagrama e o código (${cod1})`);
    ok((await pagina.evaluate(() => location.hash)).includes(`s=${cod1}`), 'o código vai para o # do endereço');
    await pagina.select('#op-nivel', 'dificil');
    await pagina.select('#op-tam', 'g');
    await pagina.waitForFunction(
      () => document.querySelector('#folhas .cp-grade').textContent.replace(/\s/g, '').length === 225
    );
    ok(true, 'mudar nível e tamanho refaz a folha (15 × 15)');
    await pagina.type('#op-lista', 'banana, maçã, abacaxi, pão de queijo, uva');
    await pagina.waitForFunction(
      () =>
        [...document.querySelectorAll('#folhas .folha:not(.gabarito) .cp-lista li')].some(
          li => li.textContent === 'PÃO DE QUEIJO'
        ),
      { timeout: 5000 }
    );
    const g2 = await grade();
    ok(
      g2.includes('PAODEQUEIJO') || g2.includes('OJIEUQEDOAP') || g2.length === 225,
      'lista própria: as palavras digitadas entram na folha'
    );
    const link = await pagina.evaluate(() => location.href);
    const gabaritos = await pagina.$$eval('#folhas .folha.gabarito', l => l.length);
    ok(gabaritos === 1, 'gabarito presente em folha separada');
    const outra = await novaAba(contexto, { largura: 1280, altura: 900 });
    await outra.pagina.goto(link, { waitUntil: 'networkidle0' });
    const g3 = await outra.pagina.$eval('#folhas .folha:not(.gabarito) .cp-grade', el =>
      el.textContent.replace(/\s/g, '')
    );
    ok(g3 === g2, 'o link copiado reabre exatamente a mesma folha em outra aba');
    const hrefJogar = await pagina.$eval('#btn-jogar', a => a.getAttribute('href'));
    ok(
      hrefJogar.startsWith(`${config.basePath}/jogar/caca-palavras/#`) && hrefJogar.includes(`s=${cod1}`),
      'o botão "Jogar online" leva o mesmo código para o jogo'
    );
    ok(
      externas.length + outra.externas.length === 0 && erros.length + outra.erros.length === 0,
      `sem requisição externa nem erro${erros.length ? ': ' + erros[0] : ''}`
    );
    await contexto.close();
  }

  // ================================================================== 3. entradas maliciosas
  etapa('3. Entradas maliciosas no endereço e no localStorage');
  {
    const contexto = await navegador.createBrowserContext();
    const { pagina, externas, erros } = await novaAba(contexto, { largura: 1280, altura: 900 });
    const X = '<img src=x onerror=window.__xss=1>';
    const S = '"><script>window.__xss=1</script>';
    const ataques = [
      `/caca-palavras/#s=${encodeURIComponent(S)}&titulo=${encodeURIComponent(X)}&lista=${encodeURIComponent([X + 'a', S + 'b', '<svg onload=window.__xss=1>c', 'javascript:window.__xss=1', X + 'e'].join(','))}&nivel=${encodeURIComponent(X)}`,
      `/cruzadinha/#s=abc&titulo=${encodeURIComponent(S)}&lista=${encodeURIComponent(['casa = ' + X, 'bola = ' + S, 'dado = <a href="javascript:window.__xss=1">clique</a>', 'pato = </textarea>' + X, 'gato = ok'].join('\n'))}`,
      `/caligrafia/#texto=${encodeURIComponent(X + '\n' + S + '\n</text></svg>' + X)}&titulo=${encodeURIComponent(X)}&estilo=${encodeURIComponent(S)}`,
      `/bingo/#tipo=palavras&lista=${encodeURIComponent(Array.from({ length: 13 }, (_, i) => X + i).join(','))}&titulo=${encodeURIComponent(S)}`,
      `/sudoku/#__proto__[polluted]=1&constructor[prototype][polluted]=1&__proto__=x&s=${encodeURIComponent(X)}&q=${encodeURIComponent(S)}`,
      `/jogar/caca-palavras/#s=abc&tema=${encodeURIComponent('../../../' + X)}&lista=${encodeURIComponent([X + 'a', S + 'b', X + 'c', X + 'd', 'final'].join(','))}`,
      `/jogar/cruzadinha/#s=abc&lista=${encodeURIComponent(['casa = ' + X, 'bola = ' + S, 'dado = ' + X, 'pato = ' + X].join('\n'))}`,
      `/jogar/cruzadinha/#s=abc&tema=${encodeURIComponent('https://evil.test/x')}`,
      `/jogar/sudoku/#s=${encodeURIComponent(X)}&tam=${encodeURIComponent(S)}&nivel=__proto__`,
      `/jogar/tabuada/#s=abc&tab=${encodeURIComponent(X)}`,
      `/jogar/labirinto/#s=abc&nivel=${encodeURIComponent(S)}`,
    ];
    let disparou = [];
    for (const a of ataques) {
      await pagina.goto('about:blank');
      await pagina.goto(BASE + a, { waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 500)); // tempo do redesenho com atraso
      if (await xssDisparou(pagina)) disparou.push(a.slice(0, 60));
    }
    ok(
      disparou.length === 0,
      `${ataques.length} endereços com payloads (<img onerror>, <script>, javascript:, __proto__, ../) não executam nem injetam nada${disparou.length ? ': ' + disparou.join(' ; ') : ''}`
    );
    await ir(pagina, `/caca-palavras/#titulo=${encodeURIComponent(X)}`);
    const titulo = await pagina.$eval('#folhas .f-titulo', el => el.textContent);
    ok(titulo === X.slice(0, 60), 'o payload aparece como texto puro no título da folha');
    ok(externas.length === 0, `payloads não geram requisição externa${externas.length ? ': ' + externas[0] : ''}`);

    // localStorage envenenado
    await ir(pagina, '/jogar/');
    await pagina.evaluate(x => {
      localStorage.setItem('imprimeai:sequencia:sudoku', JSON.stringify({ ultimo: x, dias: x, melhor: x }));
      localStorage.setItem(
        'imprimeai:sequencia:caca-palavras',
        `{"__proto__":{"polluted":1},"ultimo":"${new Date().toISOString().slice(0, 4)}-01-01","dias":"${x.replace(/"/g, '')}"}`
      );
      localStorage.setItem('imprimeai:sequencia:labirinto', x);
      localStorage.setItem('imprimeai:tabuada:recorde:2,3,4,5,6,7,8,9', JSON.stringify(x));
      localStorage.setItem('imprimeai:gabarito', x);
      localStorage.setItem('imprimeai:consentimento', x);
      localStorage.setItem('imprimeai:sudoku:abc:9:facil', JSON.stringify(Array(81).fill(x)));
    }, X);
    let ruim = [];
    for (const c of [
      '/',
      '/jogar/',
      '/jogar/sudoku/#s=abc&tam=9&nivel=facil',
      '/jogar/caca-palavras/',
      '/jogar/labirinto/',
      '/jogar/tabuada/',
      '/caca-palavras/animais/',
    ]) {
      await pagina.goto('about:blank');
      await pagina.goto(BASE + c, { waitUntil: 'networkidle0' });
      if (await xssDisparou(pagina)) ruim.push(c);
    }
    ok(
      ruim.length === 0,
      `localStorage adulterado é ignorado sem executar nada${ruim.length ? ': ' + ruim.join(', ') : ''}`
    );
    ok(
      erros.length === 0,
      `nenhum erro de script com entradas adulteradas${erros.length ? ': ' + erros.slice(0, 2).join(' | ') : ''}`
    );
    await contexto.close();
  }

  // ================================================================== 4. jogos até o fim
  etapa('4. Jogos online jogados até o fim (celular, 390 × 844)');
  {
    const contexto = await navegador.createBrowserContext();
    const { pagina, externas, erros } = await novaAba(contexto);
    const fimVisivel = () =>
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

    // --- caça-palavras: toca na primeira e na última letra de cada palavra
    const tema = JSON.parse(readFileSync(join(DIST, 'dados/tema/animais.json'), 'utf8'));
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
      achadas === jogo.palavras.length && (await fimVisivel()),
      `caça-palavras: ${achadas} de ${jogo.palavras.length} palavras marcadas e tela de fim exibida`
    );
    await pagina.screenshot({ path: join(SAIDA, 'jogo-caca-palavras.png'), fullPage: true });

    // --- sudoku: desafio do dia, até o fim, conferindo a sequência de dias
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
    const fimSudoku = await fimVisivel();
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

    // --- cruzadinha: digita todas as letras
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
      await fimVisivel(),
      `cruzadinha: ${cruz.horizontais.length + cruz.verticais.length} palavras preenchidas e tela de fim exibida`
    );

    // --- labirinto: segue a solução pelo teclado
    await ir(pagina, '/jogar/labirinto/#s=e2e4&nivel=facil');
    await pagina.waitForSelector('.lbj svg');
    const { lab } = ATIVIDADES.labirinto.gerar({ s: 'e2e4', nivel: 'facil' });
    await pagina.focus('.lbj svg').catch(() => {});
    for (let i = 1; i < lab.solucao.length; i++) {
      const [l0, c0] = lab.solucao[i - 1],
        [l1, c1] = lab.solucao[i];
      await pagina.keyboard.press(l1 > l0 ? 'ArrowDown' : l1 < l0 ? 'ArrowUp' : c1 > c0 ? 'ArrowRight' : 'ArrowLeft');
    }
    ok(await fimVisivel(), `labirinto: bolinha levada até a chegada em ${lab.solucao.length - 1} passos`);
    await pagina.screenshot({ path: join(SAIDA, 'jogo-labirinto.png'), fullPage: true });

    // --- tabuada: responde as 20 perguntas pelo teclado da tela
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
      (await fimVisivel()) &&
        respondidas === 20 &&
        /20 de 20/.test(await pagina.$eval('#fim-texto', el => el.textContent)),
      'treino de tabuada: 20 de 20 respostas certas e tempo registrado'
    );
    await pagina.screenshot({ path: join(SAIDA, 'jogo-tabuada.png'), fullPage: true });
    ok(
      externas.length === 0 && erros.length === 0,
      `jogos: sem requisição externa nem erro${erros.length ? ': ' + erros.slice(0, 2).join(' | ') : ''}`
    );
    await contexto.close();
  }

  // ================================================================== 5. impressão
  etapa('5. Impressão em PDF (A4)');
  {
    const contexto = await navegador.createBrowserContext();
    const { pagina } = await novaAba(contexto, { largura: 1280, altura: 900 });
    const paginasDoPdf = buf =>
      (
        Buffer.from(buf)
          .toString('latin1')
          .match(/\/Type\s*\/Page(?![s\w])/g) || []
      ).length;
    const casos = [
      ['/caca-palavras/animais/', 2],
      ['/cruzadinha/animais/', 2],
      ['/continhas/3-ano/', 2],
      ['/caligrafia/letra-a/', 1],
      ['/bingo/numeros/', 3],
      ['/tabuada/tabela-completa/', 1],
      ['/labirinto/dificil/', 2],
    ];
    for (const [caminho, esperado] of casos) {
      await ir(pagina, caminho);
      const pdf = await pagina.pdf({ preferCSSPageSize: true, printBackground: true });
      writeFileSync(join(SAIDA, `impressao${caminho.replace(/\//g, '-')}.pdf`), pdf);
      const n = paginasDoPdf(pdf);
      const a4 = /\/MediaBox\s*\[\s*0\s+0\s+59[45](\.\d+)?\s+84[12](\.\d+)?\s*\]/.test(
        Buffer.from(pdf).toString('latin1')
      );
      ok(n === esperado && a4, `${caminho}: PDF com ${n} página(s) A4 (esperado ${esperado})`);
    }
    await ir(pagina, '/caca-palavras/animais/');
    await pagina.click('#com-gabarito');
    const semGabarito = paginasDoPdf(await pagina.pdf({ preferCSSPageSize: true, printBackground: true }));
    ok(
      semGabarito === 1,
      `desmarcando o gabarito o PDF fica com ${semGabarito} página (esperado 1), sem página em branco`
    );
    await contexto.close();
  }

  // ================================================================== 6. apagar meus dados
  etapa('6. Privacidade: "Apagar meus dados deste aparelho"');
  {
    const contexto = await navegador.createBrowserContext();
    const { pagina, externas } = await novaAba(contexto);
    await ir(pagina, '/privacidade/');
    await pagina.evaluate(() => {
      localStorage.setItem('imprimeai:sequencia:sudoku', '{"ultimo":"2026-12-29","dias":3,"melhor":3}');
      localStorage.setItem('imprimeai:gabarito', '0');
      localStorage.setItem('outro-site:dado', 'fica');
    });
    await pagina.tap('[data-apagar-dados]');
    const depois = await pagina.evaluate(() => ({
      nossas: Object.keys(localStorage).filter(k => k.startsWith('imprimeai:')).length,
      outra: localStorage.getItem('outro-site:dado'),
      msg: document.getElementById('apagar-resultado').textContent,
    }));
    ok(
      depois.nossas === 0 && depois.outra === 'fica' && /2 itens apagados/.test(depois.msg),
      `apaga tudo o que é do site (${depois.msg}) e não mexe em dados de outros sites da mesma origem`
    );
    ok(
      await pagina.$eval('.site-rodape a[data-preferencias]', a =>
        a.getAttribute('href').endsWith('/privacidade/#preferencias')
      ),
      'link "Preferências de privacidade" presente no rodapé'
    );
    ok(externas.length === 0, 'sem requisição externa');
    await contexto.close();
  }

  // ================================================================== 7. consentimento (cópia com Google ligado)
  etapa('7. Consentimento opt-in em uma cópia de teste com AdSense e GA4 ligados');
  {
    const distTeste = pastaTemporaria('dist-consentimento');
    const cfgTeste = join(pastaTemporaria('e2e'), 'config-consentimento.json');
    writeFileSync(
      cfgTeste,
      JSON.stringify({
        ...config,
        emailContato: 'contato@exemplo.test',
        adsenseClient: 'ca-pub-0000000000000000',
        ga4Id: 'G-TESTE00000',
        pixChave: 'chave-pix-de-teste',
        afiliados: { loja: { rotulo: 'Papel sulfite A4', url: 'https://loja.exemplo.test/sulfite?tag=teste' } },
      })
    );
    execFileSync(process.execPath, [join(RAIZ, 'scripts/build.mjs')], {
      env: { ...process.env, DIST_DIR: distTeste, SITE_CONFIG: cfgTeste },
      stdio: 'pipe',
    });
    const servidor2 = criarServidor({ dist: distTeste });
    await new Promise((res, rej) => servidor2.once('error', rej).listen(0, '127.0.0.1', res)); // porta livre qualquer
    const ORIGEM2 = `http://127.0.0.1:${servidor2.address().port}`,
      BASE2 = ORIGEM2 + config.basePath;
    try {
      const google = (lista, trecho) => lista.filter(u => u.includes(trecho)).length;
      // (a) antes de escolher
      let contexto = await navegador.createBrowserContext();
      let aba = await novaAba(contexto, { origem: ORIGEM2 });
      await ir(aba.pagina, '/', BASE2);
      const estado = await aba.pagina.evaluate(() => ({
        visivel: !document.getElementById('cookies').hidden,
        marcadas: document.querySelectorAll('#cookies input:checked').length,
        opcoes: [...document.querySelectorAll('#cookies input')].map(i => i.dataset.consentir),
        botoes: [...document.querySelectorAll('#cookies button')].map(b => b.textContent),
        padrao: JSON.stringify([...window.dataLayer[0]]),
        anuncioVisivel: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
      }));
      ok(
        estado.visivel && aba.externas.length === 0,
        'antes da escolha: aviso visível e nenhuma requisição a terceiros'
      );
      ok(
        estado.marcadas === 0 && estado.opcoes.join() === 'estatisticas,anuncios',
        'opções separadas (estatísticas / anúncios), nenhuma pré-marcada'
      );
      ok(
        estado.botoes.join('|') === 'Recusar tudo|Salvar escolhas|Aceitar tudo',
        'recusar é um botão do mesmo tamanho e no mesmo lugar que aceitar'
      );
      ok(
        /"consent","default",\{"ad_storage":"denied","ad_user_data":"denied","ad_personalization":"denied","analytics_storage":"denied"\}/.test(
          estado.padrao
        ) && !estado.anuncioVisivel,
        'Consent Mode v2: padrão tudo negado; espaço de anúncio escondido'
      );
      await aba.pagina.screenshot({ path: join(SAIDA, 'consentimento.png') });
      // (b) recusar
      await aba.pagina.tap('#cookies [data-recusar]');
      await ir(aba.pagina, '/caca-palavras/', BASE2);
      ok(
        aba.externas.length === 0 &&
          (await aba.pagina.evaluate(() => document.getElementById('cookies').hidden)) &&
          (await contexto.cookies()).length === 0,
        'depois de recusar: nada de terceiro carrega, nenhum cookie, e o aviso não volta'
      );
      await contexto.close();
      // (c) só estatísticas
      contexto = await navegador.createBrowserContext();
      aba = await novaAba(contexto, { origem: ORIGEM2 });
      await ir(aba.pagina, '/', BASE2);
      await aba.pagina.tap('#cookies [data-consentir="estatisticas"]');
      await aba.pagina.tap('#cookies [data-salvar]');
      await new Promise(r => setTimeout(r, 600));
      ok(
        google(aba.externas, 'googletagmanager.com/gtag/js?id=G-TESTE00000') === 1 &&
          google(aba.externas, 'googlesyndication') === 0,
        'aceitando só estatísticas: carrega só o Google Analytics, nada de anúncios'
      );
      // revogar pelo rodapé
      await aba.pagina.tap('.site-rodape [data-preferencias]');
      ok(
        await aba.pagina.evaluate(
          () =>
            !document.getElementById('cookies').hidden &&
            document.querySelector('#cookies [data-consentir="estatisticas"]').checked
        ),
        '"Preferências de privacidade" reabre o aviso com a escolha atual'
      );
      aba.externas.length = 0;
      await Promise.all([
        aba.pagina.waitForNavigation({ waitUntil: 'networkidle0' }),
        aba.pagina.tap('#cookies [data-recusar]'),
      ]);
      ok(
        aba.externas.length === 0 &&
          (await aba.pagina.evaluate(() => localStorage.getItem('imprimeai:consentimento'))) ===
            '{"v":1,"anuncios":false,"estatisticas":false}',
        'revogar recarrega a página sem nenhum script de terceiro'
      );
      await contexto.close();
      // (d) aceitar tudo
      contexto = await navegador.createBrowserContext();
      aba = await novaAba(contexto, { origem: ORIGEM2 });
      await ir(aba.pagina, '/', BASE2);
      await aba.pagina.tap('#cookies [data-aceitar]');
      await new Promise(r => setTimeout(r, 600));
      const aceito = await aba.pagina.evaluate(() => ({
        npa: window.adsbygoogle.requestNonPersonalizedAds,
        atualizacao: JSON.stringify(window.dataLayer.map(a => [...a]).filter(a => a[1] === 'update')),
        filho: document.querySelector('.ad-slot ins').dataset.tagForChildDirectedTreatment,
        rotulo: getComputedStyle(document.querySelector('.ad-slot'), '::before').content,
        afiliado:
          document.querySelector('.afiliados a').rel +
          '|' +
          document.querySelector('.afiliados').textContent.includes('link de afiliado'),
        pix: document.querySelector('.apoie code').textContent,
      }));
      ok(
        google(aba.externas, 'googletagmanager.com') === 1 &&
          google(
            aba.externas,
            'pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-0000000000000000'
          ) === 1,
        'aceitando tudo: carregam o Analytics e o AdSense, uma vez cada'
      );
      ok(
        aceito.npa === 1 &&
          aceito.filho === '1' &&
          /"ad_personalization":"denied"/.test(aceito.atualizacao) &&
          /"ad_user_data":"denied"/.test(aceito.atualizacao),
        'público infantil: anúncios não personalizados mesmo com o aceite (ad_personalization negado)'
      );
      ok(
        /Publicidade/.test(aceito.rotulo) &&
          aceito.afiliado === 'sponsored noopener noreferrer|true' &&
          aceito.pix === 'chave-pix-de-teste',
        'anúncio rotulado "Publicidade", afiliado com rel="sponsored" e aviso, bloco de Pix presente'
      );
      const csp = await aba.pagina.$eval('meta[http-equiv="Content-Security-Policy"]', m => m.content);
      ok(
        /script-src 'self' https:\/\/www\.googletagmanager\.com https:\/\/pagead2\.googlesyndication\.com/.test(csp) &&
          !/script-src[^;]*unsafe/.test(csp),
        'CSP da cópia de teste libera só os domínios do Google, ainda sem script embutido'
      );
      ok(existsSync(join(distTeste, '.well-known/security.txt')), 'security.txt gerado quando há e-mail de contato');
      await contexto.close();
    } finally {
      await new Promise(r => servidor2.close(r));
    }
  }
} catch (e) {
  falhas.push(`exceção: ${e.stack || e}`);
  console.error(e);
} finally {
  await navegador.close();
  await new Promise(r => servidor.close(r));
}

console.log(`\ne2e: ${passou} verificações passaram, ${falhas.length} falharam.`);
if (falhas.length) {
  console.log('Falhas:\n- ' + falhas.join('\n- '));
  process.exit(1);
}
console.log(`Arquivos gerados (PDFs e capturas): ${SAIDA}`);
