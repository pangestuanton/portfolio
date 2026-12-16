export default [{
    files: ['**/*.mjs', '**/*.js'],
    ignores: ['js/vendor/**', 'dist/**', 'node_modules/**', '.vercel/**'],
    languageOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        globals: Object.fromEntries([
            'window', 'document', 'localStorage', 'matchMedia', 'requestAnimationFrame', 'cancelAnimationFrame',
            'IntersectionObserver', 'ResizeObserver', 'MutationObserver', 'CustomEvent', 'Node',
            'Element', 'HTMLElement', 'HTMLButtonElement', 'HTMLDialogElement', 'HTMLMetaElement',
            'setTimeout', 'clearTimeout', 'AbortController', 'fetch', 'console', 'URL',
            'Request', 'Response', 'URLSearchParams',
        ].map(name => [name, 'readonly'])),
    },
    rules: {
        'no-undef': 'error',
        'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
        'no-unreachable': 'error',
        'no-dupe-keys': 'error',
        'no-constant-condition': 'error',
        'no-duplicate-imports': 'error',
        'valid-typeof': 'error',
        eqeqeq: 'error',
    },
}, {
    // Node-only entrypoints: build, dev server, and tests.
    files: ['scripts/**/*.mjs', 'tests/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly' } },
}];
