import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { compileResume } from './cv/generate.ts';
import { resumeFilename, resumePath } from './src/data/portfolio.ts';

const resumeDisposition = `inline; filename="${resumeFilename}"`;

export default defineConfig({
    plugins: [
        react(),
        {
            name: 'resume-pdf',
            apply: 'build',
            buildStart() {
                this.emitFile({ type: 'asset', fileName: resumePath.slice(1), source: compileResume() });
            },
        },
        {
            name: 'resume-preview',
            apply: 'serve',
            configureServer(server) {
                server.middlewares.use(resumePath, (_req, res) => {
                    const pdf = compileResume();
                    res.setHeader('Content-Type', 'application/pdf');
                    res.setHeader('Content-Disposition', resumeDisposition);
                    res.setHeader('Cache-Control', 'no-store');
                    res.end(pdf);
                });
            },
            configurePreviewServer(server) {
                server.middlewares.use(resumePath, (_req, res, next) => {
                    res.setHeader('Content-Disposition', resumeDisposition);
                    next();
                });
            },
        },
    ],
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
