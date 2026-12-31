// Etapa 1: com a configuração padrão, nenhuma requisição sai da origem e nenhuma página transborda no celular.
import { etapa, ir, novaAba, ok } from './apoio.mjs';

const CAMINHOS = [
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

const transborda = pagina =>
  pagina.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);

export async function paginasPrincipais(navegador) {
  etapa('1. Páginas principais: sem requisição a terceiros, sem erro de console/CSP, sem transbordar no celular');
  const contexto = await navegador.createBrowserContext();
  const { pagina, externas, erros } = await novaAba(contexto);
  const transbordou = [];
  for (const c of CAMINHOS) {
    await ir(pagina, c);
    if (await transborda(pagina)) transbordou.push(c);
  }
  await pagina.setViewport({ width: 320, height: 640, isMobile: true, hasTouch: true });
  for (const c of ['/', '/caca-palavras/animais/', '/jogar/sudoku/', '/privacidade/']) {
    await ir(pagina, c);
    if (await transborda(pagina)) transbordou.push(c + ' (320px)');
  }
  ok(
    externas.length === 0,
    `nenhuma requisição fora da origem em ${CAMINHOS.length} páginas${externas.length ? ': ' + externas.slice(0, 3).join(', ') : ''}`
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
