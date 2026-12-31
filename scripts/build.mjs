// Gera o site estático em dist/. Uso: npm run build
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { enderecos } from './util.mjs';
import { carregarTemas, validarTudo, PASTA_CONTEUDO } from './validar.mjs';
import { validarConfig, cspMeta, problemasDeHtml } from './seguranca.mjs';
import { todasAsPaginas } from './paginas/index.mjs';
import { renderizar } from './site/pagina.mjs';
import { escreverDadosDosJogos, escreverImagens, escreverParaRobos } from './site/apoio.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
// DIST_DIR e SITE_CONFIG existem para o e2e montar uma cópia de teste com anúncios/estatísticas ligados.
const DIST = process.env.DIST_DIR || join(RAIZ, 'dist');
const json = caminho => JSON.parse(readFileSync(join(RAIZ, caminho), 'utf8'));
const escrever = (caminho, conteudo) => {
  const alvo = join(DIST, caminho);
  mkdirSync(dirname(alvo), { recursive: true });
  writeFileSync(alvo, conteudo);
};

function parar(mensagem) {
  console.error(mensagem);
  process.exit(1);
}

/** Lê e confere a configuração e o conteúdo. Com erro, o build para antes de apagar a dist/ anterior. */
function carregar() {
  const config = process.env.SITE_CONFIG
    ? JSON.parse(readFileSync(process.env.SITE_CONFIG, 'utf8'))
    : json('site.config.json');
  const { erros, avisos } = validarConfig(config);
  if (erros.length) parar('\nERRO em site.config.json:\n- ' + erros.join('\n- ') + '\n');
  const { erros: errosTemas } = validarTudo();
  if (errosTemas.length) parar(`Conteúdo com ${errosTemas.length} erro(s). Rode "npm run validar".`);
  const conteudo = arquivo => JSON.parse(readFileSync(new URL(arquivo, PASTA_CONTEUDO), 'utf8'));
  const { u, abs, basePath, exibicao } = enderecos(config);
  return {
    avisos,
    site: {
      config,
      nome: config.nome,
      identidade: { nome: config.nome, endereco: exibicao },
      u,
      abs,
      basePath,
      hoje: process.env.DATA_BUILD ? new Date(`${process.env.DATA_BUILD}T12:00:00`) : new Date(),
      temAds: !!config.adsenseClient,
      temGa: !!config.ga4Id,
      csp: cspMeta(config),
      temas: carregarTemas(),
      datas: conteudo('datas.json').datas,
      banco: conteudo('alfabetizacao.json').palavras,
      metricas: json('vendor/fontes/metricas.json'),
    },
  };
}

const PASTAS = [
  ['src/css', 'css'],
  ['src/lib', 'lib'],
  ['src/cliente', 'cliente'],
  ['vendor/fontes', 'fontes'],
];

/** Copia o que vai para o navegador em assets/<versão>/. A versão é o resumo do conteúdo: mudou algo, muda o endereço. */
function copiarRecursos() {
  const resumo = createHash('sha256');
  for (const [origem] of PASTAS) {
    const arquivos = readdirSync(join(RAIZ, origem), { recursive: true, withFileTypes: true })
      .filter(e => e.isFile())
      .map(e => join(e.parentPath, e.name))
      .sort();
    for (const arq of arquivos) resumo.update(arq.slice(RAIZ.length)).update(readFileSync(arq));
  }
  const versao = resumo.digest('hex').slice(0, 10);
  for (const [origem, destino] of PASTAS) {
    cpSync(join(RAIZ, origem), join(DIST, 'assets', versao, destino), {
      recursive: true,
      filter: f => !/metricas\.json$/.test(f),
    });
  }
  return versao;
}

function copiarLicencas() {
  const fontes = join(RAIZ, 'vendor/fontes');
  if (!existsSync(fontes)) return;
  for (const arq of readdirSync(fontes).filter(a => a.startsWith('LICENCA')))
    cpSync(join(fontes, arq), join(DIST, 'licencas', arq));
}

/** Endereço e título não se repetem: dois iguais competem entre si no buscador e um arquivo apagaria o outro. */
function conferirUnicos(paginas) {
  const vistos = new Set(),
    titulos = new Map();
  for (const pg of paginas) {
    if (vistos.has(pg.caminho)) throw new Error(`Página repetida: ${pg.caminho}`);
    vistos.add(pg.caminho);
    if (titulos.has(pg.titulo))
      throw new Error(`Título repetido: "${pg.titulo}" em ${pg.caminho} e ${titulos.get(pg.titulo)}`);
    titulos.set(pg.titulo, pg.caminho);
  }
}

function escreverPaginas(paginas, site) {
  let problemas = 0;
  for (const pg of paginas) {
    const html = renderizar(pg, site);
    const ruins = problemasDeHtml(html);
    if (ruins.length) {
      problemas++;
      console.error(`${pg.caminho}: ${ruins.join(', ')}`);
    }
    escrever(pg.caminho.endsWith('/') ? `${pg.caminho}index.html` : pg.caminho, html);
  }
  if (problemas) parar(`\n${problemas} página(s) violam as regras de segurança do HTML.`);
}

function relatar(site, paginas, indexaveis, versao, avisos) {
  const { config, temas, temAds, temGa } = site;
  console.log(
    `Build pronto: ${paginas.length} páginas (${indexaveis.length} no sitemap), ${Object.keys(temas).length} temas, versão dos arquivos ${versao}.`
  );
  console.log(
    `Anúncios: ${temAds ? 'LIGADOS' : 'desligados'} · Estatísticas: ${temGa ? 'LIGADAS' : 'desligadas'} · Pix: ${config.pixChave ? 'sim' : 'não'} · Afiliados: ${Object.keys(config.afiliados || {}).length}`
  );
  for (const a of avisos) console.warn(`\n*** ATENÇÃO *** ${a}`);
}

const { site, avisos } = carregar();
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
const versao = copiarRecursos();
site.A = arquivo => site.u(`/assets/${versao}/${arquivo}`);

const paginas = todasAsPaginas(site);
const indexaveis = paginas.filter(p => !p.semIndice);
conferirUnicos(paginas);
escreverPaginas(paginas, site);
escreverDadosDosJogos(site, escrever);
escreverImagens(paginas, escrever);
escreverParaRobos(site, paginas, indexaveis, escrever);
copiarLicencas();
relatar(site, paginas, indexaveis, versao, avisos);
