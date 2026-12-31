// Página comum (site.js): LGPD (nada de terceiros antes do aceite), "apagar meus dados", sequência e copiar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { construir, LIGADO } from './apoio/site.mjs';
import { abrir } from './apoio/navegador.mjs';

const desligado = construir('privacidade-off');
const ligado = construir('privacidade-on', { config: LIGADO });
const soGa = construir('privacidade-ga', { config: { ...LIGADO, adsenseClient: '' } });
const soAds = construir('privacidade-ads', { config: { ...LIGADO, ga4Id: '' } });
for (const s of [desligado, ligado, soGa, soAds]) assert.equal(s.codigo, 0, s.texto);

const CHAVE = 'imprimeai:consentimento';
const escolha = (anuncios, estatisticas) => ({ [CHAVE]: JSON.stringify({ v: 1, anuncios, estatisticas }) });
const GTAG = 'https://www.googletagmanager.com/gtag/js?id=G-ABCDE12345';
const ADS = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456';
const NEGADO = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
};
const pagina = async (site = ligado, op = {}, caminho = '/') => (await abrir(site, caminho, op)).importar('site.js');
const consentido = pg =>
  [...pg.window.dataLayer]
    .map(x => [...x])
    .filter(x => x[0] === 'consent')
    .at(-1)[2];
const marcadas = pg => pg.$$('#cookies input').map(i => i.checked);

test('configuração padrão: nenhum script de fora, nenhum dataLayer, nada guardado', async () => {
  const pg = await pagina(desligado);
  assert.deepEqual(pg.scriptsExternos(), []);
  assert.equal(pg.window.dataLayer, undefined);
  assert.equal(pg.window.localStorage.length, 0);
  assert.deepEqual(pg.pedidos, []);
});

test('primeira visita: pergunta, com tudo negado, caixas vazias e nada de terceiros', async () => {
  const pg = await pagina();
  assert.equal(pg.$('#cookies').hidden, false);
  assert.deepEqual(marcadas(pg), [false, false]);
  assert.deepEqual(pg.scriptsExternos(), []);
  assert.deepEqual(consentido(pg), NEGADO);
  assert.equal(pg.document.activeElement, pg.$('#cookies input'), 'o foco vai para o aviso');
});

test('recusar: um clique, fica guardado e não pergunta de novo', async () => {
  const pg = await pagina();
  await pg.clicar('[data-recusar]');
  assert.equal(pg.$('#cookies').hidden, true);
  assert.deepEqual(pg.guardado(CHAVE), { v: 1, anuncios: false, estatisticas: false });
  assert.deepEqual(pg.scriptsExternos(), []);
  assert.deepEqual(consentido(pg), NEGADO);
  const volta = await pagina(ligado, { guardado: escolha(false, false) });
  assert.equal(volta.$('#cookies').hidden, true);
  assert.deepEqual(volta.scriptsExternos(), []);
  assert.equal(volta.$('.ad-slot').hidden, true);
});

test('aceitar tudo: carrega os dois uma vez só, e anúncio continua não personalizado', async () => {
  const pg = await pagina();
  await pg.clicar('[data-aceitar]');
  assert.deepEqual(pg.scriptsExternos(), [GTAG, ADS]);
  assert.deepEqual(consentido(pg), { ...NEGADO, ad_storage: 'granted', analytics_storage: 'granted' });
  assert.equal(pg.window.adsbygoogle.requestNonPersonalizedAds, 1);
  assert.equal(pg.window.adsbygoogle.length, pg.$$('.ad-slot ins').length);
  assert.equal(pg.$('.ad-slot').hidden, false);
  await pg.clicar('footer [data-preferencias]');
  assert.deepEqual(marcadas(pg), [true, true], 'reabrir mostra a escolha feita');
  await pg.clicar('[data-aceitar]');
  assert.equal(pg.scriptsExternos().length, 2);
});

test('salvar só estatísticas: carrega só o Analytics, com IP anonimizado', async () => {
  const pg = await pagina();
  pg.$('[data-consentir="estatisticas"]').checked = true;
  await pg.clicar('[data-salvar]');
  assert.deepEqual(pg.scriptsExternos(), [GTAG]);
  const config = [...pg.window.dataLayer].map(x => [...x]).find(x => x[0] === 'config');
  assert.deepEqual(config, [
    'config',
    'G-ABCDE12345',
    { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false },
  ]);
  assert.equal(pg.$('.ad-slot').hidden, true);
});

test('retirar o consentimento: apaga os cookies do Google e recarrega; os outros cookies ficam', async () => {
  for (const [antes, clique] of [
    [escolha(true, true), '[data-recusar]'],
    [escolha(false, true), '[data-recusar]'],
    [escolha(true, false), '[data-recusar]'],
  ]) {
    const pg = await pagina(ligado, { guardado: antes, cookies: { _ga: '1', __gads: '2', outro: '3' } });
    await pg.clicar('footer [data-preferencias]');
    await pg.clicar(clique);
    assert.equal(pg.recargas, 1);
    assert.equal(pg.document.cookie, 'outro=3');
    assert.deepEqual(pg.guardado(CHAVE), { v: 1, anuncios: false, estatisticas: false });
  }
  const mais = await pagina(ligado, { guardado: escolha(true, false) });
  await mais.clicar('footer [data-preferencias]');
  await mais.clicar('[data-aceitar]');
  assert.equal(mais.recargas, 0, 'ampliar a escolha não precisa recarregar');
});

test('só um dos serviços configurado: pergunta apenas sobre ele', async () => {
  const ga = await pagina(soGa);
  assert.deepEqual(
    ga.$$('#cookies input').map(i => i.dataset.consentir),
    ['estatisticas']
  );
  await ga.clicar('[data-salvar]');
  assert.deepEqual(ga.scriptsExternos(), []);
  await ga.clicar('footer [data-preferencias]');
  await ga.clicar('[data-aceitar]');
  assert.deepEqual(ga.scriptsExternos(), [GTAG]);
  assert.equal(ga.guardado(CHAVE).anuncios, false);
  const ads = await pagina(soAds);
  await ads.clicar('[data-salvar]');
  assert.deepEqual(ads.scriptsExternos(), []);
  await ads.clicar('footer [data-preferencias]');
  await ads.clicar('[data-aceitar]');
  assert.deepEqual(ads.scriptsExternos(), [ADS]);
});

test('escolha adulterada ou armazenamento bloqueado valem como "sem escolha"', async () => {
  for (const op of [
    { guardado: { [CHAVE]: '{"v":1,"anuncios":"sim","estatisticas":true}' } },
    { guardado: { [CHAVE]: '{{{' } },
    { semArmazenamento: true },
  ]) {
    const pg = await pagina(ligado, op);
    assert.equal(pg.$('#cookies').hidden, false);
    assert.deepEqual(pg.scriptsExternos(), []);
    await pg.clicar('[data-recusar]');
    assert.equal(pg.$('#cookies').hidden, true);
  }
});

test('identificador adulterado na configuração da página não carrega script', async () => {
  const ajustar = h =>
    h.replace(
      '"adsense":"ca-pub-1234567890123456","ga4":"G-ABCDE12345"',
      '"adsense":"x&y=//mau.example","ga4":"G-1/../x"'
    );
  const pg = await pagina(ligado, { ajustar, guardado: escolha(true, true) });
  assert.deepEqual(pg.scriptsExternos(), []);
  assert.equal(pg.window.dataLayer, undefined);
  const sem = await pagina(ligado, {
    ajustar: h => h.replace(/<script type="application\/json" id="site-config">.*?<\/script>/, ''),
  });
  assert.deepEqual(sem.scriptsExternos(), []);
});

test('apagar meus dados: só o que é deste site, com a contagem certa', async () => {
  const pg = await pagina(
    desligado,
    { guardado: { 'imprimeai:gabarito': '0', 'cdz:progresso': '{}' }, cookies: { _gid: '1' } },
    '/privacidade/'
  );
  await pg.clicar('[data-apagar-dados]');
  assert.equal(pg.texto('#apagar-resultado'), 'Pronto: 1 item apagado deste aparelho.');
  assert.equal(pg.window.localStorage.getItem('cdz:progresso'), '{}', 'outro site no mesmo endereço não é afetado');
  assert.equal(pg.document.cookie, '');
  await pg.clicar('[data-apagar-dados]');
  assert.equal(pg.texto('#apagar-resultado'), 'Não havia nada guardado neste aparelho.');
  await pg.passar(5000);
  assert.equal(pg.recargas, 0);
});

test('apagar meus dados com serviços ligados recarrega; bloqueado ou sem lugar para a resposta não quebra', async () => {
  const pg = await pagina(ligado, { guardado: { 'imprimeai:a': '1', 'imprimeai:b': '2' } }, '/privacidade/');
  await pg.clicar('[data-apagar-dados]');
  assert.match(pg.texto('#apagar-resultado'), /2 itens apagados/);
  await pg.passar(1500);
  assert.equal(pg.recargas, 1);
  const bloq = await pagina(desligado, { semArmazenamento: true }, '/privacidade/');
  await bloq.clicar('[data-apagar-dados]');
  assert.match(bloq.texto('#apagar-resultado'), /Não havia nada/);
  const semSaida = await pagina(
    desligado,
    { guardado: { 'imprimeai:a': '1' }, ajustar: h => h.replace(' aria-controls="apagar-resultado"', '') },
    '/privacidade/'
  );
  await semSaida.clicar('[data-apagar-dados]');
  assert.equal(semSaida.window.localStorage.length, 0);
});

test('sequência do desafio do dia na capa: feito hoje, para manter, perdida e nome de jogo estranho', async () => {
  const seq = (ultimo, dias) => JSON.stringify({ ultimo, dias, melhor: dias });
  const pg = await pagina(desligado, {
    agora: '2026-12-30T10:00:00',
    guardado: {
      'imprimeai:sequencia:sudoku': seq('2026-12-30', 3),
      'imprimeai:sequencia:labirinto': seq('2026-12-29', 1),
      'imprimeai:sequencia:cruzadinha': seq('2026-12-29', 2),
      'imprimeai:sequencia:tabuada': seq('2026-12-01', 9),
    },
    ajustar: h =>
      h.replace(
        '</main>',
        '<i data-seq-jogo="../x">intacto</i><i data-seq-jogo="labirinto" id="lab"></i><i data-seq-jogo="cruzadinha" id="cruz"></i><i data-seq-jogo="sudoku" id="sud"></i><i data-seq-jogo="tabuada" id="tab">antes</i></main>'
      ),
  });
  assert.equal(pg.texto('[data-seq-jogo="../x"]'), 'intacto');
  assert.equal(pg.texto('#sud'), 'Feito hoje ✓ · 3 dias seguidos');
  assert.ok(pg.$('#sud').classList.contains('feito'));
  assert.equal(pg.texto('#lab'), 'Sequência de 1 dia: jogue hoje para manter');
  assert.equal(pg.texto('#cruz'), 'Sequência de 2 dias: jogue hoje para manter');
  assert.equal(pg.texto('#tab'), 'antes');
});

test('copiar a chave Pix: confirma quando copiou e não mente quando o navegador não deixa', async () => {
  const pg = await pagina(ligado);
  await pg.clicar('[data-copiar]');
  assert.deepEqual(pg.copiados, ['contato@exemplo.com']);
  assert.equal(pg.texto('[data-copiar]'), 'Copiado!');
  const nao = await pagina(ligado, { copiar: 'nao' });
  await nao.clicar('[data-copiar]');
  assert.equal(nao.texto('[data-copiar]'), 'Copiar chave Pix');
});
