// Onde está o Chrome e onde guardar arquivos temporários dos scripts de teste (e2e, capturas, pins).
// CHROME_PATH e PASTA_TMP podem ser definidos no ambiente; nada é baixado.
import { existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CANDIDATOS = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];
export const CHROME = CANDIDATOS.find(c => c && existsSync(c));
if (!CHROME) {
  console.error('Chrome não encontrado. Defina CHROME_PATH com o caminho do executável.');
  process.exit(1);
}

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
export function pastaTemporaria(nome) {
  const pasta = join(process.env.PASTA_TMP || join(RAIZ, '.tmp'), nome);
  mkdirSync(pasta, { recursive: true });
  return pasta;
}
