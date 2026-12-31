// Transforma a descrição de uma página (scripts/paginas/) em HTML. Há quatro tipos: capa, atividade, jogo e texto.
import { esc, jsonSeguro } from '../util.mjs';
import { ATIVIDADES, hashJogar, htmlControles, montarAtividade, resolverParametros } from '../../src/lib/atividades.js';
import { sementeDaPagina } from '../../src/lib/rng.js';
import { anuncio, apoioHtml, faqHtml, gruposHtml, migalhasHtml, perguntasHtml, secoesHtml } from './blocos.mjs';
import { moldura } from './moldura.mjs';

/** O que o navegador recebe de um tema: sem os campos que só servem ao build. */
export const temaPublico = (temas, slug) => ({
  titulo: temas[slug].titulo,
  palavras: temas[slug].palavras,
  ...(temas[slug].dicas ? { dicas: temas[slug].dicas } : {}),
});

/** Dados da folha: os mesmos objetos montam a folha no build e vão no JSON da página, para o navegador refazê-la. */
function dadosDaFolha({ tipo, params = {}, temaSlug = '' }, semente, { temas, banco, metricas, identidade }) {
  const dados = {
    tipo,
    pagina: { ...params, s: semente },
    tema: temaSlug ? temaPublico(temas, temaSlug) : null,
    temaSlug,
    site: identidade,
  };
  if (tipo === 'alfabetizacao') dados.banco = banco;
  if (tipo === 'caligrafia') dados.metricas = metricas;
  return dados;
}

function oficinaHtml(pg, site) {
  const { u } = site;
  const dados = dadosDaFolha(pg.atividade, sementeDaPagina(pg.caminho), site);
  const { tipo, temaSlug } = dados;
  const p = resolverParametros(tipo, dados.pagina, {});
  const r = montarAtividade(tipo, p, dados);
  const jogo = ATIVIDADES[tipo].jogo;
  const folhas =
    r.folhas.join('') +
    (r.gabaritos.length
      ? '<p class="rotulo-gabarito tela">Gabarito (sai em página separada)</p>' + r.gabaritos.join('')
      : '');
  return `<div class="oficina">
<aside class="painel tela" aria-label="Opções e impressão">
<div class="acoes">
<button type="button" class="btn primario" id="btn-imprimir">Imprimir</button>
<div class="dupla"><button type="button" class="btn" id="btn-outra">Gerar outra</button>${jogo ? `<a class="btn" id="btn-jogar" href="${u(`/jogar/${jogo}/`)}#${esc(hashJogar(tipo, p, temaSlug))}">Jogar online</a>` : '<button type="button" class="btn" id="btn-link">Copiar link</button>'}</div>
<label class="marcar"${r.gabaritos.length ? '' : ' hidden'}><input type="checkbox" id="com-gabarito" checked> Imprimir também o gabarito (em página separada)</label>
<p class="codigo">Código desta folha: <b id="codigo">${esc(p.s)}</b></p>
${jogo ? '<button type="button" class="btn pequeno" id="btn-link">Copiar link desta folha</button>' : ''}
</div>
<h2>Opções</h2>
<button type="button" class="btn pequeno opcoes-toggle" id="opcoes-toggle" aria-expanded="false" aria-controls="opcoes">Mostrar ou esconder as opções</button>
<form id="opcoes" autocomplete="off">${htmlControles(tipo, p, dados)}</form>
<noscript><p class="nota">A folha ao lado já pode ser impressa pelo menu do navegador. Para mudar as opções ou gerar outra, ative o JavaScript.</p></noscript>
</aside>
<div><p class="aviso-folha tela" id="aviso-folha" role="status">${esc(r.aviso || '')}</p><div class="folhas" id="folhas">${folhas}</div></div>
</div>
<script type="application/json" id="dados-atividade">${jsonSeguro(dados)}</script>`;
}

function jogoHtml(pg, u) {
  return `<section class="jogo" aria-label="${esc(pg.nomeJogo)}">
<div class="jogo-modos" role="group" aria-label="Modo de jogo"><button type="button" data-modo="dia" aria-pressed="true">Desafio do dia</button><button type="button" data-modo="livre" aria-pressed="false">Jogo livre</button></div>
${pg.form ? `<form class="jogo-opcoes" id="jogo-opcoes" hidden autocomplete="off">${pg.form}</form>` : ''}
<div class="jogo-status"><span class="tempo" id="j-tempo" aria-label="Tempo">00:00</span><span id="j-info" role="status"></span><span class="seq" id="j-seq"></span></div>
<div class="jogo-palco" id="palco"><noscript>Este jogo precisa de JavaScript. Se preferir, <a href="${u(pg.imprimir)}">imprima a versão em papel</a>.</noscript></div>
<div class="jogo-fim" id="fim" hidden><h2>Muito bem!</h2><p id="fim-texto"></p><div class="jogo-acoes"><button type="button" class="btn primario" id="fim-outro">Jogar outro</button><button type="button" class="btn" id="fim-copiar">Copiar link deste jogo</button></div></div>
<div class="jogo-acoes"><button type="button" class="btn pequeno" id="j-novo">Novo jogo</button><button type="button" class="btn pequeno" id="j-reiniciar">Recomeçar</button><a class="btn pequeno" id="j-imprimir" href="${u(pg.imprimir)}">Imprimir este jogo</a></div>
</section>`;
}

const cabecalho = (pg, u) =>
  `${migalhasHtml(pg, u)}<h1>${esc(pg.h1 || '')}</h1>${pg.intro ? `<p class="intro">${esc(pg.intro)}</p>` : ''}`;

function capa(pg, site) {
  const dados = dadosDaFolha(pg.folhaCapa, sementeDaPagina('/capa'), site);
  const folha = montarAtividade(dados.tipo, resolverParametros(dados.tipo, dados.pagina, {}), dados).folhas[0];
  const miolo = pg.corpo
    .replace('{{FOLHA_CAPA}}', folha)
    .replace('{{FAQ}}', faqHtml(pg.faq))
    .replace('{{APOIO}}', apoioHtml(site) + anuncio('capa', site));
  return moldura(pg, miolo, site);
}

function atividade(pg, site) {
  const miolo = `<div class="tela">${cabecalho(pg, site.u)}${pg.destaque || ''}</div>
${oficinaHtml(pg, site)}
<div class="tela">${anuncio('meio', site)}<div class="texto">${secoesHtml(pg)}</div>
${perguntasHtml(pg)}
${gruposHtml(pg, site.u)}</div>`;
  return moldura(pg, miolo, site, { scripts: ['cliente/oficina.js'], classe: `pagina-atividade cor-${pg.cor}` });
}

function jogo(pg, site) {
  const miolo = `${cabecalho(pg, site.u)}
${jogoHtml(pg, site.u)}
${anuncio('meio', site)}<div class="texto">${secoesHtml(pg)}</div>
${gruposHtml(pg, site.u)}`;
  return moldura(pg, miolo, site, {
    scripts: [`cliente/jogo-${pg.jogo}.js`],
    classe: `pagina-comum pagina-jogo cor-${pg.cor}`,
  });
}

function texto(pg, site) {
  const miolo = `${cabecalho(pg, site.u)}
${pg.corpo}
${perguntasHtml(pg)}
${gruposHtml(pg, site.u)}${pg.caminho === '/sobre/' ? apoioHtml(site) : ''}`;
  return moldura(pg, miolo, site);
}

export function renderizar(pg, site) {
  if (pg.tipo === 'capa') return capa(pg, site);
  if (pg.atividade) return atividade(pg, site);
  if (pg.tipo === 'jogo') return jogo(pg, site);
  return texto(pg, site);
}
