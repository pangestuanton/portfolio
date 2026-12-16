import { createServer } from 'node:http';
import { stat, readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { publicFiles } from './public-files.mjs';

// Dependency-free local dev server. Serves the repository directly, but only
// paths in the public allowlist, so source-only files (docs, tests, scripts,
// schedule archive) stay unreachable — the same boundary as the production
// build. Editing a file and refreshing the browser shows changes immediately.
const root = resolve(import.meta.dirname, '..');
const allowed = new Set(publicFiles);
let port = Number(process.env.PORT) || 4173;
const host = process.env.HOST || '127.0.0.1';

/** @type {Record<string, string>} */
const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
};

/**
 * Maps a request path to a public file: `/` → `index.html`, `/love` and
 * `/love/` → `love/index.html`, `/love/app.js` → itself. Returns null when the
 * path is outside the allowlist or does not exist.
 * @param {string} urlPath
 * @returns {Promise<string | null>}
 */
async function resolvePublic(urlPath) {
    let decoded;
    try { decoded = decodeURIComponent(urlPath); } catch { return null; }
    if (decoded.includes('\0') || decoded.includes('\\')) return null;
    const trimmed = decoded.replace(/^\/+/, '').replace(/\/+$/, '');
    const candidates = trimmed ? [trimmed, `${trimmed}/index.html`] : ['index.html'];
    for (const candidate of candidates) {
        if (candidate.split('/').includes('..') || !allowed.has(candidate)) continue;
        try {
            if ((await stat(resolve(root, candidate))).isFile()) return candidate;
        } catch { /* Try the next candidate. */ }
    }
    return null;
}

const server = createServer(async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { Allow: 'GET, HEAD' });
        response.end('Method Not Allowed');
        return;
    }
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
    const file = await resolvePublic(url.pathname);
    if (!file) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Not Found');
        return;
    }
    const body = await readFile(resolve(root, file));
    response.writeHead(200, {
        'Content-Type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
        'Content-Length': body.byteLength,
        'Cache-Control': 'no-store',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
});

server.on('error', error => {
    if (!('code' in error) || error.code !== 'EADDRINUSE' || process.env.PORT || port >= 4183) {
        throw error;
    }
    console.warn(`Port ${port} is busy, trying ${port + 1}...`);
    port += 1;
    server.listen(port, host);
});

server.on('listening', () => {
    console.log(`Serving public site at http://${host}:${port} (allowlist: ${allowed.size} files)`);
});
server.listen(port, host);
