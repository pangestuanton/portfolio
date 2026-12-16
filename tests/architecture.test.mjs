import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

test('the shared scene modules are part of the public allowlist', () => {
    const allowlist = readFileSync(new URL('../scripts/public-files.mjs', import.meta.url), 'utf8');
    assert.match(allowlist, /js\/workspace\/scene-camera\.js/);
    assert.match(allowlist, /js\/workspace\/material-maps\.js/);
    assert.match(allowlist, /js\/workspace\/canvas-texture\.js/);
});

test('TypeScript strict mode and split server/browser scopes are configured', () => {
    const tsconfig = JSON.parse(readFileSync(new URL('../tsconfig.json', import.meta.url), 'utf8'));
    assert.equal(tsconfig.compilerOptions.strict, true);
    assert.equal(tsconfig.compilerOptions.noEmit, true);
    assert.ok(tsconfig.compilerOptions.checkJs);
    const browser = JSON.parse(readFileSync(new URL('../tsconfig.browser.json', import.meta.url), 'utf8'));
    assert.deepEqual(browser.compilerOptions.lib, ['ES2022', 'DOM', 'DOM.Iterable']);
    assert.deepEqual(browser.compilerOptions.types, []);
});

test('production output contains only public site files and refuses stale output', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'portfolio-output-'));
    const build = () => execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-public.mjs', import.meta.url))],
        { cwd, stdio: 'pipe' });
    try {
        build();
        const files = readdirSync(join(cwd, 'dist'), { recursive: true, withFileTypes: true })
            .filter(file => file.isFile()).map(file =>
                relative(join(cwd, 'dist'), join(file.parentPath, file.name)).split(sep).join('/'));
        assert.ok(files.includes('index.html') && files.includes('js/workspace/scene-lifecycle.js'));
        assert.ok(files.includes('love/index.html') && files.includes('schedule/index.html'));
        for (const file of files) {
            assert.doesNotMatch(file, /^(docs|tests|scripts|\.)|middleware|\.md$/);
        }
        assert.throws(build, /stale files/);
    } finally {
        rmSync(cwd, { recursive: true, force: true });
    }
});
