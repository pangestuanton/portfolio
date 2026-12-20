import { describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import process from 'node:process';
import { build } from 'vite';

const root = process.cwd();
const read = (path: string): string => readFileSync(join(root, path), 'utf8');

describe('React + Vite architecture', () => {
    it('uses React 19, Vite, strict TypeScript, oxlint and Vitest scripts', () => {
        const pkg = JSON.parse(read('package.json')) as {
            scripts: Record<string, string>;
            dependencies: Record<string, string>;
            devDependencies: Record<string, string>;
        };
        expect(Object.keys(pkg.dependencies)).toEqual(expect.arrayContaining(['react', 'react-dom', 'react-router-dom', 'three', 'lucide-react']));
        expect(pkg.dependencies.react).toMatch(/^\^?19\./);
        expect(pkg.dependencies.three).toMatch(/^\^?0\.170\./);
        expect(pkg.dependencies['lucide-react']).toBeTruthy();
        expect(Object.keys(pkg.devDependencies)).toEqual(expect.arrayContaining(['vite', '@vitejs/plugin-react', 'typescript', 'vitest', 'oxlint', 'jsdom', '@testing-library/react']));
        expect(pkg.scripts).toMatchObject({
            dev: 'vite',
            build: 'vite build',
            preview: 'vite preview',
            test: 'vitest run',
        });
        expect(pkg.scripts.typecheck).toContain('tsc -p tsconfig.json');
        expect(pkg.scripts.typecheck).toContain('tsc -p tsconfig.node.json');
        expect(pkg.scripts.lint).toContain('oxlint');
        expect(pkg.scripts.verify).toContain('npm run typecheck');

        const tsconfig = JSON.parse(read('tsconfig.json')) as { compilerOptions: Record<string, unknown>; include: string[] };
        expect(tsconfig.compilerOptions.strict).toBe(true);
        expect(tsconfig.compilerOptions.noEmit).toBe(true);
        expect(tsconfig.compilerOptions.jsx).toBe('react-jsx');
        expect(tsconfig.compilerOptions.moduleResolution).toBe('Bundler');
        expect(tsconfig.include).toContain('src');

        const nodeConfig = JSON.parse(read('tsconfig.node.json')) as { include: string[] };
        expect(nodeConfig.include).toEqual(expect.arrayContaining(['vite.config.ts', 'tests']));

        expect(read('vite.config.ts')).toContain("@vitejs/plugin-react");
        expect(read('vite.config.ts')).toContain("environment: 'jsdom'");
        expect(read('vite.config.ts')).toContain('./tests/setup.ts');
    });

    it('serves the React entry from a minimal accessible index.html with a pre-paint theme script', () => {
        const html = read('index.html');
        expect(html).toContain('<div id="root"></div>');
        expect(html).toContain('<script type="module" src="/src/main.tsx"></script>');
        expect(html).toContain('<noscript>');
        expect(html).toContain('portfolio-theme');
        expect(html).not.toMatch(/unpkg\.com|js\/script\.js|js\/vendor|schedule\/study|lucide/i);
    });

    it('keeps the source tree modular and free of legacy browser scripts or CDN dependencies', () => {
        for (const legacyPath of [
            'js', 'css', 'scripts', 'eslint.config.mjs', 'tsconfig.browser.json',
            'schedule/app.mjs', 'schedule/study', 'schedule/styles.css',
            'love/app.js', 'love/style.css', 'love/moments-data.js', 'love/moments.json',
            'love/index.html', 'schedule/index.html',
        ]) {
            expect(existsSync(join(root, legacyPath)), legacyPath).toBe(false);
        }

        for (const sourcePath of [
            'src/main.tsx', 'src/App.tsx',
            'src/features/landing/LandingPage.tsx', 'src/features/landing/SiteHeader.tsx',
            'src/features/landing/BottomNavigation.tsx',
            'src/features/resume/ResumePage.tsx', 'src/data/portfolio.ts',
            'cv/template.tex', 'cv/generate.ts', '.github/workflows/resume.yml',
            'src/features/landing/Hero.tsx', 'src/features/landing/WorkspaceStage.tsx',
            'src/features/landing/PixelScene.tsx', 'src/features/landing/LandingSections.tsx',
            'src/features/landing/StackShowcase.tsx', 'src/features/landing/MaintenanceView.tsx',
            'src/features/love/LovePage.tsx', 'src/features/love/moments.ts',
            'src/features/schedule/SchedulePage.tsx', 'src/features/schedule/data.ts', 'src/features/schedule/utils.ts',
            'src/scenes/workspace/controller.ts', 'src/scenes/workspace/mount.ts',
            'src/scenes/study/controller.ts', 'src/scenes/study/mount.ts',
            'src/scenes/scene-lifecycle.ts', 'src/scenes/voxel.ts', 'src/scenes/scene-camera.ts', 'src/scenes/material-maps.ts',
            'src/lib/theme.tsx', 'src/lib/meta.ts', 'src/lib/motion.ts',
            'src/components/RevealManager.tsx', 'src/components/ScrollProgress.tsx', 'src/components/SplitHeading.tsx',
            'src/styles/tokens.css', 'src/styles/styles.css', 'src/styles/interactions.css', 'src/styles/schedule.css', 'src/styles/love.css',
        ]) {
            expect(existsSync(join(root, sourcePath)), sourcePath).toBe(true);
        }

        const app = read('src/App.tsx');
        expect(app).toContain('path="/"');
        expect(app).toContain('path="/resume"');
        expect(read('public/sitemap.xml')).toContain('https://antonique.web.id/resume');
        expect(app).toContain('path="/love"');
        expect(app).toContain('path="/schedule"');
        expect(app).toContain('path="/gpa"');
        expect(read('public/sitemap.xml')).not.toContain('/gpa');
        expect(app).toContain('<ThemeProvider>');
        expect(app).toContain('<BrowserRouter>');

        const sourceFiles: string[] = [];
        const walk = (dir: string): void => {
            for (const entry of readdirSync(dir, { withFileTypes: true })) {
                const full = join(dir, entry.name);
                if (entry.isDirectory()) walk(full);
                else if (/\.(ts|tsx)$/.test(entry.name)) sourceFiles.push(full);
            }
        };
        walk(join(root, 'src'));
        for (const file of sourceFiles) {
            const content = readFileSync(file, 'utf8');
            expect(content, file).not.toMatch(/unpkg\.com|three\.module\.min\.js|lucide\.min\.js|schedule\/app\.mjs/);
            expect(content, file).not.toMatch(/@ts-ignore|@ts-nocheck/);
        }
    });

    it('keeps the public asset set and removes unused legacy assets', () => {
        for (const asset of [
            'public/favicon.svg', 'public/robots.txt', 'public/sitemap.xml', 'public/site.webmanifest',
            'public/googlea78a7b5bdba3fd8d.html', 'public/love/moments.json',
            'public/assets/profile.jpg', 'public/assets/moments/graduate.jpg', 'public/assets/schedule/anton-aura.webp',
        ]) {
            expect(existsSync(join(root, asset)), asset).toBe(true);
        }
        for (const removed of ['public/assets/figma boy.jpeg', 'public/assets/logos/lmstudio.svg', 'public/assets/logos/ollama.svg']) {
            expect(existsSync(join(root, removed)), removed).toBe(false);
        }
        const moments = JSON.parse(read('public/love/moments.json')) as Array<Record<string, unknown>>;
        expect(Array.isArray(moments)).toBe(true);
        expect(moments.length).toBeGreaterThan(0);
        for (const moment of moments) {
            for (const field of ['title', 'location', 'year', 'image', 'description']) {
                expect(typeof moment[field]).toBe('string');
            }
        }
        expect(existsSync(join(root, 'public/assets/logos/javascript.svg'))).toBe(true);
        expect(existsSync(join(root, 'public/assets/logos/hermes-agent.png'))).toBe(true);
    });

    it('configures Vercel SPA rewrites, security headers and noindex headers for private routes', () => {
        const config = JSON.parse(read('vercel.json')) as {
            buildCommand: string;
            outputDirectory: string;
            cleanUrls: boolean;
            rewrites: { source: string; destination: string }[];
            headers: { source: string; headers: { key: string; value: string }[] }[];
        };
        expect(config.buildCommand).toBe('bash cv/vercel-build.sh');
        expect(read('cv/vercel-build.sh')).toContain('npm run build');
        expect(config.outputDirectory).toBe('dist');
        expect(config.cleanUrls).toBe(true);
        expect(config.rewrites).toEqual(expect.arrayContaining([
            { source: '/resume', destination: '/' },
            { source: '/resume/', destination: '/' },
            { source: '/love', destination: '/' },
            { source: '/love/', destination: '/' },
            { source: '/schedule', destination: '/' },
            { source: '/schedule/', destination: '/' },
            { source: '/gpa', destination: '/' },
            { source: '/gpa/', destination: '/' },
        ]));
        for (const path of ['/gpa', '/gpa/']) {
            expect(config.headers.find(rule => rule.source === path)?.headers).toContainEqual({
                key: 'X-Robots-Tag', value: 'noindex, nofollow',
            });
        }
        const globalHeaders = config.headers.find(header => header.source === '/(.*)')?.headers ?? [];
        expect(globalHeaders).toEqual(expect.arrayContaining([
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ]));
    });

    it('produces a clean production build with public files and no legacy paths', async () => {
        const outDir = mkdtempSync(join(tmpdir(), 'portfolio-vite-build-'));
        try {
            await build({ root, logLevel: 'error', build: { outDir, emptyOutDir: true } });
            const files = readdirSync(outDir, { recursive: true })
                .map(entry => String(entry).split(sep).join('/'))
                .filter(file => {
                    const target = join(outDir, file);
                    return existsSync(target) && statSync(target).isFile();
                });

            expect(files).toContain('index.html');
            expect(readFileSync(join(outDir, 'resume.pdf')).subarray(0, 5).toString()).toBe('%PDF-');
            expect(files).toEqual(expect.arrayContaining([
                'favicon.svg', 'robots.txt', 'sitemap.xml', 'site.webmanifest', 'googlea78a7b5bdba3fd8d.html',
                'love/moments.json', 'assets/profile.jpg', 'assets/moments/graduate.jpg',
                'assets/schedule/anton-aura.webp', 'assets/logos/javascript.svg', 'assets/logos/hermes-agent.png',
            ]));
            expect(files.some(file => /^assets\/index-.*\.js$/.test(file))).toBe(true);
            expect(files.some(file => /^assets\/index-.*\.css$/.test(file))).toBe(true);
            expect(files.some(file => /^assets\/.*controller.*\.js$/.test(file) || /^assets\/.*three.*\.js$/.test(file))).toBe(true);

            for (const file of files) {
                expect(file).not.toMatch(/^(docs|tests|scripts|src|schedule|css|js)\//);
                expect(file).not.toMatch(/^(love\/index\.html|love\/app\.js|schedule\/index\.html|schedule\/study)/);
                expect(file).not.toMatch(/\.(md|map|mjs|tex|aux|log|out|ts|sh)$/);
            }

            const builtHtml = readFileSync(join(outDir, 'index.html'), 'utf8');
            expect(builtHtml).toContain('<div id="root"></div>');
            expect(builtHtml).not.toContain('/src/main.tsx');
            expect(builtHtml).toMatch(/<script type="module"[^>]*src="\/assets\/index-[^"]+\.js"/);
            expect(builtHtml).toContain('portfolio-theme');
        } finally {
            rmSync(outDir, { recursive: true, force: true });
        }
    }, 60_000);
});
