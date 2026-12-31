// Treino de tabuada cronometrado: 20 perguntas, teclado numérico na tela, resposta conferida na hora.
import { iniciar, guardar, tempoTexto } from './jogo-comum.js';
import { criarRng } from '../lib/rng.js';
import { sortearFato } from '../lib/continhas.js';

const TOTAL = 20;

iniciar({
  jogo: 'tabuada',
  padrao: { tab: '2,3,4,5,6,7,8,9' },
  doDia: () => ({ tab: '2,3,4,5,6,7,8,9' }),
  montar(ctx) {
    const { palco } = ctx;
    const lerTabs = texto =>
      [
        ...new Set(
          String(texto)
            .split(',')
            .map(Number)
            .filter(n => n >= 1 && n <= 10)
        ),
      ].sort((a, b) => a - b);
    let tabs = lerTabs(ctx.opts.tab);
    if (!tabs.length) tabs = [2, 3, 4, 5, 6, 7, 8, 9];
    const rng = criarRng(`treino:${ctx.semente}:${tabs.join(',')}`);
    const perguntas = [];
    for (let i = 0; i < TOTAL; i++) perguntas.push(sortearFato(tabs, rng, perguntas[i - 1]));
    const chaveRecorde = `imprimeai:tabuada:recorde:${tabs.join(',')}`;
    const nomeTabs =
      tabs.length === 1
        ? `Tabuada do ${tabs[0]}`
        : tabs.join(',') === '2,3,4,5,6,7,8,9'
          ? 'Tabuadas do 2 ao 9'
          : `Tabuadas do ${tabs.join(', ')}`;

    palco.innerHTML = `<div class="ttj"><p class="titulo-jogo">${nomeTabs}: ${TOTAL} perguntas</p>
${ctx.modo === 'livre' ? `<fieldset class="sem-borda"><legend class="so-leitor">Tabuadas do treino</legend><div class="ttj-tabs">${Array.from({ length: 10 }, (_, i) => `<label><input type="checkbox" value="${i + 1}"${tabs.includes(i + 1) ? ' checked' : ''}>${i + 1}</label>`).join('')}</div></fieldset>` : ''}
<div class="ttj-barra" aria-hidden="true"><i></i></div>
<p class="ttj-pergunta" aria-live="polite"><span id="ttj-conta"></span> = <span class="ttj-resposta" id="ttj-resp"></span></p>
<p class="ttj-retorno" id="ttj-retorno" role="status"></p>
<div class="teclado" aria-label="Números">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('')}<button type="button" data-v="apagar" aria-label="Apagar">⌫</button><button type="button" data-v="0">0</button><button type="button" data-v="ok" aria-label="Confirmar">OK</button></div>
<ul class="ttj-erros" id="ttj-erros" aria-label="Contas para revisar"></ul></div>`;
    const elConta = palco.querySelector('#ttj-conta'),
      elResp = palco.querySelector('#ttj-resp'),
      elRet = palco.querySelector('#ttj-retorno');
    const barra = palco.querySelector('.ttj-barra i'),
      elErros = palco.querySelector('#ttj-erros');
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
      const seg = ctx.segundos();
      let detalhe = `${acertos} de ${TOTAL} certas.`;
      if (acertos === TOTAL) {
        const salvo = guardar.ler(chaveRecorde);
        const recorde = typeof salvo === 'number' && Number.isFinite(salvo) && salvo > 0 && salvo < 86400 ? salvo : 0;
        if (!recorde || seg < recorde) {
          guardar.gravar(chaveRecorde, Math.round(seg * 10) / 10);
          detalhe += ' Novo recorde neste aparelho!';
        } else detalhe += ` Seu recorde: ${tempoTexto(recorde)}.`;
      } else {
        detalhe += ' Revise as contas que aparecem abaixo e tente de novo.';
      }
      elErros.textContent = '';
      for (const t of new Set(erros.map(f => `${f.a} × ${f.b} = ${f.resultado}`))) {
        const li = document.createElement('li');
        li.textContent = t;
        elErros.appendChild(li);
      }
      ctx.terminar(detalhe);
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
    const caixas = palco.querySelector('.ttj-tabs');
    if (caixas)
      caixas.addEventListener('change', () => {
        const marcadas = [...caixas.querySelectorAll('input:checked')].map(i => i.value);
        if (!marcadas.length) return;
        location.hash = new URLSearchParams({
          tab: marcadas.join(','),
          s: Math.random().toString(36).slice(2, 8),
        }).toString();
      });
    mostrar();
  },
});
