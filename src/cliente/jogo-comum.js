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
    fim = $('fim');
  const elTempo = $('j-tempo'),
    elInfo = $('j-info'),
    elSeq = $('j-seq');
  const chaveSeq = `imprimeai:sequencia:${def.jogo}`;
  let estado = null,
    relogio = null,
    inicio = 0,
    rodada = 0;

  const mostrarSequencia = () => {
    const dias = sequenciaAtual(sequenciaValida(guardar.ler(chaveSeq)), dataLocal());
    elSeq.textContent = dias > 0 ? `Sequência: ${dias} dia${dias === 1 ? '' : 's'}` : '';
  };

  const pararRelogio = () => {
    clearInterval(relogio);
    relogio = null;
  };
  const ligarRelogio = () => {
    pararRelogio();
    inicio = Date.now();
    elTempo.textContent = '00:00';
    relogio = setInterval(() => {
      elTempo.textContent = tempoTexto((Date.now() - inicio) / 1000);
    }, 500);
  };

  async function carregar() {
    const minha = ++rodada;
    const h = lerHash();
    pararRelogio();
    fim.hidden = true;
    palco.textContent = 'Preparando o jogo…';
    let opts, semente, modo;
    try {
      const sementeDoLink = limparSemente(h.s);
      if (sementeDoLink) {
        modo = 'livre';
        opts = { ...def.padrao };
        for (const k of Object.keys(def.padrao)) {
          if (typeof h[k] !== 'string') continue;
          if (k === 'lista') opts[k] = limparTexto(h[k], LIMITES.lista);
          else if (k === 'tema') opts[k] = limparSlug(h[k], def.padrao.tema);
          else opts[k] = limparCodigo(h[k], def.padrao[k]);
        }
        semente = sementeDoLink;
      } else {
        modo = 'dia';
        const hoje = dataLocal();
        opts = { ...def.padrao, ...(await def.doDia(hoje)) };
        semente = sementeDoDia(hoje, def.jogo);
      }
      if (minha !== rodada) return;
      estado = { modo, opts, semente, terminado: false };
      document
        .querySelectorAll('[data-modo]')
        .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === modo)));
      if (form) {
        form.hidden = modo !== 'livre';
        for (const campo of form.elements) if (campo.name && campo.name in opts) campo.value = opts[campo.name];
      }
      elInfo.textContent = '';
      palco.textContent = '';
      ligarRelogio();
      await def.montar({
        opts,
        semente,
        palco,
        modo,
        // Um jogo já trocado por outro (rede lenta, resposta pendente) não pode mexer no que está na tela.
        atual: () => minha === rodada,
        info: texto => {
          if (minha === rodada) elInfo.textContent = texto;
        },
        imprimir: href => {
          const a = $('j-imprimir');
          if (a) {
            a.href = href;
            a.hidden = !href;
          }
        },
        terminar: detalhe => {
          if (minha === rodada) terminar(detalhe);
        },
        segundos: () => (Date.now() - inicio) / 1000,
      });
    } catch (e) {
      if (minha !== rodada) return;
      palco.textContent = `Não deu para montar o jogo: ${e.message}`;
    }
    mostrarSequencia();
  }

  function terminar(detalhe) {
    if (estado.terminado) return;
    estado.terminado = true;
    pararRelogio();
    const seg = (Date.now() - inicio) / 1000;
    elTempo.textContent = tempoTexto(seg);
    let texto = `Tempo: ${tempoTexto(seg)}. ${detalhe}`;
    if (estado.modo === 'dia') {
      const novo = registrarDia(sequenciaValida(guardar.ler(chaveSeq)), dataLocal());
      guardar.gravar(chaveSeq, novo);
      texto += ` Desafio de hoje concluído: ${novo.dias} dia${novo.dias === 1 ? '' : 's'} seguido${novo.dias === 1 ? '' : 's'} (recorde: ${novo.melhor}). Volte amanhã!`;
    }
    $('fim-texto').textContent = texto;
    fim.hidden = false;
    fim.setAttribute('data-terminado', '1');
    fim.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    mostrarSequencia();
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
  $('fim-copiar').addEventListener('click', async e => {
    const b = e.currentTarget;
    const url = estado && estado.modo === 'dia' ? location.href.split('#')[0] : location.href;
    try {
      await navigator.clipboard.writeText(url);
      b.textContent = 'Link copiado!';
    } catch {
      b.textContent = 'Copie o endereço do navegador';
    }
  });
  window.addEventListener('hashchange', carregar);
  carregar();
}
