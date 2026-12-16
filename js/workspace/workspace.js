import { colorFor } from './palette.js';
import { createCharacterAnimator } from './character-animation.js';
import { createLightingController } from './lighting.js';
import { createMaterialMaps } from './material-maps.js';
import { frameOrthographic } from './scene-camera.js';
import { allowPageScroll, mountScene } from './scene-lifecycle.js';
import { UNIT, voxelBox3 } from './voxel.js';

// Lazy-loads Three.js (vendored locally) and the scene builder only when the
// workspace is near the viewport, then owns rendering, camera, lighting, theme
// sync, interaction and cleanup for the voxel diorama.
(() => {
    const stage = document.getElementById('workspaceStage');
    const canvas = /** @type {HTMLCanvasElement | null} */ (document.getElementById('workspaceCanvas'));
    const tooltip = document.getElementById('workspaceTooltip');
    const fallback = document.getElementById('workspaceFallback');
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
        if (fallback) { fallback.hidden = false; fallback.textContent = message; }
    };

    if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) {
        showFallback('The 3D workspace could not be loaded.');
        return;
    }
    mountScene(stage, async signal => {
        if (!webglAvailable()) {
            showFallback('Your browser does not support WebGL, so the interactive workspace cannot be shown.');
            return;
        }
        try {
            const THREE = await import('three');
            const { OrbitControls } = await import('../vendor/OrbitControls.js');
            const { buildScene } = await import('./build.js');
            if (signal.aborted) return;
            return createWorkspace({ THREE, OrbitControls, buildScene, canvas, tooltip, motion, signal });
        } catch (error) {
            showFallback('The 3D workspace could not be loaded.');
            if (window.console) console.warn('[workspace] init failed:', error);
        }
    });
})();

/**
 * @param {Object} p
 * @param {typeof import('three')} p.THREE
 * @param {typeof import('../vendor/OrbitControls.js').OrbitControls} p.OrbitControls
 * @param {(ctx: import('./build.js').SceneContext) => import('./build.js').SceneRefs} p.buildScene
 * @param {HTMLCanvasElement} p.canvas
 * @param {HTMLElement | null} p.tooltip
 * @param {MediaQueryList} p.motion
 * @param {AbortSignal} p.signal
 */
function createWorkspace({ THREE, OrbitControls, buildScene, canvas, tooltip, motion, signal }) {
    /** @type {HTMLElement} */
    const frame = /** @type {HTMLElement} */ (canvas.parentElement);
    const root = document.documentElement;

    // ---- renderer ----
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const sceneGroup = new THREE.Group();
    scene.add(sceneGroup);

    // ---- materials (shared by color key) ----
    const { lambert, basic, mat, basicMat } = createMaterialMaps(colorFor);

    // ---- interaction registry ----
    /** @type {{id: string, label: string, target: string, box: import('three').Box3, center: import('three').Vector3}[]} */
    const interactives = [];
    /**
     * @param {Object} hitbox
     * @param {string} hitbox.id
     * @param {string} hitbox.label
     * @param {string} hitbox.target
     * @param {number} hitbox.x @param {number} hitbox.y @param {number} hitbox.z
     * @param {number} hitbox.w @param {number} hitbox.h @param {number} hitbox.d
     */
    const addInteractive = ({ id, label, target, x, y, z, w, h, d }) => {
        const box = voxelBox3(x, y, z, w, h, d);
        interactives.push({ id, label, target, box, center: box.getCenter(new THREE.Vector3()) });
    };

    // ---- build scene ----
    const animated = /** @type {Record<string, import('./character-animation.js').Character>} */ ({});
    /** @type {Array<{dispose?: () => void}>} */
    const disposeList = [];
    const ctx = { THREE, mat, basic: basicMat, addInteractive, animated, sceneGroup, dispose: disposeList };
    const refs = buildScene(ctx);

    // ---- lighting ----
    const ambient = new THREE.AmbientLight(0xffffff, 0.32);
    const hemi = new THREE.HemisphereLight(0xffffff, 0xb8a890, 0.55);
    const dir = new THREE.DirectionalLight(0xfff4e0, 0.55);
    dir.position.set(12, 22, -16);
    dir.target.position.set(0, 0, 0);
    scene.add(ambient, hemi, dir, dir.target);

    const highlight = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
        new THREE.LineBasicMaterial({ color: 0x0071e3, transparent: true, opacity: 0.9 }),
    );
    highlight.visible = false;
    highlight.frustumCulled = false;
    highlight.renderOrder = 20;
    scene.add(highlight);

    // ---- camera ----
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    const { homeTarget, fitFrustum } = frameOrthographic(sceneGroup, camera, { pad: 1.1, defaultRatio: 16 / 9 });
    fitFrustum(frame.clientWidth / frame.clientHeight);

    // ---- controls ----
    // Full horizontal rotation, bounded vertical tilt. Wheel and pinch zoom
    // drive the orthographic camera.zoom (OrbitControls handles both, with
    // touch-action pan-y keeping vertical page scroll on touch devices).
    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(homeTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = 1.35;
    controls.minZoom = 0.7;
    controls.maxZoom = 1.6;
    controls.zoomSpeed = 0.7;
    controls.autoRotate = !motion.matches;
    controls.autoRotateSpeed = 1;
    controls.update();
    allowPageScroll(canvas, signal);

    // Orbit while letting visitors drag to inspect from any angle. Auto-rotate
    // runs continuously (no reset/repeat control) and pauses only for
    // reduced-motion preference.
    let zoomTarget = camera.zoom;
    controls.addEventListener('change', () => { zoomTarget = camera.zoom; });
    // ---- theme / dynamic lighting ----
    // Follows the page theme (data-theme) only — never the local clock.
    const cssVar = (/** @type {string} */ name) => window.getComputedStyle(root).getPropertyValue(name).trim();
    const accentColor = () => cssVar('--accent') || '#0071e3';
    highlight.material.color.set(accentColor());

    const lighting = createLightingController({
        THREE, refs, ambient, hemi, dir, lambert, basic, colorFor, accentColor,
    });
    const setTheme = (/** @type {boolean} */ dark) => {
        lighting.setTheme(dark);
        highlight.material.color.set(accentColor());
    };
    setTheme(root.dataset.theme === 'dark');

    const themeObserver = new MutationObserver(() => setTheme(root.dataset.theme === 'dark'));
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    // ---- resize ----
    const maxDpr = () => (window.innerWidth < 720 ? 1.5 : 2);
    const resize = () => {
        const width = frame.clientWidth || canvas.clientWidth;
        const height = frame.clientHeight || canvas.clientHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr()));
        renderer.setSize(width, height, false);
        fitFrustum(width / height);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(frame);

    // ---- interaction (raycast hover + click) ----
    const raycaster = new THREE.Raycaster();
    const hitPoint = new THREE.Vector3();
    const raycast = (/** @type {number} */ clientX, /** @type {number} */ clientY) => {
        const rect = canvas.getBoundingClientRect();
        const pointer = new THREE.Vector2(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -((clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(pointer, camera);
        /** @type {{id: string, label: string, target: string, box: import('three').Box3, center: import('three').Vector3} | null} */
        let best = null;
        let bestDistance = Infinity;
        for (const item of interactives) {
            if (raycaster.ray.intersectBox(item.box, hitPoint)) {
                const distance = hitPoint.distanceToSquared(raycaster.ray.origin);
                if (distance < bestDistance) { bestDistance = distance; best = item; }
            }
        }
        return best;
    };

    /** @type {{id: string, label: string, target: string, box: import('three').Box3, center: import('three').Vector3} | null} */
    let hovered = null;
    /**
     * @param {{id: string, label: string, target: string, box: import('three').Box3, center: import('three').Vector3} | null} item
     * @param {number} clientX @param {number} clientY
     */
    const positionTooltip = (item, clientX, clientY) => {
        if (!item || !tooltip) return;
        const rect = canvas.getBoundingClientRect();
        const point = item.center.clone().project(camera);
        tooltip.style.left = `${(point.x * 0.5 + 0.5) * rect.width + rect.left}px`;
        tooltip.style.top = `${(-point.y * 0.5 + 0.5) * rect.height + rect.top}px`;
        void clientX; void clientY;
    };
    /**
     * @param {{id: string, label: string, target: string, box: import('three').Box3, center: import('three').Vector3} | null} item
     * @param {number} [clientX] @param {number} [clientY]
     */
    const setHover = (item, clientX = 0, clientY = 0) => {
        hovered = item;
        if (item) {
            canvas.style.cursor = 'pointer';
            if (tooltip) {
                tooltip.textContent = item.label;
                tooltip.hidden = false;
            }
            positionTooltip(item, clientX, clientY);
            const size = item.box.getSize(new THREE.Vector3());
            const pad = UNIT * 1.2;
            highlight.position.copy(item.center);
            highlight.scale.set(size.x + pad, size.y + pad, size.z + pad);
            highlight.visible = true;
        } else {
            canvas.style.cursor = '';
            if (tooltip) tooltip.hidden = true;
            highlight.visible = false;
        }
    };

    let pointerFrame = 0;
    /** @type {{x: number, y: number} | null} */
    let pendingPointer = null;
    canvas.addEventListener('pointermove', (event) => {
        pendingPointer = { x: event.clientX, y: event.clientY };
        if (pointerFrame) return;
        pointerFrame = requestAnimationFrame(() => {
            pointerFrame = 0;
            if (!pendingPointer) return;
            const { x, y } = pendingPointer;
            pendingPointer = null;
            const hit = raycast(x, y);
            if (hit !== hovered) setHover(hit, x, y);
            else if (hit) positionTooltip(hit, x, y);
        });
    }, { signal });
    canvas.addEventListener('pointerleave', () => { setHover(null); pendingPointer = null; }, { signal });

    /** @type {{x: number, y: number, time: number} | null} */
    let pointerDown = null;
    canvas.addEventListener('pointerdown', (event) => {
        pointerDown = { x: event.clientX, y: event.clientY, time: Date.now() };
    }, { signal });
    canvas.addEventListener('pointerup', (event) => {
        if (!pointerDown) return;
        const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
        const elapsed = Date.now() - pointerDown.time;
        pointerDown = null;
        if (moved < 6 && elapsed < 600) {
            const hit = raycast(event.clientX, event.clientY);
            if (hit) {
                const target = document.querySelector(hit.target);
                if (target) target.scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth', block: 'start' });
            }
        }
    }, { signal });


    // ---- animation state ----
    const characterAnimator = animated.character ? createCharacterAnimator(animated.character) : null;
    let elapsed = 0;
    let codeIndex = 0;
    let lastCodeSwitch = 0;
    let lastMinute = -1;
    const steamBase = refs.steam.map((/** @type {{position: import('three').Vector3}} */ puff) => puff.position.y);

    const update = (/** @type {number} */ dt) => {
        elapsed += dt;

        // smooth day/night lighting + material theme transition (preallocated colors)
        lighting.update(dt);

        // smooth wheel/pinch zoom interpolation toward the controls' target
        camera.zoom += (zoomTarget - camera.zoom) * (1 - Math.exp(-dt * 10));
        if (Math.abs(zoomTarget - camera.zoom) > 0.0005) camera.updateProjectionMatrix();

        if (!motion.matches) {
            // delta-time idle: breathing, typing, head glances, posture drift
            characterAnimator?.update(dt);
            // blinking terminal cursor
            refs.cursor.visible = Math.floor(elapsed * 1.6) % 2 === 0;
            // router LEDs chase
            refs.routerLeds.forEach((led, i) => { led.visible = (Math.floor(elapsed * 1.4) + i) % 3 !== 0; });
            // coffee steam
            refs.steam.forEach((puff, i) => {
                const phase = (elapsed * 0.4 + i / refs.steam.length) % 1;
                puff.position.y = steamBase[i] + phase * 1.4 * UNIT;
                puff.material.opacity = Math.sin(phase * Math.PI) * 0.32;
            });
            // slowly cycle the source code on the main monitor
            if (elapsed - lastCodeSwitch > 9) {
                lastCodeSwitch = elapsed;
                codeIndex = (codeIndex + 1) % refs.codeScreens[0].textures.length;
                refs.codeScreens[0].material.map = refs.codeScreens[0].textures[codeIndex];
            }
        }

        // functional wall clock (skips continuous motion under reduced-motion)
        const now = new Date();
        const minute = now.getMinutes();
        if (minute !== lastMinute) {
            lastMinute = minute;
            const hour = (now.getHours() % 12) + now.getMinutes() / 60;
            refs.clock.minuteHand.rotation.z = -(minute / 60) * Math.PI * 2;
            refs.clock.hourHand.rotation.z = -(hour / 12) * Math.PI * 2;
        }
    };

    // ---- render loop ----
    const render = (/** @type {number} */ dt) => {
        update(dt);
        controls.autoRotate = !motion.matches;
        controls.update(dt);
        renderer.render(scene, camera);
    };

    // ---- cleanup ----
    const dispose = () => {
        cancelAnimationFrame(pointerFrame);
        resizeObserver.disconnect();
        themeObserver.disconnect();
        controls.dispose();
        disposeList.forEach((resource) => resource?.dispose?.());
        for (const { material } of lambert.values()) material.dispose();
        for (const { material } of basic.values()) material.dispose();
        highlight.geometry.dispose();
        highlight.material.dispose();
        renderer.dispose();
    };
    return { render, resize, dispose, setLoop: (/** @type {((time: number) => void) | null} */ callback) => renderer.setAnimationLoop(callback) };
}
