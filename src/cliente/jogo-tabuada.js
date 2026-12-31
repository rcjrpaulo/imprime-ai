// Treino de tabuada cronometrado: 20 perguntas, teclado numérico na tela, resposta conferida na hora.
import { iniciar, guardar, tempoTexto } from './jogo-comum.js';
import { criarRng } from '../lib/rng.js';
import { sortearFato } from '../lib/continhas.js';

const TOTAL = 20;

const TABUADAS = [2, 3, 4, 5, 6, 7, 8, 9];

/** Tabuadas pedidas no endereço: de 1 a 10, sem repetir. Sem nenhuma válida, vale do 2 ao 9. */
function lerTabuadas(texto) {
  const numeros = String(texto)
    .split(',')
    .map(Number)
    .filter(n => n >= 1 && n <= 10);
  const tabs = [...new Set(numeros)].sort((a, b) => a - b);
  return tabs.length ? tabs : TABUADAS;
}

function nomeDoTreino(tabs) {
  if (tabs.length === 1) return `Tabuada do ${tabs[0]}`;
  return tabs.join(',') === TABUADAS.join(',') ? 'Tabuadas do 2 ao 9' : `Tabuadas do ${tabs.join(', ')}`;
}

function sortearPerguntas(tabs, semente) {
  const rng = criarRng(`treino:${semente}:${tabs.join(',')}`);
  const perguntas = [];
  for (let i = 0; i < TOTAL; i++) perguntas.push(sortearFato(tabs, rng, perguntas[i - 1]));
  return perguntas;
}

const quadroHtml = (
  tabs,
  modo
) => `<div class="ttj"><p class="titulo-jogo">${nomeDoTreino(tabs)}: ${TOTAL} perguntas</p>
${modo === 'livre' ? `<fieldset class="sem-borda"><legend class="so-leitor">Tabuadas do treino</legend><div class="ttj-tabs">${Array.from({ length: 10 }, (_, i) => `<label><input type="checkbox" value="${i + 1}"${tabs.includes(i + 1) ? ' checked' : ''}>${i + 1}</label>`).join('')}</div></fieldset>` : ''}
<div class="ttj-barra" aria-hidden="true"><i></i></div>
<p class="ttj-pergunta" aria-live="polite"><span id="ttj-conta"></span> = <span class="ttj-resposta" id="ttj-resp"></span></p>
<p class="ttj-retorno" id="ttj-retorno" role="status"></p>
<div class="teclado" aria-label="Números">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('')}<button type="button" data-v="apagar" aria-label="Apagar">⌫</button><button type="button" data-v="0">0</button><button type="button" data-v="ok" aria-label="Confirmar">OK</button></div>
<ul class="ttj-erros" id="ttj-erros" aria-label="Contas para revisar"></ul></div>`;

/** Compara com o recorde guardado neste aparelho, grava se melhorou e devolve o recado. */
function conferirRecorde(tabs, segundos) {
  const chave = `imprimeai:tabuada:recorde:${tabs.join(',')}`;
  const salvo = guardar.ler(chave);
  const recorde = typeof salvo === 'number' && Number.isFinite(salvo) && salvo > 0 && salvo < 86400 ? salvo : 0;
  if (recorde && segundos >= recorde) return ` Seu recorde: ${tempoTexto(recorde)}.`;
  guardar.gravar(chave, Math.round(segundos * 10) / 10);
  return ' Novo recorde neste aparelho!';
}

function listarErros(elErros, erros) {
  elErros.textContent = '';
  for (const t of new Set(erros.map(f => `${f.a} × ${f.b} = ${f.resultado}`))) {
    const li = document.createElement('li');
    li.textContent = t;
    elErros.appendChild(li);
  }
}

/** Teclado na página inteira, até o jogo sair da tela. */
function ligarTeclado(elConta, tecla) {
  const aoTeclar = e => {
    if (!elConta.isConnected) {
      document.removeEventListener('keydown', aoTeclar);
      return;
    }
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
    if (/^[0-9]$/.test(e.key)) tecla(e.key);
    else if (e.key === 'Backspace') tecla('apagar');
    else if (e.key === 'Enter') tecla('ok');
  };
  document.addEventListener('keydown', aoTeclar);
}

/** No jogo livre, marcar outras tabuadas começa um treino novo. */
function ligarEscolha(caixas) {
  caixas.addEventListener('change', () => {
    const marcadas = [...caixas.querySelectorAll('input:checked')].map(i => i.value);
    if (!marcadas.length) return;
    location.hash = new URLSearchParams({
      tab: marcadas.join(','),
      s: Math.random().toString(36).slice(2, 8),
    }).toString();
  });
}

iniciar({
  jogo: 'tabuada',
  padrao: { tab: '2,3,4,5,6,7,8,9' },
  doDia: () => ({ tab: '2,3,4,5,6,7,8,9' }),
  montar(ctx) {
    const { palco } = ctx;
    const tabs = lerTabuadas(ctx.opts.tab);
    const perguntas = sortearPerguntas(tabs, ctx.semente);
    palco.innerHTML = quadroHtml(tabs, ctx.modo);
    const elConta = palco.querySelector('#ttj-conta'),
      elResp = palco.querySelector('#ttj-resp'),
      elRet = palco.querySelector('#ttj-retorno');
    const barra = palco.querySelector('.ttj-barra i');
    let indice = 0,
      digitado = '',
      acertos = 0,
      travado = false;
    const erros = [];

    const mostrar = () => {
      const f = perguntas[indice];
      elConta.textContent = `${f.a} × ${f.b}`;
      elResp.textContent = digitado;
      barra.style.width = `${(indice / TOTAL) * 100}%`;
      ctx.info(`Pergunta ${Math.min(indice + 1, TOTAL)} de ${TOTAL}`);
    };
    const proxima = () => {
      indice++;
      digitado = '';
      travado = false;
      elRet.textContent = '';
      elRet.className = 'ttj-retorno';
      if (indice >= TOTAL) return encerrar();
      mostrar();
    };
    const encerrar = () => {
      barra.style.width = '100%';
      elConta.textContent = '✓';
      elResp.textContent = '';
      const recado =
        acertos === TOTAL
          ? conferirRecorde(tabs, ctx.segundos())
          : ' Revise as contas que aparecem abaixo e tente de novo.';
      listarErros(palco.querySelector('#ttj-erros'), erros);
      ctx.terminar(`${acertos} de ${TOTAL} certas.${recado}`);
    };
    const conferir = () => {
      if (travado || digitado === '') return;
      const f = perguntas[indice];
      travado = true;
      if (Number(digitado) === f.resultado) {
        acertos++;
        elRet.textContent = 'Certo!';
        elRet.className = 'ttj-retorno certo';
        setTimeout(proxima, 280);
      } else {
        erros.push(f);
        elRet.textContent = `${f.a} × ${f.b} = ${f.resultado}`;
        elRet.className = 'ttj-retorno errado';
        setTimeout(proxima, 1500);
      }
    };
    const tecla = v => {
      if (travado || indice >= TOTAL) return;
      if (v === 'apagar') digitado = digitado.slice(0, -1);
      else if (v === 'ok') return conferir();
      else if (digitado.length < 3) digitado += v;
      elResp.textContent = digitado;
      // Confere sozinho quando a quantidade de algarismos bate com a da resposta
      if (digitado.length >= String(perguntas[indice].resultado).length) conferir();
    };
    palco.querySelector('.teclado').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) tecla(b.dataset.v);
    });
    ligarTeclado(elConta, tecla);
    const caixas = palco.querySelector('.ttj-tabs');
    if (caixas) ligarEscolha(caixas);
    mostrar();
  },
});
