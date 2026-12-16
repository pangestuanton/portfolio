import { colorForStudy } from './palette.mjs';
import { buildStudyScene } from './build.mjs';
import { createMaterialMaps } from '../../js/workspace/material-maps.js';
import { frameOrthographic } from '../../js/workspace/scene-camera.js';
import { allowPageScroll } from '../../js/workspace/scene-lifecycle.js';
import { UNIT } from '../../js/workspace/voxel.js';

// Owns the lightweight study-date diorama: renderer, ortho camera, lighting,
// theme sync, drag/zoom controls, subtle animations and cleanup. Rendering is
// gated by viewport/tag visibility; prefers-reduced-motion keeps the scene
// still; tall mobile screens stay scrollable via touch-action: pan-y.
/**
 * @param {Object} p
 * @param {HTMLCanvasElement} p.canvas
 * @param {HTMLElement} p.frame
 * @param {AbortSignal} p.signal
 * @param {MediaQueryList} p.motion
 * @param {typeof import('three')} p.THREE
 * @param {typeof import('../../js/vendor/OrbitControls.js').OrbitControls} p.OrbitControls
 */
export function initStudyScene({ canvas, frame, signal, motion, THREE, OrbitControls }) {
    const root = document.documentElement;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const sceneGroup = new THREE.Group();
    scene.add(sceneGroup);

    const { lambert, basic, mat, basicMat } = createMaterialMaps(colorForStudy);

    /** @type {Partial<import('./characters.mjs').StudyCharacters>} */
    const animated = {};
    /** @type {Array<{dispose?: () => void}>} */
    const disposeList = [];
    const ctx = { THREE, mat, basic: basicMat, sceneGroup, disposeList, animated };
    const refs = buildStudyScene(ctx);

    const ambient = new THREE.AmbientLight(0xffffff, 0.34);
    const hemi = new THREE.HemisphereLight(0xffffff, 0xbfae96, 0.55);
    const dir = new THREE.DirectionalLight(0xfff1da, 0.55);
    dir.position.set(10, 20, -10);
    dir.target.position.set(0, 0, 0);
    scene.add(ambient, hemi, dir, dir.target);

    // ---- camera (fit ortho frustum to the projected room, avoiding empty space) ----
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    const { homeTarget, fitFrustum } = frameOrthographic(sceneGroup, camera, { pad: 1.08, defaultRatio: 4 / 3 });
    fitFrustum(frame.clientWidth / frame.clientHeight);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(homeTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = 1.35;
    controls.minZoom = 0.75;
    controls.maxZoom = 1.5;
    controls.autoRotate = !motion.matches;
    controls.autoRotateSpeed = 0.6;
    controls.update();
    allowPageScroll(canvas, signal);

    // ---- theme ----
    /** @param {boolean} dark */
    const lightConfig = (dark) => ({
        ambient: dark ? 0.22 : 0.34,
        hemi: dark ? 0.3 : 0.55,
        hemiSky: dark ? 0x4a5568 : 0xffffff,
        hemiGround: dark ? 0x2b241c : 0xbfae96,
        dir: dark ? 0.28 : 0.55,
        dirColor: dark ? 0x8fa3c8 : 0xfff1da,
        lamp: dark ? 5 : 0,
    });
    /** @type {Map<import('three').Material, import('three').Color>} */
    const targets = new Map();
    let lightTargets = lightConfig(false);
    /** @param {boolean} dark */
    const setTheme = (dark) => {
        lightTargets = lightConfig(dark);
        for (const { material, key } of lambert.values()) targets.set(material, new THREE.Color(colorForStudy(key, dark)));
        for (const { material, key } of basic.values()) targets.set(material, new THREE.Color(colorForStudy(key, dark)));
    };
    setTheme(root.dataset.theme === 'dark');
    const themeObserver = new MutationObserver(() => setTheme(root.dataset.theme === 'dark'));
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    // ---- resize ----
    const resize = () => {
        const width = frame.clientWidth || canvas.clientWidth;
        const height = frame.clientHeight || canvas.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.5 : 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
        fitFrustum(width / height);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(frame);

    // ---- animation ----
    const steamBase = refs.steam.map((puff) => puff.position.y);
    let elapsed = 0;
    let lastMinute = -1;

    /** @param {number} dt */
    const update = (dt) => {
        elapsed += dt;
        const alpha = 1 - Math.exp(-dt * 6);
        ambient.intensity += (lightTargets.ambient - ambient.intensity) * alpha;
        hemi.intensity += (lightTargets.hemi - hemi.intensity) * alpha;
        hemi.color.lerp(new THREE.Color(lightTargets.hemiSky), alpha);
        hemi.groundColor.lerp(new THREE.Color(lightTargets.hemiGround), alpha);
        dir.intensity += (lightTargets.dir - dir.intensity) * alpha;
        dir.color.lerp(new THREE.Color(lightTargets.dirColor), alpha);
        refs.lampLight.intensity += (lightTargets.lamp - refs.lampLight.intensity) * alpha;
        for (const { material } of lambert.values()) {
            const target = targets.get(material);
            if (target) material.color.lerp(target, alpha);
        }
        for (const { material } of basic.values()) {
            const target = targets.get(material);
            if (target) material.color.lerp(target, alpha);
        }

        if (!motion.matches) {
            const type = Math.sin(elapsed * 8.5);
            animated.forearms?.forEach((forearm, i) => { forearm.rotation.x = (i % 2 === 0 ? type : -type) * 0.1; });
            animated.heads?.forEach((head, i) => {
                head.rotation.y = Math.sin(elapsed * 0.35 + i * 1.7) * 0.07;
                head.rotation.x = Math.sin(elapsed * 0.22 + i) * 0.04;
            });
            const blink = Math.floor(elapsed * 1.5) % 2 === 0;
            refs.cursors.forEach((cursor, i) => { cursor.visible = blink || i === 1; });
            refs.steam.forEach((puff, i) => {
                const phase = (elapsed * 0.35 + i / refs.steam.length) % 1;
                puff.position.y = steamBase[i] + phase * 1.2 * UNIT;
                puff.material.opacity = Math.sin(phase * Math.PI) * 0.3;
            });
        }

        const now = new Date();
        const minute = now.getMinutes();
        if (minute !== lastMinute) {
            lastMinute = minute;
            const hour = (now.getHours() % 12) + now.getMinutes() / 60;
            refs.clock.minuteHand.rotation.z = -(minute / 60) * Math.PI * 2;
            refs.clock.hourHand.rotation.z = -(hour / 12) * Math.PI * 2;
        }
    };

    const render = (/** @type {number} */ dt) => {
        update(dt);
        controls.autoRotate = !motion.matches;
        controls.update(dt);
        renderer.render(scene, camera);
    };

    const dispose = () => {
        resizeObserver.disconnect();
        themeObserver.disconnect();
        controls.dispose();
        disposeList.forEach((resource) => resource?.dispose?.());
        for (const { material } of lambert.values()) material.dispose();
        for (const { material } of basic.values()) material.dispose();
        renderer.dispose();
    };
    return { render, resize, dispose, setLoop: (/** @type {((time: number) => void) | null} */ callback) => renderer.setAnimationLoop(callback) };
}
