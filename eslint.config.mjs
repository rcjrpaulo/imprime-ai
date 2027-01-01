import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

/** Folders a layer cannot import (the direction of the dependencies is in docs/agents/architecture.md). */
const noImport = (patterns, reason) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: patterns, message: reason }] }],
});

export default defineConfig([
  globalIgnores(['**/dist*/**', '**/coverage/**', '**/.tmp/**', 'pins/**']),
  js.configs.recommended,
  {
    name: 'project/base',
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

  // Run in Node: site generation, scripts and tests.
  {
    name: 'project/node',
    files: ['scripts/**', 'tests/**', '*.mjs'],
    languageOptions: { globals: globals.node },
  },

  // Generators and sheets: run in the build, in the tests and in the browser. They only have the globals that exist on both sides.
  {
    name: 'project/generators',
    files: ['src/lib/**'],
    languageOptions: { globals: globals['shared-node-browser'] },
    rules: {
      'no-console': 'error',
      ...noImport(['node:*', '**/client/**', '**/scripts/**'], 'src/lib can only import from src/lib.'),
    },
  },

  // Goes to the browser.
  {
    name: 'project/browser',
    files: ['src/client/**'],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-console': 'error',
      ...noImport(
        ['node:*', '**/scripts/**'],
        'src/client goes to the browser: it only imports from src/lib and src/client.'
      ),
    },
  },

  // Each function is a list of pages with their texts: splitting it would only scatter the content of a single subject.
  { name: 'project/pages', files: ['scripts/pages/**'], rules: { 'max-lines-per-function': 'off' } },
  // A test is a table of cases and nested loops: what matters is covering everything, not the size.
  {
    name: 'project/tests',
    files: ['tests/**'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off', 'max-depth': 'off', complexity: 'off' },
  },
  // They open Chrome: part of the code runs inside the page (page.evaluate).
  {
    name: 'project/inside-chrome',
    files: [
      'scripts/e2e.mjs',
      'scripts/e2e/**',
      'scripts/screenshot.mjs',
      'scripts/gallery.mjs',
      'scripts/pins.mjs',
      'tests/support/browser.mjs',
    ],
    languageOptions: { globals: globals.browser },
  },
  prettier,
]);
