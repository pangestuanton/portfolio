import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { publicFiles } from './public-files.mjs';

if (process.argv.includes('--force')) await rm('dist', { recursive: true, force: true });

await mkdir('dist', { recursive: true });
if ((await readdir('dist')).length) throw new Error('Use a fresh output directory to avoid publishing stale files.');
for (const file of publicFiles) {
    const target = join('dist', file);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join(import.meta.dirname, '..', file), target);
}
