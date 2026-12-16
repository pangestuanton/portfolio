import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [react()],
    build: {
        target: 'es2022',
        sourcemap: false,
        rolldownOptions: {
            output: {
                codeSplitting: {
                    groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]build[\\/]/ }],
                },
            },
        },
    },
    test: {
        environment: 'jsdom',
        setupFiles: ['./tests/setup.ts'],
        restoreMocks: true,
    },
});
