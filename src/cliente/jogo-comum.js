// Base dos jogos online: modo "desafio do dia" x "jogo livre", cronômetro, sequência de dias
// (localStorage) e estado no # do endereço para compartilhar exatamente o mesmo jogo.
import { novaSemente, dataLocal, sementeDoDia } from '../lib/rng.js';
import { registrarDia, sequenciaAtual } from '../lib/datas.js';
import {
  lerParametros,
  lerJson,
  limparSemente,
  limparSlug,
  limparCodigo,
  limparTexto,
  sequenciaValida,
  LIMITES,
} from '../lib/seguro.js';

export const base = document.documentElement.dataset.base || '';
export const $ = id => document.getElementById(id);
export const lerHash = () => lerParametros(location.hash.slice(1));

export function tempoTexto(segundos) {
  const m = Math.floor(segundos / 60),
    s = Math.floor(segundos % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const guardar = {
  ler(chave) {
    try {
      return lerJson(localStorage.getItem(chave));
    } catch {
      return null;
    }
  },
  gravar(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      /* modo privado */
    }
  },
};
export { guardar };

/** Só busca arquivos de dados do próprio site (caminho fixo, sem "..", na mesma origem). */
export async function buscarJson(caminho) {
  if (!/^\/dados\/(temas|tema\/[a-z0-9-]{1,60})\.json$/.test(caminho)) throw new Error('Tema desconhecido');
  const r = await fetch(`${base}${caminho}`, { credentials: 'omit' });
  if (!r.ok) throw new Error(`Não foi possível carregar ${caminho}`);
  return r.json();
}

/** Opções do jogo livre que vieram no endereço: só as que o jogo conhece, sempre limpas. */
function opcoesDoLink(h, padrao) {
  const opts = { ...padrao };
  for (const k of Object.keys(padrao)) {
    if (typeof h[k] !== 'string') continue;
    if (k === 'lista') opts[k] = limparTexto(h[k], LIMITES.lista);
    else if (k === 'tema') opts[k] = limparSlug(h[k], padrao.tema);
    else opts[k] = limparCodigo(h[k], padrao[k]);
  }
  return opts;
}

/** Com código no endereço é jogo livre; sem código, é o desafio do dia. */
async function escolherJogo(def) {
  const h = lerHash();
  const semente = limparSemente(h.s);
  if (semente) return { modo: 'livre', opts: opcoesDoLink(h, def.padrao), semente };
  const hoje = dataLocal();
  return {
    modo: 'dia',
    opts: { ...def.padrao, ...(await def.doDia(hoje)) },
    semente: sementeDoDia(hoje, def.jogo),
  };
}

function criarRelogio(elTempo) {
  let intervalo = null,
    inicio = 0;
  const segundos = () => (Date.now() - inicio) / 1000;
  const parar = () => {
    clearInterval(intervalo);
    intervalo = null;
  };
  return {
    segundos,
    parar,
    ligar() {
      parar();
      inicio = Date.now();
      elTempo.textContent = '00:00';
      intervalo = setInterval(() => {
        elTempo.textContent = tempoTexto(segundos());
      }, 500);
    },
  };
}

const dias = n => `${n} dia${n === 1 ? '' : 's'}`;

/** Dias seguidos com o desafio do dia concluído, guardados neste aparelho. */
function criarSequencia(jogo, elSeq) {
  const chave = `imprimeai:sequencia:${jogo}`;
  const ler = () => sequenciaValida(guardar.ler(chave));
  return {
    mostrar() {
      const n = sequenciaAtual(ler(), dataLocal());
      elSeq.textContent = n > 0 ? `Sequência: ${dias(n)}` : '';
    },
    registrar() {
      const novo = registrarDia(ler(), dataLocal());
      guardar.gravar(chave, novo);
      return ` Desafio de hoje concluído: ${dias(novo.dias)} seguido${novo.dias === 1 ? '' : 's'} (recorde: ${novo.melhor}). Volte amanhã!`;
    },
  };
}

/** Marca o modo escolhido e leva as opções do jogo para o formulário, que só aparece no jogo livre. */
function mostrarOpcoes(form, { modo, opts }) {
  document
    .querySelectorAll('[data-modo]')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === modo)));
  if (!form) return;
  form.hidden = modo !== 'livre';
  for (const campo of form.elements) if (campo.name && campo.name in opts) campo.value = opts[campo.name];
}

function apontarImpressao(href) {
  const a = $('j-imprimir');
  if (!a) return;
  a.href = href;
  a.hidden = !href;
}

async function copiarLink(botao, url) {
  try {
    await navigator.clipboard.writeText(url);
    botao.textContent = 'Link copiado!';
  } catch {
    botao.textContent = 'Copie o endereço do navegador';
  }
}

function ligarControles(form, { carregar, jogoLivre, link }) {
  document.querySelectorAll('[data-modo]').forEach(b =>
    b.addEventListener('click', () => {
      if (b.dataset.modo === 'dia') {
        history.replaceState(null, '', location.pathname + location.search);
        carregar();
      } else jogoLivre();
    })
  );
  if (form) {
    form.addEventListener('change', jogoLivre);
    form.addEventListener('submit', e => e.preventDefault());
  }
  $('j-novo').addEventListener('click', jogoLivre);
  $('fim-outro').addEventListener('click', jogoLivre);
  $('j-reiniciar').addEventListener('click', carregar);
  $('fim-copiar').addEventListener('click', e => copiarLink(e.currentTarget, link()));
}

/**
 * @param {object} def
 * @param {string} def.jogo identificador (usado na semente do dia e no localStorage)
 * @param {object} def.padrao opções padrão do jogo livre
 * @param {(data:string)=>object|Promise<object>} def.doDia opções do desafio do dia
 * @param {(ctx:object)=>any} def.montar desenha o jogo; chama ctx.terminar() no fim
 */
export function iniciar(def) {
  const palco = $('palco'),
    form = $('jogo-opcoes'),
    fim = $('fim'),
    elInfo = $('j-info');
  const relogio = criarRelogio($('j-tempo'));
  const sequencia = criarSequencia(def.jogo, $('j-seq'));
  let estado = null,
    rodada = 0;

  async function carregar() {
    const minha = ++rodada;
    // Um jogo já trocado por outro (rede lenta, resposta pendente) não pode mexer no que está na tela.
    const atual = () => minha === rodada;
    relogio.parar();
    fim.hidden = true;
    palco.textContent = 'Preparando o jogo…';
    try {
      const jogo = await escolherJogo(def);
      if (!atual()) return;
      estado = { ...jogo, terminado: false };
      mostrarOpcoes(form, jogo);
      elInfo.textContent = '';
      palco.textContent = '';
      relogio.ligar();
      await def.montar({
        ...jogo,
        palco,
        atual,
        info: texto => {
          if (atual()) elInfo.textContent = texto;
        },
        imprimir: apontarImpressao,
        terminar: detalhe => {
          if (atual()) terminar(detalhe);
        },
        segundos: relogio.segundos,
      });
    } catch (e) {
      if (!atual()) return;
      palco.textContent = `Não deu para montar o jogo: ${e.message}`;
    }
    sequencia.mostrar();
  }

  function terminar(detalhe) {
    if (estado.terminado) return;
    estado.terminado = true;
    relogio.parar();
    const tempo = tempoTexto(relogio.segundos());
    $('j-tempo').textContent = tempo;
    $('fim-texto').textContent = `Tempo: ${tempo}. ${detalhe}` + (estado.modo === 'dia' ? sequencia.registrar() : '');
    fim.hidden = false;
    fim.setAttribute('data-terminado', '1');
    fim.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    sequencia.mostrar();
  }

  function jogoLivre() {
    const q = new URLSearchParams();
    const origem = form ? Object.fromEntries(new FormData(form)) : {};
    for (const k of Object.keys(def.padrao)) {
      const v = k in origem ? origem[k] : estado && estado.modo === 'livre' ? estado.opts[k] : def.padrao[k];
      if (v !== '' && v != null) q.set(k, v);
    }
    q.set('s', novaSemente());
    location.hash = q.toString();
  }

  // O link do desafio do dia é o da página: cada pessoa que abrir joga o do seu dia
  const link = () => (estado && estado.modo === 'dia' ? location.href.split('#')[0] : location.href);
  ligarControles(form, { carregar, jogoLivre, link });
  window.addEventListener('hashchange', carregar);
  carregar();
}
