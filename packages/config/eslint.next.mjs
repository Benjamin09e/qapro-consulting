import base from './eslint.base.mjs';
import reactHooks from 'eslint-plugin-react-hooks';

/** Shared flat ESLint config for the Next.js app and React packages. */
export default [
  ...base,
  {
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
];
