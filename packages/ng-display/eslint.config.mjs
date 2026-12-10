import nx from '@nx/eslint-plugin';
import baseConfig from '../../eslint.config.mjs';

export default [
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
  ...baseConfig,
  {
    files: ['**/*.json'],
    rules: {
      '@nx/dependency-checks': [
        'error',
        {
          // Build/test scaffolding is excluded from the published dependency
          // contract (same as ng-navigation and ng-ai). Keeps build-only tools
          // out of peerDependencies.
          ignoredFiles: [
            '{projectRoot}/eslint.config.{js,cjs,mjs,ts,cts,mts}',
            '{projectRoot}/vite.config.{js,cjs,mjs,ts,cts,mts}',
            '{projectRoot}/src/test-setup.ts',
          ],
        },
      ],
    },
    languageOptions: {
      parser: await import('jsonc-eslint-parser'),
    },
  },
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: [],
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          // Attribute components (`button[gr-avatar-group-action]`) keep the
          // native element, as the parts that are buttons or links need.
          type: ['element', 'attribute'],
          prefix: [
            'gr-card',
            'gr-badge',
            'gr-carousel',
            'gr-accordion',
            'gr-avatar',
            'gr-collapsible',
            'gr-separator',
            'gr-table',
            'gr-featured-icon',
            'gr-item',
            'gr-qr-code',
            'gr-media-range-player',
            'gr-word-timeline',
          ],
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    rules: {},
  },
];
