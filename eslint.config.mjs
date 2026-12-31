import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

/** Pastas que uma camada não pode importar (o sentido das dependências está em docs/agents/architecture.md). */
const semImportar = (padroes, motivo) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: padroes, message: motivo }] }],
});

export default defineConfig([
  globalIgnores(['**/dist*/**', '**/coverage/**', '**/.tmp/**', 'pins/**']),
  js.configs.recommended,
  {
    name: 'projeto/base',
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
    },
  },

  // Rodam no Node: geração do site, scripts e testes.
  {
    name: 'projeto/node',
    files: ['scripts/**', 'test/**', '*.mjs'],
    languageOptions: { globals: globals.node },
  },

  // Geradores e folhas: rodam no build, nos testes e no navegador. Só têm os globais que existem nos dois lados.
  {
    name: 'projeto/geradores',
    files: ['src/lib/**'],
    languageOptions: { globals: globals['shared-node-browser'] },
    rules: {
      'no-console': 'error',
      ...semImportar(['node:*', '**/cliente/**', '**/scripts/**'], 'src/lib só pode importar de src/lib.'),
    },
  },

  // Vai para o navegador.
  {
    name: 'projeto/navegador',
    files: ['src/cliente/**'],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-console': 'error',
      ...semImportar(
        ['node:*', '**/scripts/**'],
        'src/cliente vai para o navegador: só importa de src/lib e src/cliente.'
      ),
    },
  },

  // Cada função é uma lista de páginas com seus textos: dividir só espalharia o conteúdo de um mesmo assunto.
  { name: 'projeto/paginas', files: ['scripts/paginas/**'], rules: { 'max-lines-per-function': 'off' } },
  // Teste é tabela de casos e laços aninhados: o que importa é cobrir tudo, não o tamanho.
  {
    name: 'projeto/testes',
    files: ['test/**'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off', 'max-depth': 'off', complexity: 'off' },
  },
  // Abrem o Chrome: parte do código roda dentro da página (aba.evaluate).
  {
    name: 'projeto/dentro-do-chrome',
    files: [
      'scripts/e2e.mjs',
      'scripts/e2e/**',
      'scripts/captura.mjs',
      'scripts/galeria.mjs',
      'scripts/pins.mjs',
      'test/apoio/navegador.mjs',
    ],
    languageOptions: { globals: globals.browser },
  },
  prettier,
]);
