import * as THREE from 'three';

function makeCanvas(width, height, draw, { crisp = false } = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = !crisp;
    draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    if (crisp) {
        texture.minFilter = THREE.NearestFilter;
        texture.magFilter = THREE.NearestFilter;
        texture.generateMipmaps = false;
    } else {
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
    }
    texture.needsUpdate = true;
    return texture;
}

// Warm wooden plank floor for the study platform.
export function makeWoodTexture() {
    return makeCanvas(64, 64, (ctx, w, h) => {
        const base = [0xc79a68, 0xc2905c, 0xbd8a56, 0xcba06d];
        const rows = 4;
        const rowH = h / rows;
        for (let r = 0; r < rows; r += 1) {
            ctx.fillStyle = `#${base[r % base.length].toString(16).padStart(6, '0')}`;
            ctx.fillRect(0, r * rowH, w, rowH);
            ctx.fillStyle = 'rgba(90, 58, 34, 0.35)';
            ctx.fillRect(0, r * rowH, w, 1);
            ctx.fillRect(0, r * rowH + rowH - 1, w, 1);
            const offset = r % 2 === 0 ? 20 : 40;
            ctx.fillStyle = 'rgba(90, 58, 34, 0.4)';
            ctx.fillRect(offset, r * rowH + 1, 1, rowH - 2);
        }
    }, { crisp: true });
}

// A warm word-processor page for Anton's laptop (blank paper, blinking cursor
// is drawn as an animated voxel in the scene).
export function makePaperTexture() {
    return makeCanvas(384, 240, (ctx, w, h) => {
        ctx.fillStyle = '#fdf8ef';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#e9e0d3';
        ctx.fillRect(0, 0, w, 26);
        ctx.fillStyle = '#806b59';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('catatan belajar', 14, 18);
        const line = (y, len, color) => {
            ctx.fillStyle = color;
            ctx.fillRect(26, y, len, 8);
        };
        line(52, 120, '#cbb79b');
        line(74, 300, '#d9cfc0');
        line(94, 260, '#d9cfc0');
        line(114, 290, '#d9cfc0');
        line(134, 180, '#cbb79b');
        line(164, 280, '#d9cfc0');
        line(184, 240, '#d9cfc0');
        // a small hand-drawn diagram
        ctx.strokeStyle = '#a7b49a';
        ctx.lineWidth = 3;
        ctx.strokeRect(250, 132, 74, 44);
        ctx.beginPath();
        ctx.moveTo(260, 168);
        ctx.lineTo(278, 148);
        ctx.lineTo(294, 160);
        ctx.lineTo(314, 142);
        ctx.stroke();
    });
}

// A browser window showing simple flashcards for Aura's laptop.
export function makeCardsTexture() {
    return makeCanvas(384, 240, (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#eef1ee';
        ctx.fillRect(0, 0, w, 28);
        ctx.fillStyle = '#d9aaa6';
        ctx.beginPath(); ctx.arc(14, 14, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#a7b49a';
        ctx.beginPath(); ctx.arc(30, 14, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.arc(46, 14, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f3ecdf';
        ctx.fillRect(70, 6, 180, 16);
        ctx.fillStyle = '#806b59';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('flashcard — belajar', 78, 18);
        // three flashcard tiles
        const tiles = [
            { x: 22, c: '#d9aaa6' },
            { x: 150, c: '#a7b49a' },
            { x: 278, c: '#d9c39a' },
        ];
        for (const tile of tiles) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(tile.x, 56, 88, 120);
            ctx.strokeStyle = '#e2d9cb';
            ctx.lineWidth = 2;
            ctx.strokeRect(tile.x, 56, 88, 120);
            ctx.fillStyle = tile.c;
            ctx.fillRect(tile.x + 14, 72, 60, 40);
            ctx.fillStyle = '#d9cfc0';
            ctx.fillRect(tile.x + 14, 128, 62, 8);
            ctx.fillRect(tile.x + 14, 144, 48, 8);
        }
        ctx.fillStyle = '#d9aaa6';
        ctx.fillRect(160, 200, 64, 22);
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('lanjut', 182, 215);
    });
}

// A soft floral notebook cover drawn in the same crisp pixel style as the room.
export function makeNotebookTexture() {
    return makeCanvas(96, 128, (ctx, w, h) => {
        ctx.fillStyle = '#93aabe';
        ctx.fillRect(0, 0, w, h);
        const flower = (x, y) => {
            ctx.fillStyle = '#e5c3bf';
            ctx.fillRect(x - 3, y - 6, 5, 5);
            ctx.fillRect(x - 6, y + 1, 5, 5);
            ctx.fillRect(x + 1, y + 1, 5, 5);
            ctx.fillStyle = '#f0d9a0';
            ctx.fillRect(x - 1, y, 3, 3);
        };
        flower(22, 30); flower(58, 18); flower(78, 44); flower(36, 62);
        flower(70, 82); flower(20, 92); flower(48, 108); flower(74, 118);
        ctx.fillStyle = '#eef1ee';
        ctx.fillRect(18, 54, 60, 16);
        ctx.fillRect(18, 76, 44, 10);
    }, { crisp: true });
}

// Wall lettering for the study room: "Anton <heart> Viona".
export function makeLoveTexture() {
    return makeCanvas(512, 128, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const cy = h / 2;
        ctx.font = '600 46px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f5f5f7';
        const left = 'Anton';
        const right = 'Viona';
        const leftW = ctx.measureText(left).width;
        const rightW = ctx.measureText(right).width;
        const gap = 64;
        const total = leftW + gap + rightW;
        const startX = (w - total) / 2;
        ctx.textAlign = 'left';
        ctx.fillText(left, startX, cy);
        ctx.fillText(right, startX + leftW + gap, cy);
        // heart between the two names
        const hx = startX + leftW + gap / 2;
        const s = 17;
        ctx.fillStyle = '#d9aaa6';
        ctx.beginPath();
        ctx.moveTo(hx, cy + s * 0.9);
        ctx.bezierCurveTo(hx - s * 1.5, cy + s * 0.05, hx - s * 0.85, cy - s * 1.0, hx, cy - s * 0.25);
        ctx.bezierCurveTo(hx + s * 0.85, cy - s * 1.0, hx + s * 1.5, cy + s * 0.05, hx, cy + s * 0.9);
        ctx.fill();
    });
}

// Soft radial gradient used for cheap contact shadows under furniture.
export function makeShadowTexture() {
    return makeCanvas(128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.34)');
        g.addColorStop(0.6, 'rgba(0, 0, 0, 0.16)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    });
}
