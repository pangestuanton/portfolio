import { makeCanvas } from '../canvas-texture';

const MONO = '11px "IBM Plex Mono", Menlo, Consolas, monospace';

// Warm wooden plank floor for the diorama platform.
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
            const seam = r * rowH + rowH - 1;
            ctx.fillRect(0, seam, w, 1);
            // staggered plank joints
            const offset = r % 2 === 0 ? 20 : 40;
            ctx.fillStyle = 'rgba(90, 58, 34, 0.4)';
            ctx.fillRect(offset, r * rowH + 1, 1, rowH - 2);
        }
    }, { crisp: true });
}

interface CodeLine {
    text: string;
    color: string;
}

interface CodeSnippet {
    title: string;
    lines: CodeLine[];
}

const CODE_SNIPPETS: CodeSnippet[] = [
    {
        title: 'index.js',
        lines: [
            { text: "import { createServer } from 'node:http';", color: '#8be9fd' },
            { text: '', color: '' },
            { text: 'const server = createServer((req, res) => {', color: '#f8f8f2' },
            { text: '  res.setHeader("content-type", "application/json");', color: '#f8f8f2' },
            { text: '  res.end(JSON.stringify({ ok: true, uptime }));', color: '#f8f8f2' },
            { text: '});', color: '#f8f8f2' },
            { text: '', color: '' },
            { text: 'server.listen(3000, () => {', color: '#f8f8f2' },
            { text: '  console.log("listening on :3000");', color: '#50fa7b' },
            { text: '});', color: '#f8f8f2' },
        ],
    },
    {
        title: 'train.py',
        lines: [
            { text: 'import torch', color: '#8be9fd' },
            { text: 'from model import Net', color: '#8be9fd' },
            { text: '', color: '' },
            { text: 'def train(epochs=10):', color: '#f8f8f2' },
            { text: '    for epoch in range(epochs):', color: '#f8f8f2' },
            { text: '        loss = step(optimizer, batch)', color: '#f8f8f2' },
            { text: '        log(epoch, loss)', color: '#50fa7b' },
            { text: '    return model', color: '#f8f8f2' },
            { text: '', color: '' },
            { text: 'model = train(epochs=10)', color: '#f8f8f2' },
        ],
    },
    {
        title: 'routes/web.php',
        lines: [
            { text: "Route::get('/', [HomeController::class, 'index']);", color: '#f8f8f2' },
            { text: 'Route::post("/tasks", [TaskController::class, "store"]);', color: '#f8f8f2' },
            { text: '', color: '' },
            { text: 'Route::middleware("auth")->group(function () {', color: '#f8f8f2' },
            { text: '    Route::resource("tasks", TaskController::class);', color: '#f8f8f2' },
            { text: '});', color: '#f8f8f2' },
            { text: '', color: '' },
            { text: '// schedule:sync runs every minute', color: '#6272a4' },
        ],
    },
];

// A crisp, syntax-tinted code editor shown on the main monitor.
export function makeCodeTexture(index = 0) {
    const snippet = CODE_SNIPPETS[index % CODE_SNIPPETS.length];
    return makeCanvas(384, 240, (ctx, w, h) => {
        ctx.fillStyle = '#282a36';
        ctx.fillRect(0, 0, w, h);
        // title bar
        ctx.fillStyle = '#21222c';
        ctx.fillRect(0, 0, w, 22);
        ctx.fillStyle = '#ff5f57'; ctx.beginPath(); ctx.arc(11, 11, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#febc2e'; ctx.beginPath(); ctx.arc(25, 11, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#28c840'; ctx.beginPath(); ctx.arc(39, 11, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6272a4';
        ctx.font = '11px "IBM Plex Mono", Menlo, Consolas, monospace';
        ctx.fillText(snippet.title, 54, 15);
        // gutter + code
        ctx.font = MONO;
        const lineH = 16;
        let y = 40;
        snippet.lines.forEach((line, i) => {
            if (!line.text) { y += lineH; return; }
            ctx.fillStyle = '#44475a';
            ctx.fillText(String(i + 1).padStart(2, ' '), 10, y);
            ctx.fillStyle = line.color;
            ctx.fillText(line.text, 42, y);
            y += lineH;
        });
    });
}

// A Linux terminal with a prompt; the blinking cursor is a separate animated voxel.
export function makeTerminalTexture() {
    return makeCanvas(384, 240, (ctx, w, h) => {
        ctx.fillStyle = '#0d0d0f';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1c1c21';
        ctx.fillRect(0, 0, w, 20);
        ctx.fillStyle = '#6c6c74';
        ctx.font = MONO;
        ctx.fillText('terminal — bash', 12, 14);
        ctx.fillStyle = '#50fa7b';
        ctx.fillText('anton@nordbyte:~$', 12, 46);
        ctx.fillStyle = '#d4d4d8';
        ctx.fillText('uname -a', 176, 46);
        ctx.fillStyle = '#9e9ea7';
        ctx.fillText('Linux nordbyte 6.8.0 #1 SMP', 12, 66);
        ctx.fillText('x86_64 GNU/Linux', 12, 82);
        ctx.fillStyle = '#50fa7b';
        ctx.fillText('anton@nordbyte:~$', 12, 106);
        ctx.fillStyle = '#d4d4d8';
        ctx.fillText('git status --short', 176, 106);
        ctx.fillStyle = '#9e9ea7';
        ctx.fillText(' M js/workspace/build.js', 12, 126);
        ctx.fillStyle = '#50fa7b';
        ctx.fillText('anton@nordbyte:~$', 12, 150);
    });
}

// A stylized KDE Plasma-inspired desktop with a panel and an open window.
export function makeDesktopTexture() {
    return makeCanvas(384, 240, (ctx, w, h) => {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#2b4a7a');
        bg.addColorStop(1, '#7a9ec9');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // window with title bar
        ctx.fillStyle = 'rgba(255,255,255,0.94)';
        ctx.fillRect(52, 42, 280, 150);
        ctx.fillStyle = '#e9eef5';
        ctx.fillRect(52, 42, 280, 24);
        ctx.fillStyle = '#1b2b42';
        ctx.font = '10px "IBM Plex Mono", Menlo, Consolas, monospace';
        ctx.fillText('Dolphin — home/anton', 60, 58);
        ctx.fillStyle = '#c0c8d2';
        ctx.fillRect(60, 78, 90, 8);
        ctx.fillRect(60, 94, 130, 8);
        ctx.fillRect(60, 110, 110, 8);
        ctx.fillStyle = '#3daee9';
        ctx.fillRect(60, 128, 70, 20);
        // bottom panel
        ctx.fillStyle = 'rgba(24, 28, 34, 0.92)';
        ctx.fillRect(0, h - 26, w, 26);
        ctx.fillStyle = '#3daee9';
        ctx.beginPath(); ctx.arc(20, h - 13, 8, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 5; i += 1) {
            ctx.fillStyle = '#5a6472';
            ctx.fillRect(40 + i * 20, h - 21, 12, 12);
        }
        ctx.fillStyle = '#e6e6ea';
        ctx.font = '10px "IBM Plex Mono", Menlo, Consolas, monospace';
        ctx.fillText('09:41', w - 46, h - 9);
    });
}

// Technical whiteboard diagram (flow + graph sketch) as crisp vector marks.
export function makeWhiteboardTexture() {
    return makeCanvas(160, 96, (ctx, w, h) => {
        ctx.fillStyle = '#fcfbf7';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#33333a';
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 22, 44, 24);
        ctx.fillStyle = '#2f6fb0';
        ctx.font = '9px "IBM Plex Mono", Menlo, Consolas, monospace';
        ctx.fillText('API', 26, 37);
        ctx.strokeStyle = '#2f6fb0';
        ctx.beginPath(); ctx.moveTo(54, 34); ctx.lineTo(84, 34); ctx.stroke();
        ctx.strokeStyle = '#33333a';
        ctx.strokeRect(84, 22, 52, 24);
        ctx.fillStyle = '#d2574f';
        ctx.fillText('DB', 104, 37);
        ctx.strokeStyle = '#4a9450';
        ctx.beginPath(); ctx.moveTo(20, 46); ctx.lineTo(34, 62); ctx.lineTo(52, 50); ctx.lineTo(70, 74); ctx.lineTo(96, 58); ctx.stroke();
        ctx.strokeStyle = '#33333a';
        ctx.beginPath(); ctx.arc(132, 66, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#2f6fb0';
        ctx.fillRect(128, 62, 8, 8);
    }, { crisp: true });
}

// Nameplate text rendered on the back wall of the room.
export function makeNameTexture() {
    // Each row encodes five pixels. The g extends below the baseline.
    const glyphs: Record<string, number[]> = {
        P: [30, 17, 17, 30, 16, 16, 16],
        a: [0, 0, 14, 1, 15, 17, 15],
        n: [0, 0, 30, 17, 17, 17, 17],
        g: [0, 0, 15, 17, 17, 17, 15, 1, 14],
        e: [0, 0, 14, 17, 31, 16, 14],
        s: [0, 0, 15, 16, 14, 1, 30],
        t: [0, 8, 30, 8, 8, 9, 6],
        u: [0, 0, 17, 17, 17, 17, 15],
        A: [14, 17, 17, 31, 17, 17, 17],
        o: [0, 0, 14, 17, 17, 17, 14],
        ' ': [],
    };
    const name = 'Pangestu Anton';
    return makeCanvas(96, 16, (ctx, w, h) => {
        ctx.fillStyle = '#f5f5f7';
        const left = Math.round((w - (name.length * 6 - 1)) / 2);
        const top = Math.floor((h - 9) / 2);
        for (let i = 0; i < name.length; i += 1) {
            const rows = glyphs[name[i]];
            for (let y = 0; y < rows.length; y += 1) {
                for (let x = 0; x < 5; x += 1) {
                    if (rows[y] & (16 >> x)) ctx.fillRect(left + i * 6 + x, top + y, 1, 1);
                }
            }
        }
    }, { crisp: true });
}

// Soft radial gradient used for cheap contact shadows under furniture.
export function makeShadowTexture() {
    return makeCanvas(128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.38)');
        g.addColorStop(0.6, 'rgba(0, 0, 0, 0.18)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    });
}
