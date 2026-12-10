import { colorForStudy } from './palette.mjs';
import { buildStudyScene } from './build.mjs';

// Owns the lightweight study-date diorama: renderer, ortho camera, lighting,
// theme sync, drag/zoom controls, subtle animations and cleanup. Rendering is
// gated by viewport/tag visibility; prefers-reduced-motion keeps the scene
// still; tall mobile screens stay scrollable via touch-action: pan-y.
export function initStudyScene({ canvas, frame, stage, motion, THREE, OrbitControls }) {
    const root = document.documentElement;
    const UNIT = 0.05;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const sceneGroup = new THREE.Group();
    scene.add(sceneGroup);

    const lambert = new Map();
    const basic = new Map();
    const mat = (key) => {
        if (!lambert.has(key)) lambert.set(key, { key, material: new THREE.MeshLambertMaterial({ color: colorForStudy(key, false) }) });
        return lambert.get(key).material;
    };
    const basicMat = (key) => {
        if (!basic.has(key)) basic.set(key, { key, material: new THREE.MeshBasicMaterial({ color: colorForStudy(key, false) }) });
        return basic.get(key).material;
    };

    const animated = {};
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
    const homeTarget = center.clone();
    const homePosition = new THREE.Vector3(
        center.x + radius * 3.4 * Math.sin(Math.PI / 4) * Math.cos(0.5),
        center.y + radius * 3.4 * Math.sin(0.5),
        center.z + radius * 3.4 * Math.cos(Math.PI / 4) * Math.cos(0.5),
    );
    camera.position.copy(homePosition);
    camera.lookAt(homeTarget);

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
    fittedHalfH *= 1.08;
    fittedHalfW *= 1.08;

    const fitFrustum = (ratio) => {
        const halfH = Math.max(fittedHalfH, fittedHalfW / ratio);
        const halfW = halfH * ratio;
        camera.top = halfH;
        camera.bottom = -halfH;
        camera.left = -halfW;
        camera.right = halfW;
        camera.updateProjectionMatrix();
    };
    fitFrustum(frame.clientWidth / frame.clientHeight || 4 / 3);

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
    canvas.style.touchAction = 'pan-y';

    // ---- theme ----
    const lightConfig = (dark) => ({
        ambient: dark ? 0.22 : 0.34,
        hemi: dark ? 0.3 : 0.55,
        hemiSky: dark ? 0x4a5568 : 0xffffff,
        hemiGround: dark ? 0x2b241c : 0xbfae96,
        dir: dark ? 0.28 : 0.55,
        dirColor: dark ? 0x8fa3c8 : 0xfff1da,
        lamp: dark ? 5 : 0,
    });
    const targets = new Map();
    let lightTargets = lightConfig(false);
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

    // ---- visibility gating ----
    let inView = true;
    let pageVisible = !document.hidden;
    const visibility = new IntersectionObserver((entries) => { inView = entries[0].isIntersecting; }, { rootMargin: '120px 0px' });
    visibility.observe(stage);
    const onVisibility = () => { pageVisible = !document.hidden; };
    document.addEventListener('visibilitychange', onVisibility);

    // ---- animation ----
    const steamBase = refs.steam.map((puff) => puff.position.y);
    let lastTime = 0;
    let elapsed = 0;
    let lastMinute = -1;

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
        for (const { material } of lambert.values()) material.color.lerp(targets.get(material), alpha);
        for (const { material } of basic.values()) material.color.lerp(targets.get(material), alpha);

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

    renderer.setAnimationLoop((time) => {
        const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
        lastTime = time;
        if (!inView || !pageVisible) return;
        update(dt);
        controls.update();
        renderer.render(scene, camera);
    });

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
        renderer.dispose();
    };
}
