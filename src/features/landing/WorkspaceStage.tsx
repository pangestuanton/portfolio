import { useEffect, useRef } from 'react';
import { mountWorkspace } from '../../scenes/workspace/mount';

/** Lazy-mounted interactive voxel workspace diorama inside the hero. */
export function WorkspaceStage() {
    const stageRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const fallbackRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const stage = stageRef.current;
        const canvas = canvasRef.current;
        if (!stage || !canvas) return;
        const hint = new AbortController();
        const dismiss = () => {
            stage.classList.add('is-explored');
            hint.abort();
        };
        const options = { signal: hint.signal, passive: true };
        canvas.addEventListener('pointerdown', dismiss, options);
        canvas.addEventListener('pointermove', dismiss, options);
        canvas.addEventListener('wheel', event => {
            if (event.altKey || event.ctrlKey) dismiss();
        }, options);

        const unmount = mountWorkspace({
            stage,
            canvas,
            tooltip: tooltipRef.current,
            fallback: fallbackRef.current,
        });
        return () => {
            hint.abort();
            unmount();
        };
    }, []);

    return (
        <div className="workspace-stage reveal" id="workspaceStage" ref={stageRef}>
            <div className="workspace-heading">
                <p className="section-label">My workspace</p>
                <p className="workspace-note">A miniature corner of where I work.</p>
            </div>
            <div className="workspace-frame">
                <noscript><div className="workspace-fallback">The interactive workspace needs JavaScript. Explore the sections below instead.</div></noscript>
                <canvas
                    ref={canvasRef}
                    className="workspace-canvas"
                    id="workspaceCanvas"
                    role="img"
                    aria-label="A 3D voxel diorama of a cozy personal workspace: a wooden desk with a laptop and two monitors, a seated developer, a bookshelf, bed, plants, and a window."
                />
                <span className="workspace-hint">Drag to rotate<span> · Alt + scroll to zoom</span></span>
                <div className="workspace-fallback" id="workspaceFallback" ref={fallbackRef} hidden />
                <div className="workspace-tooltip" id="workspaceTooltip" ref={tooltipRef} role="tooltip" hidden />
            </div>
        </div>
    );
}
