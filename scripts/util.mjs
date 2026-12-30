// Pequenos utilitários de HTML usados pelo build.
export const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Monta funções de endereço a partir da configuração (tudo respeita basePath). */
export function enderecos(config) {
  const basePath = (config.basePath || '').replace(/\/$/, '');
  const baseUrl = config.baseUrl.replace(/\/$/, '');
  return {
    basePath,
    baseUrl,
    /** caminho interno ("/sudoku/") -> href com basePath */
    u: (caminho) => `${basePath}${caminho}`,
    /** caminho interno -> URL absoluta (canonical, sitemap, Open Graph) */
    abs: (caminho) => `${baseUrl}${caminho}`,
    exibicao: baseUrl.replace(/^https?:\/\//, ''),
  };
}

export const minusc = (t) => t.charAt(0).toLowerCase() + t.slice(1);
