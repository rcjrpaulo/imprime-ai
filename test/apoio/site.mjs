// Apoio dos testes: monta o site de verdade (scripts/build.mjs) em test/.tmp, com a configuração e o conteúdo pedidos.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const TMP = join(RAIZ, 'test/.tmp');
export const PADRAO = JSON.parse(readFileSync(join(RAIZ, 'site.config.json'), 'utf8'));
export const LIGADO = {
  emailContato: 'contato@exemplo.com',
  adsenseClient: 'ca-pub-1234567890123456',
  ga4Id: 'G-ABCDE12345',
  pixChave: 'contato@exemplo.com',
  afiliados: { lapis: { rotulo: 'Lápis <de cor>', url: 'https://loja.example/lapis?a=1&b=2' } },
};

export function rodar(script, env = {}, args = []) {
  const r = spawnSync(process.execPath, [join(RAIZ, 'scripts', script), ...args], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
  return { codigo: r.status, texto: r.stdout + r.stderr };
}

/** Copia conteudo/ e troca o que o teste pedir: { 'temas/x.json': objeto | texto | (antes) => depois | null (apaga) }. */
export function copiarConteudo(nome, trocas = {}) {
  const pasta = join(TMP, `conteudo-${nome}`);
  rmSync(pasta, { recursive: true, force: true });
  cpSync(join(RAIZ, 'conteudo'), pasta, { recursive: true });
  for (const [arquivo, troca] of Object.entries(trocas)) {
    const alvo = join(pasta, arquivo);
    if (troca === null) {
      rmSync(alvo);
      continue;
    }
    const novo = typeof troca === 'function' ? troca(JSON.parse(readFileSync(alvo, 'utf8'))) : troca;
    writeFileSync(alvo, typeof novo === 'string' ? novo : JSON.stringify(novo));
  }
  return pasta;
}

/** Monta o site e devolve o resultado, com `ler` e `pagina` para olhar os arquivos gerados. */
export function construir(nome, { config, conteudo, env = {} } = {}) {
  const pasta = join(TMP, `site-${nome}`);
  mkdirSync(TMP, { recursive: true });
  const arquivoConfig = join(TMP, `config-${nome}.json`);
  writeFileSync(arquivoConfig, JSON.stringify({ ...PADRAO, ...config }));
  const ambiente = {
    DIST_DIR: pasta,
    SITE_CONFIG: arquivoConfig,
    ...(conteudo ? { CONTEUDO_DIR: copiarConteudo(nome, conteudo) } : {}),
    ...env,
  };
  const r = rodar('build.mjs', ambiente);
  return {
    ...r,
    env: ambiente,
    pasta,
    ler: arquivo => readFileSync(join(pasta, arquivo), 'utf8'),
    pagina: caminho => readFileSync(join(pasta, caminho, 'index.html'), 'utf8'),
  };
}
