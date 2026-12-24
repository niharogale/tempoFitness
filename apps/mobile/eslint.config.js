const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

/**
 * Restricts what a layer may import. See "Keeping business logic apart from SQLite"
 * in docs/ARCHITECTURE.md.
 *
 * Every layer must also use "@/..." instead of "../", because a relative path would
 * let an import cross layers without matching these patterns.
 */
function layer(name, patterns) {
  return {
    files: [`src/${name}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ regex: '^\\.\\./', message: 'Use "@/..." instead of "../".' }, ...patterns],
        },
      ],
    },
  };
}

module.exports = defineConfig([
  globalIgnores(['dist/*', '.expo/*']),
  expoConfig,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },

  // An allowlist, so that a newly added package is also rejected by default.
  layer('domain', [
    {
      regex: '^(?!\\.\\.?/|@/domain/)',
      message: 'domain is pure: it may import only from domain.',
    },
  ]),
  layer('db', [
    {
      regex: '^(react|react-native|expo-router)(/|$)|^@/(features|app)(/|$)',
      message: 'db may import domain, but not UI code.',
    },
  ]),
  layer('features', [
    { regex: '^@/app(/|$)', message: 'features may not import screens.' },
    { regex: '^expo-sqlite(/|$)', message: 'Only db may use expo-sqlite.' },
  ]),
  layer('app', [
    {
      regex: '^expo-sqlite(/|$)|^@/(db|domain)(/|$)',
      message: 'Screens may import only from features.',
    },
  ]),
]);
