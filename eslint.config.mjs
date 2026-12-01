import tsPlugin from '@typescript-eslint/eslint-plugin';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', '.specstory/**'],
  },
  ...tsPlugin.configs['flat/recommended'],
];
