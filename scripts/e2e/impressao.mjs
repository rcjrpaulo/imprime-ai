// Etapa 5: a folha e o gabarito saem em páginas A4 separadas.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { etapa, ir, novaAba, ok, SAIDA } from './apoio.mjs';

export async function impressao(navegador) {
  etapa('5. Impressão em PDF (A4)');
  const contexto = await navegador.createBrowserContext();
  const { pagina } = await novaAba(contexto, { largura: 1280, altura: 900 });
  const paginasDoPdf = buf =>
    (
      Buffer.from(buf)
        .toString('latin1')
        .match(/\/Type\s*\/Page(?![s\w])/g) || []
    ).length;
  const casos = [
    ['/caca-palavras/animais/', 2],
    ['/cruzadinha/animais/', 2],
    ['/continhas/3-ano/', 2],
    ['/caligrafia/letra-a/', 1],
    ['/bingo/numeros/', 3],
    ['/tabuada/tabela-completa/', 1],
    ['/labirinto/dificil/', 2],
  ];
  for (const [caminho, esperado] of casos) {
    await ir(pagina, caminho);
    const pdf = await pagina.pdf({ preferCSSPageSize: true, printBackground: true });
    writeFileSync(join(SAIDA, `impressao${caminho.replace(/\//g, '-')}.pdf`), pdf);
    const n = paginasDoPdf(pdf);
    const a4 = /\/MediaBox\s*\[\s*0\s+0\s+59[45](\.\d+)?\s+84[12](\.\d+)?\s*\]/.test(
      Buffer.from(pdf).toString('latin1')
    );
    ok(n === esperado && a4, `${caminho}: PDF com ${n} página(s) A4 (esperado ${esperado})`);
  }
  await ir(pagina, '/caca-palavras/animais/');
  await pagina.click('#com-gabarito');
  const semGabarito = paginasDoPdf(await pagina.pdf({ preferCSSPageSize: true, printBackground: true }));
  ok(
    semGabarito === 1,
    `desmarcando o gabarito o PDF fica com ${semGabarito} página (esperado 1), sem página em branco`
  );
  await contexto.close();
}
