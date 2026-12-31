// Etapa 3: o que chega adulterado pelo endereço ou pelo localStorage não vira HTML nem código.
import { BASE, etapa, ir, novaAba, ok, xssDisparou } from './apoio.mjs';

const X = '<img src=x onerror=window.__xss=1>';
const S = '"><script>window.__xss=1</script>';
const ATAQUES = [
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

async function pelaBarraDeEndereco(pagina, externas) {
  const disparou = [];
  for (const a of ATAQUES) {
    await pagina.goto('about:blank');
    await pagina.goto(BASE + a, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 500)); // tempo do redesenho com atraso
    if (await xssDisparou(pagina)) disparou.push(a.slice(0, 60));
  }
  ok(
    disparou.length === 0,
    `${ATAQUES.length} endereços com payloads (<img onerror>, <script>, javascript:, __proto__, ../) não executam nem injetam nada${disparou.length ? ': ' + disparou.join(' ; ') : ''}`
  );
  await ir(pagina, `/caca-palavras/#titulo=${encodeURIComponent(X)}`);
  const titulo = await pagina.$eval('#folhas .f-titulo', el => el.textContent);
  ok(titulo === X.slice(0, 60), 'o payload aparece como texto puro no título da folha');
  ok(externas.length === 0, `payloads não geram requisição externa${externas.length ? ': ' + externas[0] : ''}`);
}

async function peloArmazenamento(pagina) {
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
  const ruim = [];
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
}

export async function entradasMaliciosas(navegador) {
  etapa('3. Entradas maliciosas no endereço e no localStorage');
  const contexto = await navegador.createBrowserContext();
  const { pagina, externas, erros } = await novaAba(contexto, { largura: 1280, altura: 900 });
  await pelaBarraDeEndereco(pagina, externas);
  await peloArmazenamento(pagina);
  ok(
    erros.length === 0,
    `nenhum erro de script com entradas adulteradas${erros.length ? ': ' + erros.slice(0, 2).join(' | ') : ''}`
  );
  await contexto.close();
}
