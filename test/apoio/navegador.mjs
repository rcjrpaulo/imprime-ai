// Apoio dos testes de tela: abre uma página gerada pelo build no jsdom e carrega nela os módulos de src/cliente.
//
// Os módulos leem `document` e guardam estado ao serem importados (como em uma aba de verdade). Por isso
// cada página aberta importa cópias novas deles: o endereço ganha "?aba=N" e o gancho abaixo repete o
// "?aba=N" nos módulos importados por eles.
//
// O relógio é de mentira (node:test): o tempo só anda com pg.passar(ms), então nada depende da velocidade da máquina.
import { registerHooks } from 'node:module';
import { mock } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';

const CLIENTE = new URL('../../src/cliente/', import.meta.url).href;
registerHooks({
  resolve(especificador, contexto, proximo) {
    const r = proximo(especificador, contexto);
    const aba = /\?aba=\d+$/.exec(contexto.parentURL || '');
    return aba && r.url.startsWith(CLIENTE) && !r.url.includes('?') ? { ...r, url: r.url + aba[0] } : r;
  },
});

const ORIGEM = 'https://rcjrpaulo.github.io';
const BASE = '/imprime-ai';
const proximaVolta = setImmediate;
let abas = 0;

const global = (nome, valor) =>
  Object.defineProperty(globalThis, nome, { value: valor, configurable: true, writable: true });
const bloqueado = (alvo, nome) =>
  Object.defineProperty(alvo, nome, {
    configurable: true,
    get() {
      throw new Error('armazenamento bloqueado');
    },
  });

/**
 * Abre uma página do site montado.
 * @param site resultado de construir()
 * @param caminho ex.: '/sudoku/'
 * @param op { hash, guardado: {chave: texto}, semArmazenamento, agora: '2026-12-30T10:00:00', copiar: 'sim'|'nao', ajustar(html) }
 */
export async function abrir(site, caminho, op = {}) {
  abas += 1;
  const aba = abas;
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: new Date(op.agora || '2026-12-30T10:00:00') });

  const estado = { recargas: 0, impressoes: 0, copiados: [], pedidos: [], erros: [] };
  const avisos = new VirtualConsole();
  avisos.on('jsdomError', e => {
    if (/navigation/i.test(e.message)) estado.recargas += 1;
    else estado.erros.push(e);
  });
  const html = (op.ajustar || (h => h))(site.pagina(caminho));
  const { window } = new JSDOM(html, {
    url: `${ORIGEM}${BASE}${caminho}${op.hash ? `#${op.hash}` : ''}`,
    virtualConsole: avisos,
    pretendToBeVisual: false,
  });
  const { document } = window;
  for (const [k, v] of Object.entries(op.guardado || {})) window.localStorage.setItem(k, v);
  for (const [k, v] of Object.entries(op.cookies || {})) document.cookie = `${k}=${v}; path=/`;

  window.Element.prototype.scrollIntoView = () => {};
  window.Element.prototype.setPointerCapture = () => {};
  window.print = () => {
    estado.impressoes += 1;
  };
  Object.defineProperty(window.navigator, 'clipboard', {
    value: {
      writeText: async t => {
        if (op.copiar === 'nao') throw new Error('sem permissão');
        estado.copiados.push(t);
      },
    },
  });

  global('window', window);
  for (const nome of ['document', 'location', 'history', 'navigator', 'FormData']) global(nome, window[nome]);
  for (const nome of ['localStorage', 'sessionStorage'])
    if (op.semArmazenamento) bloqueado(globalThis, nome);
    else global(nome, window[nome]);
  // A "rede" só conhece os arquivos do próprio site montado.
  global('fetch', async (url, opcoes) => {
    estado.pedidos.push(url);
    if (opcoes?.credentials !== 'omit' || !url.startsWith(`${BASE}/dados/`))
      throw new Error(`pedido não esperado: ${url}`);
    const arquivo = join(site.pasta, url.slice(BASE.length));
    return { ok: existsSync(arquivo), json: async () => JSON.parse(readFileSync(arquivo, 'utf8')) };
  });

  const $ = s => document.querySelector(s);
  const evento = (alvo, tipo, Classe = 'Event', extra = {}) => {
    const ev = new window[Classe](tipo, { bubbles: true, cancelable: true, ...extra });
    (typeof alvo === 'string' ? $(alvo) : alvo).dispatchEvent(ev);
    return ev;
  };
  const pg = Object.assign(estado, {
    window,
    document,
    $,
    evento,
    $$: s => [...document.querySelectorAll(s)],
    texto: s => $(s).textContent,
    /** Deixa terminar promessas e tarefas curtas (fetch, hashchange). */
    async assentar() {
      for (let i = 0; i < 12; i++) {
        await new Promise(r => {
          proximaVolta(r);
        });
        mock.timers.tick(1);
      }
    },
    async passar(ms) {
      mock.timers.tick(ms);
      await pg.assentar();
    },
    async importar(arquivo) {
      await import(`${CLIENTE}${arquivo}?aba=${aba}`);
      await pg.assentar();
      return pg;
    },
    async clicar(alvo) {
      const el = typeof alvo === 'string' ? $(alvo) : alvo;
      if (!el) throw new Error(`não achei ${alvo}`);
      el.click();
      await pg.assentar();
    },
    async digitar(alvo, valor, tipo = 'input') {
      const el = typeof alvo === 'string' ? $(alvo) : alvo;
      el.value = valor;
      evento(el, tipo);
      await pg.assentar();
    },
    tecla: (alvo, key) => evento(alvo, 'keydown', 'KeyboardEvent', { key }),
    ponteiro: (alvo, tipo, x, y, extra = {}) =>
      evento(alvo, tipo, 'PointerEvent', { clientX: x, clientY: y, pointerId: 1, ...extra }),
    /** O jsdom não calcula tamanhos: diz ao elemento onde ele "está" na tela. */
    posicionar(alvo, width, height) {
      (typeof alvo === 'string' ? $(alvo) : alvo).getBoundingClientRect = () => ({ left: 0, top: 0, width, height });
    },
    async irPara(hash) {
      window.location.hash = hash;
      await pg.assentar();
    },
    hash: () => Object.fromEntries(new URLSearchParams(window.location.hash.slice(1))),
    guardado: chave => JSON.parse(window.localStorage.getItem(chave)),
    scriptsExternos: () =>
      [...document.querySelectorAll('script[src]')].map(s => s.src).filter(s => !s.startsWith(ORIGEM)),
  });
  return pg;
}
