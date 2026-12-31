// A versão que entra no endereço dos arquivos do navegador (assets/<versão>/).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** Resumo do nome e do conteúdo de tudo o que está nas pastas: mudou algo, muda o endereço e o cache não serve o antigo. */
export function versaoDosArquivos(raiz, pastas) {
  const resumo = createHash('sha256');
  for (const pasta of pastas) {
    const arquivos = readdirSync(join(raiz, pasta), { recursive: true, withFileTypes: true })
      .filter(e => e.isFile())
      .map(e => join(e.parentPath, e.name))
      .sort();
    for (const arq of arquivos) resumo.update(arq.slice(raiz.length)).update(readFileSync(arq));
  }
  return resumo.digest('hex').slice(0, 10);
}
