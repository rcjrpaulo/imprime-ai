// Pequenos utilitários de HTML usados pelo build.
export const esc = t =>
  String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Monta funções de endereço a partir da configuração (tudo respeita basePath). */
export function enderecos(config) {
  const basePath = (config.basePath || '').replace(/\/$/, '');
  const baseUrl = config.baseUrl.replace(/\/$/, '');
  return {
    basePath,
    baseUrl,
    /** caminho interno ("/sudoku/") -> href com basePath */
    u: caminho => `${basePath}${caminho}`,
    /** caminho interno -> URL absoluta (canonical, sitemap, Open Graph) */
    abs: caminho => `${baseUrl}${caminho}`,
    exibicao: baseUrl.replace(/^https?:\/\//, ''),
  };
}

export const minusc = t => t.charAt(0).toLowerCase() + t.slice(1);

/** JSON dentro de <script type="application/json|ld+json">: "<" escapado para nunca fechar a tag. */
export const jsonSeguro = obj =>
  JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
