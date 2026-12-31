// Cruzadinha online: toque em uma casa ou em uma dica e digite; o cursor anda sozinho.
import { iniciar, base, buscarJson } from './jogo-comum.js';
import { ATIVIDADES } from '../lib/atividades.js';
import { chavePalavra, escapar } from '../lib/texto.js';
import { hashTexto } from '../lib/rng.js';

iniciar({
  jogo: 'cruzadinha',
  padrao: { tema: 'animais', q: '10', lista: '' },
  async doDia(data) {
    const indice = (await buscarJson('/dados/temas.json')).filter(t => t.dicas);
    return { tema: indice[hashTexto(`cruzadinha-do-dia:${data}`) % indice.length].slug, q: '10', lista: '' };
  },
  async montar(ctx) {
    const { opts, palco } = ctx;
    const tema = opts.lista ? null : await buscarJson(`/dados/tema/${opts.tema}.json`);
    if (!ctx.atual()) return;
    const { cruz } = ATIVIDADES.cruzadinha.gerar(
      { ...ATIVIDADES.cruzadinha.padrao, s: ctx.semente, q: opts.q, lista: opts.lista || '' },
      { tema }
    );
    ctx.imprimir(
      tema
        ? `${base}/cruzadinha/${opts.tema}/#${new URLSearchParams({ s: ctx.semente, q: opts.q })}`
        : `${base}/cruzadinha/#${new URLSearchParams({ s: ctx.semente, q: opts.q, lista: opts.lista })}`
    );
    const palavras = [
      ...cruz.horizontais.map(p => ({ ...p, h: true, id: `h${p.numero}` })),
      ...cruz.verticais.map(p => ({ ...p, h: false, id: `v${p.numero}` })),
    ];
    for (const p of palavras)
      p.casas = Array.from({ length: p.tamanho }, (_, i) => `${p.l + (p.h ? 0 : i)},${p.c + (p.h ? i : 0)}`);

    let html = `<p class="titulo-jogo">${tema ? 'Tema: ' + escapar(tema.titulo) : 'Lista personalizada'}</p><div class="czj"><div class="czj-dica" id="czj-dica" aria-live="polite">Toque em uma casa para começar.</div><div class="czj-grade">`;
    for (let l = 0; l < cruz.linhas; l++)
      for (let c = 0; c < cruz.colunas; c++) {
        const cel = cruz.celulas[l][c];
        html += cel
          ? `<div class="czj-casa" data-k="${l},${c}">${cel.numero ? `<sup>${cel.numero}</sup>` : ''}<input type="text" inputmode="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="2" aria-label="Linha ${l + 1}, coluna ${c + 1}"></div>`
          : '<div></div>';
      }
    const lista = (titulo, itens) =>
      `<div><h3>${titulo}</h3><ol>${itens.map(p => `<li><button type="button" data-id="${p.id}"><b>${p.numero}.</b> ${escapar(p.dica)} (${p.tamanho})</button></li>`).join('')}</ol></div>`;
    html += `</div><div class="czj-listas">${lista(
      'Horizontais →',
      palavras.filter(p => p.h)
    )}${lista(
      'Verticais ↓',
      palavras.filter(p => !p.h)
    )}</div>
<div class="jogo-acoes"><button type="button" class="btn pequeno" id="czj-conferir">Conferir</button><button type="button" class="btn pequeno" id="czj-letra">Revelar uma letra</button></div></div>`;
    // Dicas e título passam por escapar(); o restante do HTML acima é gerado pelo próprio jogo.
    palco.innerHTML = html;
    palco.querySelector('.czj-grade').style.setProperty('--c', cruz.colunas);

    const casas = new Map();
    palco.querySelectorAll('.czj-casa').forEach(el =>
      casas.set(el.dataset.k, {
        el,
        input: el.querySelector('input'),
        letra: (() => {
          const [l, c] = el.dataset.k.split(',').map(Number);
          return cruz.celulas[l][c].letra;
        })(),
      })
    );
    const elDica = palco.querySelector('#czj-dica');
    let atual = null,
      pos = 0;

    const focar = (p, i) => {
      atual = p;
      pos = Math.max(0, Math.min(p.tamanho - 1, i));
      casas.forEach(c => c.el.classList.remove('ativa'));
      p.casas.forEach(k => casas.get(k).el.classList.add('ativa'));
      palco.querySelectorAll('.czj-listas button').forEach(b => b.classList.toggle('atual', b.dataset.id === p.id));
      elDica.textContent = `${p.numero} ${p.h ? 'horizontal' : 'vertical'}: ${p.dica} (${p.tamanho} letras)`;
      casas.get(p.casas[pos]).input.focus({ preventScroll: false });
    };
    const palavrasDaCasa = k => palavras.filter(p => p.casas.includes(k));
    const conferirFim = () => {
      let certas = 0;
      for (const p of palavras) {
        const ok = p.casas.every(k => casas.get(k).input.value === casas.get(k).letra);
        if (ok) certas++;
        palco.querySelector(`[data-id="${p.id}"]`).classList.toggle('feita', ok);
      }
      ctx.info(`${certas} de ${palavras.length} palavras`);
      if (certas === palavras.length) ctx.terminar(`Cruzadinha completa, com ${palavras.length} palavras.`);
    };

    casas.forEach((casa, k) => {
      casa.input.addEventListener('focus', () => {
        if (atual && atual.casas.includes(k)) {
          pos = atual.casas.indexOf(k);
          return;
        }
        const ops = palavrasDaCasa(k);
        focar(ops.find(p => p.h) || ops[0], (ops.find(p => p.h) || ops[0]).casas.indexOf(k));
      });
      casa.input.addEventListener('click', () => {
        // Segundo toque na mesma casa troca entre horizontal e vertical
        const ops = palavrasDaCasa(k);
        if (ops.length > 1 && casa.ultimoToque && atual) {
          const outra = ops.find(p => p.id !== atual.id);
          focar(outra, outra.casas.indexOf(k));
        }
        casa.ultimoToque = true;
        casas.forEach(o => {
          if (o !== casa) o.ultimoToque = false;
        });
      });
      casa.input.addEventListener('input', () => {
        const letra = chavePalavra(casa.input.value).slice(-1);
        casa.input.value = letra;
        casa.el.classList.remove('errada', 'certa');
        if (letra && atual && pos < atual.tamanho - 1) focar(atual, pos + 1);
        conferirFim();
      });
      casa.input.addEventListener('keydown', e => {
        if (!atual) return;
        if (e.key === 'Backspace' && !casa.input.value && pos > 0) {
          e.preventDefault();
          const ant = casas.get(atual.casas[pos - 1]);
          ant.input.value = '';
          focar(atual, pos - 1);
          conferirFim();
          return;
        }
        const [l, c] = k.split(',').map(Number);
        const mov = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
        if (!mov) return;
        e.preventDefault();
        const alvo = `${l + mov[0]},${c + mov[1]}`;
        if (!casas.has(alvo)) return;
        const ops = palavrasDaCasa(alvo);
        const pref = ops.find(p => p.h === (mov[0] === 0)); // casas vizinhas são sempre da mesma palavra
        focar(pref, pref.casas.indexOf(alvo));
      });
    });
    palco.querySelector('.czj-listas').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const p = palavras.find(x => x.id === b.dataset.id);
      const vazia = p.casas.findIndex(k => !casas.get(k).input.value);
      focar(p, vazia < 0 ? 0 : vazia);
    });
    palco.querySelector('#czj-conferir').addEventListener('click', () => {
      casas.forEach(c => {
        c.el.classList.toggle('errada', !!c.input.value && c.input.value !== c.letra);
        c.el.classList.toggle('certa', !!c.input.value && c.input.value === c.letra);
      });
    });
    palco.querySelector('#czj-letra').addEventListener('click', () => {
      const alvo = atual
        ? atual.casas.map(k => casas.get(k)).find(c => c.input.value !== c.letra)
        : [...casas.values()].find(c => c.input.value !== c.letra);
      if (!alvo) return;
      alvo.input.value = alvo.letra;
      alvo.el.classList.remove('errada');
      conferirFim();
    });
    conferirFim();
  },
});
