export interface SceneController {
    render: (dt: number) => void;
    resize: () => void;
    dispose: () => void;
    setLoop: (callback: ((time: number) => void) | null) => void;
}

/**
 * Keeps a cached page's renderer and camera, but stops scheduling frames while
 * the page is suspended. Only a final exit releases the scene and listeners.
 * Returns a cleanup function for React unmounts in addition to pagehide.
 */
export function mountScene(
    stage: HTMLElement,
    initialize: (signal: AbortSignal) => Promise<SceneController | null | undefined>,
): () => void {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    let scene: SceneController | null | undefined;
    let suspended = false;
    let running = false;
    let inView = true;
    let lastTime = 0;
    let disposed = false;

    function frame(time: number): void {
        if (!running || !scene) return;
        const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
        lastTime = time;
        scene.render(dt);
    }

    function sync(): void {
        const active = !suspended && !document.hidden && inView;
        if (!scene || active === running) return;
        running = active;
        lastTime = 0;
        scene.setLoop(active ? frame : null);
    }

    const visibility = new IntersectionObserver(entries => {
        inView = entries[entries.length - 1]?.isIntersecting ?? false;
        sync();
    }, { rootMargin: '120px 0px' });

    const loader = new IntersectionObserver(async entries => {
        if (signal.aborted || !entries.some(entry => entry.isIntersecting)) return;
        loader.disconnect();
        let created: SceneController | null | undefined;
        try {
            created = await initialize(signal);
        } catch (error) {
            if (window.console) console.warn('[scene] init failed:', error);
            return;
        }
        if (!created) return;
        if (signal.aborted) {
            created.dispose();
            return;
        }
        scene = created;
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
        cleanup();
    }, { signal });

    function cleanup(): void {
        if (disposed) return;
        disposed = true;
        lifetime.abort();
        loader.disconnect();
        visibility.disconnect();
        scene?.dispose();
        scene = null;
    }

    return cleanup;
}

/**
 * Disable OrbitControls zoom for ordinary wheel events without swallowing
 * the event. Restore zoom before the next touch, drag or modified wheel.
 */
export function allowPageScroll(canvas: HTMLCanvasElement, controls: { enableZoom: boolean }, signal: AbortSignal): void {
    canvas.addEventListener('wheel', event => {
        controls.enableZoom = event.altKey || event.ctrlKey;
    }, { capture: true, passive: true, signal });
    canvas.addEventListener('wheel', () => {
        controls.enableZoom = true;
    }, { passive: true, signal });
    canvas.style.touchAction = 'pan-y';
}
