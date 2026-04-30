module.exports = {
  extends: [
    '@moralisweb3',
    'plugin:@next/next/recommended',
    'plugin:cypress/recommended',
    'plugin:react-hooks/recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
  ],
  ignorePatterns: ['**/build/**/*', 'typechain-types/**', 'artifacts/**', 'src/generated/**'],
  env: {
    jest: true,
  },
  rules: {
    'no-console': 'off',
    'import/no-unresolved': 'off',
    'import/export': 'off',
  },
};
