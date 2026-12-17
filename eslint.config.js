// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const prettier = require('eslint-config-prettier');
const tsdoc = require('eslint-plugin-tsdoc');

/**
 * Impide que una capa importe de las capas que no le corresponden.
 *
 * @param {string} name - Carpeta de la capa dentro de `src/app`.
 * @param {string[]} forbidden - Capas que no puede importar.
 * @returns {import('eslint').Linter.Config} Configuración de la regla para esa capa.
 */
const layer = (name, forbidden) => ({
  files: [`src/app/${name}/**/*.ts`],
  ignores: ['**/*.spec.ts'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: `(^@|/)(${forbidden.join('|')})(/|$)`,
            message: `La capa ${name} no puede depender de: ${forbidden.join(', ')}.`,
          },
        ],
      },
    ],
  },
});

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
      prettier,
    ],
    plugins: { tsdoc },
    /* Aplica las reglas de plantilla también a los templates en línea. */
    processor: angular.processInlineTemplates,
    rules: {
      'tsdoc/syntax': 'error',
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
    },
  },
  /* Hace cumplir en el lint la dirección de dependencias de la arquitectura. */
  layer('domain', ['application', 'infrastructure', 'presentation']),
  layer('application', ['infrastructure', 'presentation']),
  layer('infrastructure', ['presentation']),
  layer('presentation', ['infrastructure']),
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
]);
