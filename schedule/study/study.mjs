// Lazy loader for the study-date voxel scene. It mirrors the portfolio
// workspace pattern: wait until the stage is near the viewport, confirm WebGL
// is available, then dynamic-import the shared Three.js (vendored locally) and
// the scene builder. Any failure leaves the photo fallback visible.
(() => {
    const stage = document.getElementById('studyStage');
    const canvas = document.getElementById('studyCanvas');
    const fallback = document.getElementById('studyFallback');
    if (!stage || !canvas) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const webglAvailable = () => {
        try {
            const test = document.createElement('canvas');
            return !!(test.getContext('webgl2') || test.getContext('webgl') || test.getContext('experimental-webgl'));
        } catch {
            return false;
        }
    };

    const showFallback = (message) => {
        canvas.hidden = true;
        if (fallback) {
            fallback.hidden = false;
            fallback.textContent = message;
        }
    };

    let started = false;
    let dispose = null;

    const init = async () => {
        if (started) return;
        started = true;
        if (!webglAvailable()) {
            showFallback('Browser ini tidak mendukung WebGL, jadi ilustrasi belajar bersama tidak dapat ditampilkan.');
            return;
        }
        try {
            const THREE = await import('three');
            const { OrbitControls } = await import('/js/vendor/OrbitControls.js');
            const { initStudyScene } = await import('./controller.mjs');
            dispose = initStudyScene({
                canvas,
                frame: canvas.parentElement,
                stage,
                motion,
                THREE,
                OrbitControls,
            });
        } catch (error) {
            showFallback('Ilustrasi 3D tidak dapat dimuat.');
            if (window.console) console.warn('[study] init failed:', error);
        }
    };

    if ('IntersectionObserver' in window) {
        const loader = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                loader.disconnect();
                init();
            }
        }, { rootMargin: '320px 0px' });
        loader.observe(stage);
    } else {
        init();
    }

    window.addEventListener('pagehide', () => { if (dispose) dispose(); }, { once: true });
})();
