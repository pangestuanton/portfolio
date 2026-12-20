import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { colorFor } from './palette';
import { createCharacterAnimator } from './character-animation';
import { createLightingController } from './lighting';
import { createMaterialMaps, type MaterialEntry } from '../material-maps';
import { frameOrthographic } from '../scene-camera';
import { allowPageScroll, type SceneController } from '../scene-lifecycle';
import { UNIT, voxelBox3 } from '../voxel';
import { buildScene, type InteractiveHitbox, type WorkspaceRefs } from './build';

export interface WorkspaceInit {
    canvas: HTMLCanvasElement;
    tooltip: HTMLElement | null;
    motion: MediaQueryList;
    signal: AbortSignal;
}

interface InteractiveItem {
    id: string;
    label: string;
    target: string;
    box: THREE.Box3;
    center: THREE.Vector3;
}

/**
 * Owns the interactive workspace diorama: renderer, orthographic camera,
 * controls, dynamic lighting, theme sync, hover/click interaction and
 * cleanup. Mounted lazily by mountWorkspace so Three.js stays out of the
 * initial route bundle.
 */
export function createWorkspace({ canvas, tooltip, motion, signal }: WorkspaceInit): SceneController {
    const frame = canvas.parentElement;
    if (!frame) throw new Error('Workspace canvas needs a frame parent');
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
    const interactives: InteractiveItem[] = [];
    const addInteractive = ({ id, label, target, x, y, z, w, h, d }: InteractiveHitbox): void => {
        const box = voxelBox3(x, y, z, w, h, d);
        interactives.push({ id, label, target, box, center: box.getCenter(new THREE.Vector3()) });
    };

    // ---- build scene ----
    const animated: { character?: import('./character-animation').Character } = {};
    const disposeList: Array<{ dispose?: () => void }> = [];
    const ctx = { mat, basic: basicMat, addInteractive, animated, sceneGroup, dispose: disposeList };
    const refs: WorkspaceRefs = buildScene(ctx);

    // ---- lighting ----
    const ambient = new THREE.AmbientLight(0xffffff, 0.32);
    const hemi = new THREE.HemisphereLight(0xffffff, 0xb8a890, 0.55);
    const dir = new THREE.DirectionalLight(0xfff4e0, 0.55);
    dir.position.set(12, 22, -16);
    dir.target.position.set(0, 0, 0);
    scene.add(ambient, hemi, dir, dir.target);

    const highlightMaterial = new THREE.LineBasicMaterial({ color: 0x0071e3, transparent: true, opacity: 0.9 });
    const highlight = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
        highlightMaterial,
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
    allowPageScroll(canvas, controls, signal);

    let zoomTarget = camera.zoom;
    controls.addEventListener('change', () => {
        zoomTarget = camera.zoom;
    });

    // ---- theme / dynamic lighting ----
    const cssVar = (name: string): string => window.getComputedStyle(root).getPropertyValue(name).trim();
    const accentColor = (): string => cssVar('--accent') || '#0071e3';
    highlightMaterial.color.set(accentColor());

    const lighting = createLightingController({
        refs, ambient, hemi, dir, lambert, basic, colorFor,
    });
    const setTheme = (dark: boolean): void => {
        lighting.setTheme(dark);
        highlightMaterial.color.set(accentColor());
    };
    setTheme(root.dataset.theme === 'dark');

    const themeObserver = new MutationObserver(() => setTheme(root.dataset.theme === 'dark'));
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    // ---- resize ----
    const maxDpr = (): number => (window.innerWidth < 720 ? 1.5 : 2);
    const resize = (): void => {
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
    const raycast = (clientX: number, clientY: number): InteractiveItem | null => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        const pointer = new THREE.Vector2(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -((clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(pointer, camera);
        let best: InteractiveItem | null = null;
        let bestDistance = Infinity;
        for (const item of interactives) {
            if (raycaster.ray.intersectBox(item.box, hitPoint)) {
                const distance = hitPoint.distanceToSquared(raycaster.ray.origin);
                if (distance < bestDistance) {
                    bestDistance = distance;
                    best = item;
                }
            }
        }
        return best;
    };

    let hovered: InteractiveItem | null = null;
    const positionTooltip = (item: InteractiveItem): void => {
        if (!tooltip) return;
        const rect = canvas.getBoundingClientRect();
        const point = item.center.clone().project(camera);
        tooltip.style.left = `${(point.x * 0.5 + 0.5) * rect.width}px`;
        tooltip.style.top = `${(-point.y * 0.5 + 0.5) * rect.height}px`;
    };
    const setHover = (item: InteractiveItem | null): void => {
        hovered = item;
        if (item) {
            canvas.style.cursor = 'pointer';
            if (tooltip) {
                tooltip.textContent = item.label;
                tooltip.hidden = false;
            }
            positionTooltip(item);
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
    let pendingPointer: { x: number; y: number } | null = null;
    canvas.addEventListener('pointermove', event => {
        pendingPointer = { x: event.clientX, y: event.clientY };
        if (pointerFrame) return;
        pointerFrame = requestAnimationFrame(() => {
            pointerFrame = 0;
            if (!pendingPointer) return;
            const { x, y } = pendingPointer;
            pendingPointer = null;
            const hit = raycast(x, y);
            if (hit !== hovered) setHover(hit);
            else if (hit) positionTooltip(hit);
        });
    }, { signal });
    canvas.addEventListener('pointerleave', () => {
        setHover(null);
        pendingPointer = null;
    }, { signal });

    let pointerDown: { x: number; y: number; time: number } | null = null;
    canvas.addEventListener('pointerdown', event => {
        pointerDown = { x: event.clientX, y: event.clientY, time: Date.now() };
    }, { signal });
    canvas.addEventListener('pointerup', event => {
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
    let characterSettled = false;
    const steamBase = refs.steam.map(puff => puff.position.y);
    const mugRest = refs.mug.position.clone();

    const update = (dt: number): void => {
        elapsed += dt;

        // smooth day/night lighting + material theme transition (preallocated colors)
        lighting.update(dt, motion.matches);

        // smooth wheel/pinch zoom interpolation toward the controls' target
        camera.zoom += (zoomTarget - camera.zoom) * (1 - Math.exp(-dt * 10));
        if (Math.abs(zoomTarget - camera.zoom) > 0.0005) camera.updateProjectionMatrix();

        // the green mattress settles with a slow, subtle breathing motion;
        // under reduced motion it rests flat at its original position
        const breath = motion.matches ? 0 : Math.sin(elapsed * ((2 * Math.PI) / 6));
        refs.bedding.position.y = breath * 0.12 * UNIT;

        if (!motion.matches) {
            characterSettled = false;
            // delta-time idle: breathing, typing, breaks (coffee, stretch,
            // thinking, looking around), head glances, posture drift
            characterAnimator?.update(dt);
            // blinking terminal cursor
            refs.cursor.visible = Math.floor(elapsed * 1.6) % 2 === 0;
            // router LEDs chase
            refs.routerLeds.forEach((led, i) => {
                led.visible = (Math.floor(elapsed * 1.4) + i) % 3 !== 0;
            });
            // coffee steam fades out while the mug is lifted off the desk
            const mugLift = refs.mug.position.distanceTo(mugRest);
            const steamFade = Math.max(0, 1 - mugLift / (2 * UNIT));
            refs.steam.forEach((puff, i) => {
                const phase = (elapsed * 0.4 + i / refs.steam.length) % 1;
                puff.position.y = steamBase[i] + phase * 1.4 * UNIT;
                puff.material.opacity = Math.sin(phase * Math.PI) * 0.32 * steamFade;
            });
            // slowly cycle the source code on the main monitor
            if (elapsed - lastCodeSwitch > 9) {
                lastCodeSwitch = elapsed;
                const screen = refs.codeScreens[0];
                codeIndex = (codeIndex + 1) % screen.textures.length;
                screen.material.map = screen.textures[codeIndex];
            }
        } else if (!characterSettled) {
            // Reduced motion turned on mid-activity: settle the pose and put
            // the mug back on the desk instead of freezing it mid-air.
            characterSettled = true;
            characterAnimator?.reset();
            refs.steam.forEach(puff => { puff.material.opacity = 0; });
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
    const render = (dt: number): void => {
        update(dt);
        controls.autoRotate = !motion.matches;
        controls.update(dt);
        renderer.render(scene, camera);
    };

    // ---- cleanup ----
    const dispose = (): void => {
        cancelAnimationFrame(pointerFrame);
        resizeObserver.disconnect();
        themeObserver.disconnect();
        controls.dispose();
        disposeList.forEach(resource => resource?.dispose?.());
        for (const { material } of lambert.values()) material.dispose();
        for (const { material } of basic.values()) material.dispose();
        highlight.geometry.dispose();
        highlightMaterial.dispose();
        renderer.dispose();
    };

    return {
        render,
        resize,
        dispose,
        setLoop: (callback: ((time: number) => void) | null) => renderer.setAnimationLoop(callback),
    };
}

export type { MaterialEntry };
