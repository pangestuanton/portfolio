import { mountScene } from '../scene-lifecycle';

export interface StudyElements {
    stage: HTMLElement;
    canvas: HTMLCanvasElement;
    fallback: HTMLElement | null;
}

function webglAvailable(): boolean {
    try {
        const test = document.createElement('canvas');
        return Boolean(test.getContext('webgl2'));
    } catch {
        return false;
    }
}

/**
 * Lazily loads the study diorama near the viewport. Mirrors the workspace
 * pattern and falls back to an accessible Indonesian message on failure.
 */
export function mountStudy({ stage, canvas, fallback }: StudyElements): () => void {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');

    const showFallback = (message: string): void => {
        canvas.hidden = true;
        if (fallback) {
            fallback.hidden = false;
            fallback.textContent = message;
        }
    };

    canvas.hidden = false;
    if (fallback) {
        fallback.hidden = true;
        fallback.textContent = '';
    }

    const frame = canvas.parentElement;
    if (!frame) {
        showFallback('Ilustrasi 3D tidak dapat dimuat.');
        return () => {};
    }

    if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) {
        showFallback('Ilustrasi 3D tidak dapat dimuat.');
        return () => {};
    }

    return mountScene(stage, async signal => {
        if (!webglAvailable()) {
            showFallback('Browser ini tidak mendukung WebGL, jadi ilustrasi belajar bersama tidak dapat ditampilkan.');
            return;
        }
        try {
            const { initStudyScene } = await import('./controller');
            if (signal.aborted) return;
            return initStudyScene({ canvas, frame, signal, motion });
        } catch (error) {
            showFallback('Ilustrasi 3D tidak dapat dimuat.');
            if (window.console) console.warn('[study] init failed:', error);
            return null;
        }
    });
}
