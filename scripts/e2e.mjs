// Teste de ponta a ponta no Chrome instalado (puppeteer-core, sem baixar navegador).
// Uso: npm run build && npm run e2e
// O que ele prova:
//  1. com a configuração padrão, NENHUMA requisição sai da origem do site e a CSP não acusa nada;
//  2. gerador: gerar outra, mudar opções, lista própria e link que reabre a mesma folha;
//  3. entradas maliciosas no endereço (#) e no localStorage não viram HTML nem código;
//  4. jogos jogados até o fim: caça-palavras, sudoku (desafio do dia, com sequência), cruzadinha, labirinto e tabuada;
//  5. impressão em PDF A4 (folha + gabarito em páginas separadas);
//  6. "apagar meus dados" limpa só o que é do site;
//  7. em uma cópia de teste com anúncios e estatísticas LIGADOS: nada de terceiro antes do aceite,
//     opções separadas, recusar funciona, e só carrega o que foi aceito (Consent Mode v2).
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CHROME, pastaTemporaria } from './navegador.mjs';
import { criarServidor } from './servidor.mjs';
import { DIST, placar, PORTA, SAIDA } from './e2e/apoio.mjs';
import { paginasPrincipais } from './e2e/paginas.mjs';
import { gerador } from './e2e/gerador.mjs';
import { entradasMaliciosas } from './e2e/entradas.mjs';
import { jogosAteOFim } from './e2e/jogos.mjs';
import { impressao } from './e2e/impressao.mjs';
import { apagarDados, consentimento } from './e2e/privacidade.mjs';

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('Rode "npm run build" antes do e2e.');
  process.exit(1);
}
const ETAPAS = [paginasPrincipais, gerador, entradasMaliciosas, jogosAteOFim, impressao, apagarDados, consentimento];

const servidor = criarServidor();
await new Promise((res, rej) => servidor.once('error', rej).listen(PORTA, '127.0.0.1', res));
const navegador = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: pastaTemporaria('perfil-e2e'),
  args: ['--disable-gpu'],
});
const { falhas } = placar;

try {
  for (const etapa of ETAPAS) await etapa(navegador);
} catch (e) {
  falhas.push(`exceção: ${e.stack || e}`);
  console.error(e);
} finally {
  await navegador.close();
  await new Promise(r => servidor.close(r));
}

console.log(`\ne2e: ${placar.passou} verificações passaram, ${falhas.length} falharam.`);
if (falhas.length) {
  console.log('Falhas:\n- ' + falhas.join('\n- '));
  process.exit(1);
}
console.log(`Arquivos gerados (PDFs e capturas): ${SAIDA}`);
