import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const forbid = (...patterns) => ['error', { patterns: patterns.map(([group, message]) => ({ group, message })) }];

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'test-results', 'playwright-report', '.wrangler'] },
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-expressions': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      eqeqeq: ['error', 'smart'],
    },
  },
  // The layers of the project. Breaking one of these is a design mistake, not a style issue.
  {
    files: ['src/shared/**'],
    rules: {
      'no-restricted-imports': forbid([
        ['@/domain/*', '@/engine/*', '@/scenes/*', '@/services/*', '@/app/*', '@/ui/*'],
        'shared/ depends on nothing.',
      ]),
    },
  },
  {
    files: ['src/domain/**'],
    rules: {
      'no-restricted-imports': forbid([
        ['@/engine/*', '@/scenes/*', '@/services/*', '@/app/*', '@/ui/*', 'react'],
        'domain/ holds rules only. Emit an event instead.',
      ]),
      'no-restricted-globals': [
        'error',
        'window',
        'document',
        'localStorage',
        'navigator',
        'fetch',
        'setTimeout',
        'setInterval',
        'requestAnimationFrame',
      ],
    },
  },
  {
    files: ['src/engine/**', 'src/scenes/**'],
    rules: {
      'no-restricted-imports': forbid([
        ['@/services/*', '@/app/*', '@/ui/*', 'react'],
        'The engine draws; it does not know the app or the interface.',
      ]),
    },
  },
  {
    files: ['src/ui/**'],
    rules: {
      'no-restricted-imports': forbid([
        ['@/engine/*', '@/scenes/*'],
        'The interface asks app/actions for changes and reads the store.',
      ]),
    },
  },
  {
    files: ['src/services/**'],
    rules: {
      'no-restricted-imports': forbid([
        ['@/app/*', '@/ui/*', 'react'],
        'Services are used by app/, never the other way round.',
      ]),
    },
  },
);
