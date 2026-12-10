import { colorFor } from './palette.js';
import { createCharacterAnimator } from './character-animation.js';
import { createLightingController } from './lighting.js';

const UNIT = 0.05;

// Lazy-loads Three.js (vendored locally) and the scene builder only when the
// workspace is near the viewport, then owns rendering, camera, lighting, theme
// sync, interaction and cleanup for the voxel diorama.
(() => {
    const stage = document.getElementById('workspaceStage');
    const canvas = document.getElementById('workspaceCanvas');
    const tooltip = document.getElementById('workspaceTooltip');
    const fallback = document.getElementById('workspaceFallback');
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
        if (fallback) { fallback.hidden = false; fallback.textContent = message; }
    };

    let started = false;
    let dispose = null;

    const init = async () => {
        if (started) return;
        started = true;
        if (!webglAvailable()) {
            showFallback('Your browser does not support WebGL, so the interactive workspace cannot be shown.');
            return;
        }
        try {
            const THREE = await import('three');
            const { OrbitControls } = await import('../vendor/OrbitControls.js');
            const { buildScene } = await import('./build.js');
            dispose = createWorkspace({ THREE, OrbitControls, buildScene, canvas, tooltip, motion });
        } catch (error) {
            showFallback('The 3D workspace could not be loaded.');
            if (window.console) console.warn('[workspace] init failed:', error);
        }
    };

    if ('IntersectionObserver' in window) {
        const loader = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) { loader.disconnect(); init(); }
        }, { rootMargin: '320px 0px' });
        loader.observe(stage);
    } else {
        init();
    }

    window.addEventListener('pagehide', () => { if (dispose) dispose(); }, { once: true });
})();

function createWorkspace({ THREE, OrbitControls, buildScene, canvas, tooltip, motion }) {
    const frame = canvas.parentElement;
    const stage = frame.parentElement;
    const root = document.documentElement;

    // ---- renderer ----
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const sceneGroup = new THREE.Group();
    scene.add(sceneGroup);

    // ---- materials (shared by color key) ----
    const lambert = new Map();
    const basic = new Map();
    const mat = (key) => {
        if (!lambert.has(key)) lambert.set(key, { key, material: new THREE.MeshLambertMaterial({ color: colorFor(key, false) }) });
        return lambert.get(key).material;
    };
    const basicMat = (key) => {
        if (!basic.has(key)) basic.set(key, { key, material: new THREE.MeshBasicMaterial({ color: colorFor(key, false) }) });
        return basic.get(key).material;
    };

    // ---- interaction registry ----
    const interactives = [];
    const addInteractive = ({ id, label, target, x, y, z, w, h, d }) => {
        const box = new THREE.Box3(
            new THREE.Vector3(x * UNIT, y * UNIT, z * UNIT),
            new THREE.Vector3((x + w) * UNIT, (y + h) * UNIT, (z + d) * UNIT),
        );
        interactives.push({ id, label, target, box, center: box.getCenter(new THREE.Vector3()) });
    };

    // ---- build scene ----
    const animated = {};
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
    // Box3.setFromObject skips InstancedMesh instances, so each instance's
    // exact axis-aligned box must be unioned in to frame the room correctly.
    const bounds = new THREE.Box3().setFromObject(sceneGroup);
    const instanceMatrix = new THREE.Matrix4();
    const instanceCorner = new THREE.Vector3();
    sceneGroup.traverse((obj) => {
        if (!obj.isInstancedMesh) return;
        if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
        const gmin = obj.geometry.boundingBox.min;
        const gmax = obj.geometry.boundingBox.max;
        for (let i = 0; i < obj.count; i += 1) {
            obj.getMatrixAt(i, instanceMatrix);
            for (let c = 0; c < 8; c += 1) {
                instanceCorner.set(
                    (c & 1) ? gmax.x : gmin.x,
                    (c & 2) ? gmax.y : gmin.y,
                    (c & 4) ? gmax.z : gmin.z,
                ).applyMatrix4(instanceMatrix);
                bounds.expandByPoint(instanceCorner);
            }
        }
    });
    const center = bounds.getCenter(new THREE.Vector3());
    const radius = bounds.getBoundingSphere(new THREE.Sphere()).radius;

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    const homePosition = new THREE.Vector3();
    const homeTarget = center.clone();
    const distance = Math.max(radius * 3.4, 1);
    const azimuth = Math.PI / 4;
    const elevation = 0.5;
    homePosition.set(
        center.x + distance * Math.sin(azimuth) * Math.cos(elevation),
        center.y + distance * Math.sin(elevation),
        center.z + distance * Math.cos(azimuth) * Math.cos(elevation),
    );
    camera.position.copy(homePosition);
    camera.lookAt(homeTarget);

    // Fit the ortho frustum to the scene's projected extents at the home view
    // so the diorama fills the frame instead of floating in empty space.
    const corners = [];
    for (let i = 0; i < 8; i += 1) {
        corners.push(new THREE.Vector3(
            (i & 1) ? bounds.max.x : bounds.min.x,
            (i & 2) ? bounds.max.y : bounds.min.y,
            (i & 4) ? bounds.max.z : bounds.min.z,
        ));
    }
    camera.updateMatrixWorld(true);
    const viewMatrix = camera.matrixWorldInverse;
    let fittedHalfH = 0.5;
    let fittedHalfW = 0.5;
    for (const corner of corners) {
        const projected = corner.clone().applyMatrix4(viewMatrix);
        fittedHalfH = Math.max(fittedHalfH, Math.abs(projected.y));
        fittedHalfW = Math.max(fittedHalfW, Math.abs(projected.x));
    }
    const pad = 1.1;
    fittedHalfH *= pad;
    fittedHalfW *= pad;

    const fitFrustum = (ratio) => {
        let halfH;
        let halfW;
        if (fittedHalfW / ratio > fittedHalfH) {
            halfW = fittedHalfW;
            halfH = fittedHalfW / ratio;
        } else {
            halfH = fittedHalfH;
            halfW = fittedHalfH * ratio;
        }
        camera.top = halfH;
        camera.bottom = -halfH;
        camera.left = -halfW;
        camera.right = halfW;
        camera.updateProjectionMatrix();
    };
    fitFrustum(frame.clientWidth / frame.clientHeight || 16 / 9);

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
    canvas.style.touchAction = 'pan-y'; // let vertical page scroll win on touch

    // Idle rotation pauses while the visitor drags and resumes after a
    // short inactivity period measured by the render loop's elapsed clock.
    const IDLE_RESUME_DELAY = 4; // seconds
    let lastInteractionAt = -Infinity;
    let zoomTarget = camera.zoom;
    const noteInteraction = () => {
        lastInteractionAt = elapsed;
        controls.autoRotate = false;
    };
    controls.addEventListener('start', noteInteraction);
    controls.addEventListener('change', () => { zoomTarget = camera.zoom; });

    // ---- theme / dynamic lighting ----
    // Follows the page theme (data-theme) only — never the local clock.
    const cssVar = (name) => window.getComputedStyle(root).getPropertyValue(name).trim();
    const accentColor = () => cssVar('--accent') || '#0071e3';
    highlight.material.color.set(accentColor());

    const lighting = createLightingController({
        THREE, refs, ambient, hemi, dir, lambert, basic, colorFor, accentColor,
    });
    const setTheme = (dark) => {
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

    // ---- render gating ----
    let inView = true;
    let pageVisible = !document.hidden;
    const visibility = new IntersectionObserver((entries) => { inView = entries[0].isIntersecting; }, { rootMargin: '120px 0px' });
    visibility.observe(stage);
    const onVisibility = () => { pageVisible = !document.hidden; };
    document.addEventListener('visibilitychange', onVisibility);

    // ---- interaction (raycast hover + click) ----
    const raycaster = new THREE.Raycaster();
    const hitPoint = new THREE.Vector3();
    const raycast = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        const pointer = new THREE.Vector2(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -((clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(pointer, camera);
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

    let hovered = null;
    const positionTooltip = (item, clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        const point = item.center.clone().project(camera);
        tooltip.style.left = `${(point.x * 0.5 + 0.5) * rect.width + rect.left}px`;
        tooltip.style.top = `${(-point.y * 0.5 + 0.5) * rect.height + rect.top}px`;
        void clientX; void clientY;
    };
    const setHover = (item, clientX, clientY) => {
        hovered = item;
        if (item) {
            canvas.style.cursor = 'pointer';
            tooltip.textContent = item.label;
            tooltip.hidden = false;
            positionTooltip(item, clientX, clientY);
            const size = item.box.getSize(new THREE.Vector3());
            const pad = UNIT * 1.2;
            highlight.position.copy(item.center);
            highlight.scale.set(size.x + pad, size.y + pad, size.z + pad);
            highlight.visible = true;
        } else {
            canvas.style.cursor = '';
            tooltip.hidden = true;
            highlight.visible = false;
        }
    };

    let pointerFrame = 0;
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
    });
    canvas.addEventListener('pointerleave', () => { setHover(null); pendingPointer = null; });

    let pointerDown = null;
    canvas.addEventListener('pointerdown', (event) => {
        pointerDown = { x: event.clientX, y: event.clientY, time: Date.now() };
    });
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
    });

    // ---- camera reset (button, keyboard-focusable; double-click empty space too) ----
    let resetting = null;
    const resetCamera = () => {
        if (resetting) return;
        resetting = { t: 0, fromPosition: camera.position.clone(), fromTarget: controls.target.clone(), fromZoom: camera.zoom };
        controls.autoRotate = false;
        controls.enabled = false;
        lastInteractionAt = elapsed;
    };
    document.getElementById('workspaceReset')?.addEventListener('click', resetCamera);
    canvas.addEventListener('dblclick', (event) => {
        if (!raycast(event.clientX, event.clientY)) resetCamera();
    });
    controls.addEventListener('start', () => {
        if (resetting) { resetting = null; controls.enabled = true; }
    });

    // ---- animation state ----
    const characterAnimator = animated.character ? createCharacterAnimator(animated.character) : null;
    let lastTime = 0;
    let elapsed = 0;
    let codeIndex = 0;
    let lastCodeSwitch = 0;
    let lastMinute = -1;
    const steamBase = refs.steam.map((puff) => puff.position.y);
    const eased = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const update = (dt) => {
        elapsed += dt;

        // smooth day/night lighting + material theme transition (preallocated colors)
        lighting.update(dt);

        // smooth wheel/pinch zoom interpolation toward the controls' target
        camera.zoom += (zoomTarget - camera.zoom) * (1 - Math.exp(-dt * 10));
        if (Math.abs(zoomTarget - camera.zoom) > 0.0005) camera.updateProjectionMatrix();

        // resume idle rotation after the inactivity delay (never under reduced motion)
        if (!motion.matches && !controls.autoRotate && !resetting
            && elapsed - lastInteractionAt >= IDLE_RESUME_DELAY) {
            controls.autoRotate = true;
        }

        // camera reset tween (position, target, and zoom back home)
        if (resetting) {
            resetting.t += dt / 0.8;
            const k = Math.min(resetting.t, 1);
            const e = eased(k);
            camera.position.lerpVectors(resetting.fromPosition, homePosition, e);
            controls.target.lerpVectors(resetting.fromTarget, homeTarget, e);
            camera.zoom = resetting.fromZoom + (1 - resetting.fromZoom) * e;
            zoomTarget = camera.zoom;
            camera.updateProjectionMatrix();
            if (k >= 1) {
                resetting = null;
                controls.enabled = true;
                lastInteractionAt = elapsed;
            }
        }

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
    renderer.setAnimationLoop((time) => {
        const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
        lastTime = time;
        if (!inView || !pageVisible) return;
        update(dt);
        controls.update();
        renderer.render(scene, camera);
    });

    // ---- cleanup ----
    return () => {
        renderer.setAnimationLoop(null);
        resizeObserver.disconnect();
        visibility.disconnect();
        themeObserver.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        controls.dispose();
        disposeList.forEach((resource) => resource?.dispose?.());
        for (const { material } of lambert.values()) material.dispose();
        for (const { material } of basic.values()) material.dispose();
        highlight.geometry.dispose();
        highlight.material.dispose();
        renderer.dispose();
    };
}
