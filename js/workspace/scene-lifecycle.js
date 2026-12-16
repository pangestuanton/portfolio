/**
 * Keep a cached page's renderer and camera, but stop scheduling frames while
 * the page is suspended. Only a final exit releases the scene and listeners.
 * @param {HTMLElement} stage
 * @param {(signal: AbortSignal) => Promise<{
 *   render: (dt: number) => void, resize: () => void, dispose: () => void,
 *   setLoop: (callback: ((time: number) => void) | null) => void
 * } | undefined>} initialize
 */
export function mountScene(stage, initialize) {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    /** @type {Awaited<ReturnType<typeof initialize>>} */
    let scene;
    let suspended = false;
    let running = false;
    let inView = true;
    let lastTime = 0;

    /** @param {number} time */
    function frame(time) {
        if (!running || !scene) return;
        const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
        lastTime = time;
        scene.render(dt);
    }

    function sync() {
        const active = !suspended && !document.hidden && inView;
        if (!scene || active === running) return;
        running = active;
        lastTime = 0;
        scene.setLoop(active ? frame : null);
    }

    const visibility = new IntersectionObserver(entries => {
        inView = entries[entries.length - 1].isIntersecting;
        sync();
    }, { rootMargin: '120px 0px' });
    const loader = new IntersectionObserver(async entries => {
        if (signal.aborted || !entries.some(entry => entry.isIntersecting)) return;
        loader.disconnect();
        scene = await initialize(signal);
        if (!scene || signal.aborted) return;
        visibility.observe(stage);
        sync();
    }, { rootMargin: '320px 0px' });
    loader.observe(stage);

    document.addEventListener('visibilitychange', sync, { signal });
    window.addEventListener('pageshow', event => {
        if (!event.persisted) return;
        suspended = false;
        scene?.resize();
        sync();
    }, { signal });
    window.addEventListener('pagehide', event => {
        suspended = true;
        sync();
        if (event.persisted) return;
        lifetime.abort();
        loader.disconnect();
        visibility.disconnect();
        scene?.dispose();
        scene = undefined;
    }, { signal });
}

/**
 * OrbitControls cancels every wheel event on its target. Keep ordinary
 * scrolling native while allowing explicit Alt+wheel and trackpad pinch.
 * @param {HTMLCanvasElement} canvas
 * @param {AbortSignal} signal
 */
export function allowPageScroll(canvas, signal) {
    canvas.addEventListener('wheel', event => {
        if (!event.altKey && !event.ctrlKey) event.stopImmediatePropagation();
    }, { capture: true, passive: true, signal });
    canvas.style.touchAction = 'pan-y';
}
