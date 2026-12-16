import { mountScene, type SceneController } from '../scene-lifecycle';

export interface WorkspaceElements {
    stage: HTMLElement;
    canvas: HTMLCanvasElement;
    tooltip: HTMLElement | null;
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
 * Lazily loads Three.js and the workspace controller only when the stage is
 * near the viewport. Any failure reveals an accessible fallback message.
 */
export function mountWorkspace({ stage, canvas, tooltip, fallback }: WorkspaceElements): () => void {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');

    const showFallback = (message: string): void => {
        canvas.hidden = true;
        if (fallback) {
            fallback.hidden = false;
            fallback.textContent = message;
        }
    };

    // Reset state so an effect remount after navigation or StrictMode works.
    canvas.hidden = false;
    if (fallback) {
        fallback.hidden = true;
        fallback.textContent = '';
    }

    if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) {
        showFallback('The 3D workspace could not be loaded.');
        return () => {};
    }

    let controller: SceneController | null = null;
    const cleanup = mountScene(stage, async signal => {
        if (!webglAvailable()) {
            showFallback('Your browser does not support WebGL, so the interactive workspace cannot be shown.');
            return;
        }
        try {
            const { createWorkspace } = await import('./controller');
            if (signal.aborted) return;
            controller = createWorkspace({ canvas, tooltip, motion, signal });
            return controller;
        } catch (error) {
            showFallback('The 3D workspace could not be loaded.');
            if (window.console) console.warn('[workspace] init failed:', error);
            return null;
        }
    });

    return () => {
        cleanup();
        controller = null;
        canvas.style.cursor = '';
        if (tooltip) tooltip.hidden = true;
    };
}
