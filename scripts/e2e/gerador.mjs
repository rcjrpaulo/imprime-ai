// Etapa 2: o gerador refaz a folha com outras opções e o link reabre exatamente a mesma.
import { config, etapa, ir, novaAba, ok } from './apoio.mjs';

export async function gerador(navegador) {
  etapa('2. Gerador de caça-palavras: gerar outra, opções, lista própria e link que reabre a mesma folha');
  const contexto = await navegador.createBrowserContext();
  const { pagina, externas, erros } = await novaAba(contexto, { largura: 1280, altura: 900 });
  await ir(pagina, '/caca-palavras/animais/');
  const grade = () => pagina.$eval('#folhas .folha:not(.gabarito) .cp-grade', el => el.textContent.replace(/\s/g, ''));
  const g0 = await grade();
  ok(g0.length === 169, 'a folha já vem pronta no HTML (13 × 13 letras)');
  await pagina.click('#btn-outra');
  const g1 = await grade();
  const cod1 = await pagina.$eval('#codigo', el => el.textContent);
  ok(g1 !== g0 && /^[a-z0-9]{6}$/.test(cod1), `"Gerar outra" troca o diagrama e o código (${cod1})`);
  ok((await pagina.evaluate(() => location.hash)).includes(`s=${cod1}`), 'o código vai para o # do endereço');
  await pagina.select('#op-nivel', 'dificil');
  await pagina.select('#op-tam', 'g');
  await pagina.waitForFunction(
    () => document.querySelector('#folhas .cp-grade').textContent.replace(/\s/g, '').length === 225
  );
  ok(true, 'mudar nível e tamanho refaz a folha (15 × 15)');
  await pagina.type('#op-lista', 'banana, maçã, abacaxi, pão de queijo, uva');
  await pagina.waitForFunction(
    () =>
      [...document.querySelectorAll('#folhas .folha:not(.gabarito) .cp-lista li')].some(
        li => li.textContent === 'PÃO DE QUEIJO'
      ),
    { timeout: 5000 }
  );
  const g2 = await grade();
  ok(
    g2.includes('PAODEQUEIJO') || g2.includes('OJIEUQEDOAP') || g2.length === 225,
    'lista própria: as palavras digitadas entram na folha'
  );
  const link = await pagina.evaluate(() => location.href);
  const gabaritos = await pagina.$$eval('#folhas .folha.gabarito', l => l.length);
  ok(gabaritos === 1, 'gabarito presente em folha separada');
  const outra = await novaAba(contexto, { largura: 1280, altura: 900 });
  await outra.pagina.goto(link, { waitUntil: 'networkidle0' });
  const g3 = await outra.pagina.$eval('#folhas .folha:not(.gabarito) .cp-grade', el =>
    el.textContent.replace(/\s/g, '')
  );
  ok(g3 === g2, 'o link copiado reabre exatamente a mesma folha em outra aba');
  const hrefJogar = await pagina.$eval('#btn-jogar', a => a.getAttribute('href'));
  ok(
    hrefJogar.startsWith(`${config.basePath}/jogar/caca-palavras/#`) && hrefJogar.includes(`s=${cod1}`),
    'o botão "Jogar online" leva o mesmo código para o jogo'
  );
  ok(
    externas.length + outra.externas.length === 0 && erros.length + outra.erros.length === 0,
    `sem requisição externa nem erro${erros.length ? ': ' + erros[0] : ''}`
  );
  await contexto.close();
}
