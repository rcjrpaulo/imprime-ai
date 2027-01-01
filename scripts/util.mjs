// Small HTML utilities used by the build.
export const esc = t =>
  String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Creates the address functions from the configuration (everything respects basePath). */
export function addresses(config) {
  const basePath = (config.basePath || '').replace(/\/$/, '');
  const baseUrl = config.baseUrl.replace(/\/$/, '');
  return {
    basePath,
    baseUrl,
    /** internal path ("/sudoku/") -> href with basePath */
    u: path => `${basePath}${path}`,
    /** internal path -> absolute URL (canonical, sitemap, Open Graph) */
    abs: path => `${baseUrl}${path}`,
    display: baseUrl.replace(/^https?:\/\//, ''),
  };
}

export const lowerFirst = t => t.charAt(0).toLowerCase() + t.slice(1);

/** JSON inside <script type="application/json|ld+json">: "<" escaped so that it never closes the tag. */
export const safeJson = obj =>
  JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
