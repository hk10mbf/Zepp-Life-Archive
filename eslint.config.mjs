import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/*.tsbuildinfo',
      'data/**',
      'backups/**',
      'docs/**'
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['packages/frontend/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // Data fetching inside effects is the established pattern in this app
      'react-hooks/set-state-in-effect': 'off'
    },
    languageOptions: {
      globals: { ...globals.browser }
    }
  },
  {
    files: ['packages/backend/**/*.ts', 'packages/core/**/*.ts'],
    languageOptions: {
      globals: { ...globals.node }
    }
  },
  {
    // Test files use node globals too
    files: ['packages/*/tests/**/*.ts'],
    languageOptions: {
      globals: { ...globals.node }
    }
  }
);
