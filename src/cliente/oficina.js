// Página de atividade: refaz a folha no navegador quando a pessoa muda uma opção ou pede outra.
// O estado fica no # do endereço (não é enviado a servidor nenhum) para o link reabrir a mesma folha.
import { ATIVIDADES, resolverParametros, montarAtividade, htmlControles, hashJogar } from '../lib/atividades.js';
import { novaSemente } from '../lib/rng.js';
import { lerParametros } from '../lib/seguro.js';

const dados = JSON.parse(document.getElementById('dados-atividade').textContent);
const { tipo, pagina } = dados;
const base = document.documentElement.dataset.base || '';
const $ = id => document.getElementById(id);
const form = $('opcoes'),
  folhas = $('folhas'),
  aviso = $('aviso-folha');

// O # do endereço é entrada não confiável: lerParametros limita e resolverParametros valida cada chave.
const lerHash = () => lerParametros(location.hash.slice(1));
const padraoDaPagina = resolverParametros(tipo, pagina, {});
let p = resolverParametros(tipo, pagina, lerHash());

function gravarHash() {
  const dif = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (String(v) !== String(padraoDaPagina[k])) dif.set(k, v);
  const s = dif.toString();
  history.replaceState(null, '', s ? `#${s}` : location.pathname + location.search);
}

function linkJogar() {
  const a = $('btn-jogar');
  if (a && ATIVIDADES[tipo].jogo)
    a.href = `${base}/jogar/${ATIVIDADES[tipo].jogo}/#${hashJogar(tipo, p, dados.temaSlug)}`;
}

function desenhar() {
  let r;
  try {
    r = montarAtividade(tipo, p, dados);
  } catch (e) {
    aviso.textContent = e.message;
    return;
  }
  aviso.textContent = r.aviso || '';
  // As folhas são montadas pelo mesmo código do build; todo texto digitado passa por escapar() (ver test/seguranca.test.js).
  folhas.innerHTML =
    r.folhas.join('') +
    (r.gabaritos.length
      ? '<p class="rotulo-gabarito tela">Gabarito (sai em página separada)</p>' + r.gabaritos.join('')
      : '');
  $('codigo').textContent = p.s;
  const marcador = $('com-gabarito');
  if (marcador) marcador.closest('.marcar').hidden = !r.gabaritos.length;
  linkJogar();
}

function redesenharControles() {
  form.innerHTML = htmlControles(tipo, p, dados);
}

let espera;
form.addEventListener('input', e => {
  const campo = e.target;
  if (!campo.name || !Object.hasOwn(ATIVIDADES[tipo].padrao, campo.name)) return;
  p = resolverParametros(tipo, p, { [campo.name]: campo.value });
  const texto = campo.tagName === 'TEXTAREA' || campo.type === 'text';
  clearTimeout(espera);
  espera = setTimeout(
    () => {
      if (!texto) redesenharControles(); // algumas opções dependem de outras
      desenhar();
      gravarHash();
    },
    texto ? 350 : 0
  );
});
form.addEventListener('submit', e => e.preventDefault());

$('btn-outra').addEventListener('click', () => {
  p.s = novaSemente();
  desenhar();
  gravarHash();
});
$('btn-imprimir').addEventListener('click', () => window.print());
const rotuloLink = $('btn-link').textContent;
$('btn-link').addEventListener('click', async e => {
  gravarHash();
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(location.href);
    b.textContent = 'Link copiado!';
  } catch {
    b.textContent = 'Copie o endereço do navegador';
  }
  setTimeout(() => {
    b.textContent = rotuloLink;
  }, 2500);
});

const marcador = $('com-gabarito');
if (marcador) {
  let salvo = null;
  try {
    salvo = localStorage.getItem('imprimeai:gabarito');
  } catch {
    /* nada */
  }
  if (salvo === '0') marcador.checked = false;
  const aplicar = () => {
    document.body.classList.toggle('sem-gabarito', !marcador.checked);
    try {
      localStorage.setItem('imprimeai:gabarito', marcador.checked ? '1' : '0');
    } catch {
      /* nada */
    }
  };
  marcador.addEventListener('change', aplicar);
  aplicar();
}

const alterna = $('opcoes-toggle');
if (alterna)
  alterna.addEventListener('click', () =>
    alterna.setAttribute('aria-expanded', alterna.getAttribute('aria-expanded') === 'true' ? 'false' : 'true')
  );

window.addEventListener('hashchange', () => {
  p = resolverParametros(tipo, pagina, lerHash());
  redesenharControles();
  desenhar();
});

// A folha do HTML já é a padrão da página; só refaz se o endereço trouxe outra.
if (location.hash.length > 1) {
  redesenharControles();
  desenhar();
} else linkJogar();
