import { mountScene } from '../../js/workspace/scene-lifecycle.js';

// Lazy loader for the study-date voxel scene. It mirrors the portfolio
// workspace pattern: wait until the stage is near the viewport, confirm WebGL
// is available, then dynamic-import the shared Three.js (vendored locally) and
// the scene builder. Any failure leaves the photo fallback visible.
(() => {
    const stage = /** @type {HTMLElement | null} */ (document.getElementById('studyStage'));
    const canvas = /** @type {HTMLCanvasElement | null} */ (document.getElementById('studyCanvas'));
    const fallback = document.getElementById('studyFallback');
    if (!stage || !canvas) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const webglAvailable = () => {
        try {
            const test = document.createElement('canvas');
            return Boolean(test.getContext('webgl2'));
        } catch {
            return false;
        }
    };

    const showFallback = (/** @type {string} */ message) => {
        canvas.hidden = true;
        if (fallback) {
            fallback.hidden = false;
            fallback.textContent = message;
        }
    };

    if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) {
        showFallback('Ilustrasi 3D tidak dapat dimuat.');
        return;
    }
    mountScene(stage, async signal => {
        if (!webglAvailable()) {
            showFallback('Browser ini tidak mendukung WebGL, jadi ilustrasi belajar bersama tidak dapat ditampilkan.');
            return;
        }
        try {
            const THREE = await import('three');
            const { OrbitControls } = await import('../../js/vendor/OrbitControls.js');
            const { initStudyScene } = await import('./controller.mjs');
            if (signal.aborted) return;
            const frame = /** @type {HTMLElement} */ (canvas.parentElement);
            return initStudyScene({
                canvas,
                frame,
                signal,
                motion,
                THREE,
                OrbitControls,
            });
        } catch (error) {
            showFallback('Ilustrasi 3D tidak dapat dimuat.');
            if (window.console) console.warn('[study] init failed:', error);
        }
    });
})();
