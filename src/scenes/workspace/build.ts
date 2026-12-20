import * as THREE from 'three';
import { UNIT, VoxelBuilder, voxelMesh } from '../voxel';
import {
    makeCodeTexture,
    makeDesktopTexture,
    makeNameTexture,
    makeShadowTexture,
    makeTerminalTexture,
    makeWhiteboardTexture,
    makeWoodTexture,
} from './textures';
import { buildCharacter } from './character';
import type { Character } from './character-animation';

export interface ScreenRef {
    material: THREE.MeshBasicMaterial;
    textures: THREE.Texture[];
}

export interface WindowRef {
    mesh: THREE.Mesh;
    material: THREE.MeshBasicMaterial;
}

export interface WorkspaceRefs {
    codeScreens: ScreenRef[];
    bedding: THREE.Group;
    mug: THREE.Group;
    cursor: THREE.Mesh;
    steam: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
    routerLeds: THREE.Mesh[];
    clock: { minuteHand: THREE.Group; hourHand: THREE.Group };
    lampLight: THREE.PointLight;
    monitorLight: THREE.PointLight;
    skyDay: WindowRef;
    skyNight: WindowRef;
    sun: WindowRef;
    moon: WindowRef;
}

export interface InteractiveHitbox {
    id: string;
    label: string;
    target: string;
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    d: number;
}

export interface WorkspaceSceneContext {
    mat: (key: string) => THREE.MeshLambertMaterial;
    basic: (key: string) => THREE.MeshBasicMaterial;
    addInteractive: (hitbox: InteractiveHitbox) => void;
    animated: { character?: Character };
    sceneGroup: THREE.Group;
    dispose: { dispose?: () => void }[];
}

// Builds the complete diorama into ctx.sceneGroup. Static voxels are batched
// through a VoxelBuilder; interactive hitboxes are registered via
// ctx.addInteractive. Returns references the controller needs for animation,
// theme sync and cleanup.
export function buildScene(ctx: WorkspaceSceneContext): WorkspaceRefs {
    const { mat, basic, addInteractive, sceneGroup, dispose, animated } = ctx;
    const builder = new VoxelBuilder(mat);

    // ---- shared textures ----
    const woodTex = makeWoodTexture();
    const codeTextures = [makeCodeTexture(0), makeCodeTexture(1), makeCodeTexture(2)];
    const terminalTex = makeTerminalTexture();
    const desktopTex = makeDesktopTexture();
    const whiteboardTex = makeWhiteboardTexture();
    const shadowTex = makeShadowTexture();
    const nameTex = makeNameTexture();
    dispose.push(woodTex, terminalTex, desktopTex, whiteboardTex, shadowTex, nameTex, ...codeTextures);

    // ---- platform + floor ----
    builder.box('platform', -31, -4, -23, 62, 4, 46);
    builder.box('platformDark', -32, -4, -24, 64, 1, 48);
    const floorMat = new THREE.MeshLambertMaterial({ map: woodTex });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60 * UNIT, 44 * UNIT), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.02, 0);
    floor.name = 'floor';
    sceneGroup.add(floor);
    dispose.push(floorMat, floor.geometry);

    // ---- walls (back + left, with a window opening in the back wall) ----
    builder.box('wallA', -31, 0, -23, 39, 30, 2); // back-left of window
    builder.box('wallA', 24, 0, -23, 7, 30, 2); // back-right of window
    builder.box('wallA', 8, 0, -23, 16, 8, 2); // below window
    builder.box('wallA', 8, 24, -23, 16, 6, 2); // above window
    builder.box('wallB', -31, 0, -23, 2, 30, 46); // left wall
    // baseboard trim
    builder.box('wallTrim', -29, 0, -21, 60, 2, 1);
    builder.box('wallTrim', -29, 0, -21, 1, 2, 42);

    // ---- wall nameplate (back wall, above the window/monitors) ----
    builder.box('dark', -10, 25, -21, 28, 4, 1); // plaque backing
    const nameMat = new THREE.MeshBasicMaterial({ map: nameTex, transparent: true });
    const nameplate = new THREE.Mesh(new THREE.PlaneGeometry(26 * UNIT, 4.4 * UNIT), nameMat);
    nameplate.position.set(4 * UNIT, 27 * UNIT, -19.8 * UNIT);
    sceneGroup.add(nameplate);
    dispose.push(nameMat, nameplate.geometry);

    // ---- window ----
    const skyMat = basic('skyDay');
    const sky = new THREE.Mesh(new THREE.BoxGeometry(16 * UNIT, 16 * UNIT, 2 * UNIT), skyMat);
    sky.position.set(16 * UNIT, 16 * UNIT, -22 * UNIT);
    sceneGroup.add(sky);
    dispose.push(sky.geometry);
    // Night sky sits just behind the day sky (same center, slightly deeper);
    // the lighting controller cross-fades between the two materials.
    const skyNightMat = basic('skyNight');
    const skyNight = new THREE.Mesh(new THREE.BoxGeometry(16 * UNIT, 16 * UNIT, 2 * UNIT), skyNightMat);
    skyNight.position.set(16 * UNIT, 16 * UNIT, -22.6 * UNIT);
    sceneGroup.add(skyNight);
    dispose.push(skyNight.geometry);
    builder.box('windowFrame', 7, 7, -22, 18, 18, 1);
    builder.box('windowFrame', 15, 8, -22, 2, 16, 1); // vertical mullion
    builder.box('windowFrame', 8, 15, -22, 16, 2, 1); // horizontal mullion
    const sunMat = basic('sun');
    const sun = new THREE.Mesh(new THREE.BoxGeometry(2 * UNIT, 2 * UNIT, 1 * UNIT), sunMat);
    sun.position.set(11 * UNIT, 19 * UNIT, -21.4 * UNIT);
    sceneGroup.add(sun);
    dispose.push(sun.geometry);
    const moonMat = basic('moon');
    const moon = new THREE.Mesh(new THREE.BoxGeometry(2 * UNIT, 2 * UNIT, 1 * UNIT), moonMat);
    moon.position.set(20 * UNIT, 19 * UNIT, -21.4 * UNIT);
    sceneGroup.add(moon);
    dispose.push(moon.geometry);

    // ---- desk ----
    builder.box('woodLight', -24, 15, -20, 26, 1, 11); // top
    builder.box('woodDark', -24, 0, -19, 1, 15, 10); // left leg
    builder.box('woodDark', 1, 0, -19, 1, 15, 10); // right leg
    builder.box('woodDark', -24, 0, -20, 26, 15, 1); // back panel

    // ---- screens ----
    const screenMaterial = (tex: THREE.Texture): THREE.MeshBasicMaterial => {
        const material = new THREE.MeshBasicMaterial({ map: tex });
        dispose.push(material);
        return material;
    };
    const addScreen = (tex: THREE.Texture, cx: number, cy: number, cz: number, w: number, h: number): THREE.Mesh => {
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(w * UNIT, h * UNIT), screenMaterial(tex));
        plane.position.set(cx * UNIT, cy * UNIT, cz * UNIT);
        plane.name = 'screen';
        sceneGroup.add(plane);
        dispose.push(plane.geometry);
        return plane;
    };

    // Main monitor: source code.
    builder.box('screenBezel', -22, 17, -20, 16, 8, 2);
    builder.box('screenFrame', -16, 16, -20, 4, 1, 3);
    builder.box('screenFrame', -14, 17, -19, 1, 3, 1);
    const codeScreen = addScreen(codeTextures[0], -14, 21, -17.7, 14, 6);
    addInteractive({ id: 'monitor', label: 'Projects', target: '#projects', x: -22, y: 16, z: -20, w: 16, h: 10, d: 3 });

    // Secondary monitor: Linux terminal.
    builder.box('screenBezel', -10, 17, -20, 16, 8, 2);
    builder.box('screenFrame', -4, 16, -20, 4, 1, 3);
    builder.box('screenFrame', -2, 17, -19, 1, 3, 1);
    addScreen(terminalTex, -2, 21, -17.7, 14, 6);
    addInteractive({ id: 'terminal', label: 'Skills', target: '#skills', x: -10, y: 16, z: -20, w: 16, h: 10, d: 3 });

    // Laptop: stylized KDE Plasma desktop.
    builder.box('metalDark', -11, 16, -18, 8, 1, 5); // base
    builder.box('screenBezel', -11, 17, -18, 8, 6, 1); // lid
    addScreen(desktopTex, -7, 20, -16.7, 6, 4);
    addInteractive({ id: 'laptop', label: 'Projects', target: '#projects', x: -11, y: 16, z: -18, w: 8, h: 7, d: 5 });

    // ---- keyboard + mouse + mug + notebook ----
    builder.box('keyboardBase', -7, 16, -14, 6, 1, 3);
    builder.box('keyboardKey', -6, 17, -13, 4, 1, 2);
    builder.box('dark', 0, 16, -13, 2, 1, 2); // mouse
    // Mug is its own group so the character can pick it up and take a sip;
    // voxelMesh reuses the shared unit geometry, so nothing extra to dispose.
    const mug = new THREE.Group();
    mug.position.set(-4 * UNIT, 16 * UNIT, -11 * UNIT);
    mug.add(voxelMesh(mat('mug'), -1, 0, -1, 2, 3, 2));
    mug.add(voxelMesh(mat('coffee'), 0, 3, 0, 1, 1, 1));
    mug.add(voxelMesh(mat('mug'), 2, 1, 0, 1, 2, 1)); // handle
    sceneGroup.add(mug);
    builder.box('paper', -3, 16, -15, 3, 1, 4); // notebook

    // ---- desk lamp ----
    builder.box('lampArm', -22, 16, -15, 3, 1, 3); // base
    builder.box('lampArm', -21, 17, -14, 1, 5, 1); // neck
    builder.box('lampShade', -22, 22, -15, 3, 3, 3); // shade
    const lampBulb = new THREE.Mesh(new THREE.BoxGeometry(UNIT, UNIT, UNIT), basic('lampGlow'));
    lampBulb.position.set(-20.5 * UNIT, 21.5 * UNIT, -13.5 * UNIT);
    sceneGroup.add(lampBulb);
    dispose.push(lampBulb.geometry);
    const lampLight = new THREE.PointLight(0xffc98a, 0, 6, 1.8);
    lampLight.position.set(-20.5 * UNIT, 23 * UNIT, -13.5 * UNIT);
    sceneGroup.add(lampLight);
    const monitorLight = new THREE.PointLight(0xbfd9ff, 0.2, 8, 1.8);
    monitorLight.position.set(-8 * UNIT, 22 * UNIT, -14 * UNIT);
    sceneGroup.add(monitorLight);

    // ---- office chair ----
    builder.box('darkSoft', -11, 9, -6, 4, 1, 4); // seat
    builder.box('darkSoft', -11, 10, -2, 4, 10, 1); // backrest
    builder.box('darkSoft', -12, 11, -6, 1, 1, 4); // left armrest
    builder.box('darkSoft', -5, 11, -6, 1, 1, 4); // right armrest
    builder.box('metalDark', -9, 0, -4, 1, 9, 1); // pole
    builder.box('metalDark', -12, 0, -6, 6, 1, 6); // base

    // ---- cables (thin runs behind the desk) ----
    builder.box('dark', -22, 3, -20, 18, 1, 1);
    builder.box('dark', -14, 3, -20, 1, 13, 1);

    // ---- router ----
    builder.box('router', -28, 0, -12, 4, 2, 4);
    builder.box('router', -27, 2, -11, 1, 4, 1); // antennas
    builder.box('router', -25, 2, -11, 1, 4, 1);
    const routerLeds: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i += 1) {
        const led = new THREE.Mesh(
            new THREE.BoxGeometry(UNIT, UNIT, UNIT),
            basic(i === 2 ? 'routerLedAmber' : 'routerLed'),
        );
        led.position.set((-27 + i) * UNIT, 1.5 * UNIT, -8.4 * UNIT);
        sceneGroup.add(led);
        dispose.push(led.geometry);
        routerLeds.push(led);
    }

    // ---- bed: single 90 x 200 cm (18 x 40 units) ----
    builder.box('bedFrame', 8, 0, -20, 18, 4, 40);
    // Bedding lives in its own group so the green mattress can breathe gently
    // in the render loop. voxelMesh reuses the shared unit geometry, so the
    // batched frame stays put and there is no per-piece geometry to dispose.
    const bedding = new THREE.Group();
    bedding.add(voxelMesh(mat('mattress'), 8, 4, -20, 18, 3, 40));
    bedding.add(voxelMesh(mat('blanket'), 8, 7, -11, 18, 2, 29));
    bedding.add(voxelMesh(mat('pillow'), 8, 7, -20, 8, 2, 9));
    bedding.add(voxelMesh(mat('pillow'), 18, 7, -20, 8, 2, 9));
    sceneGroup.add(bedding);

    // ---- bedside table + technical books ----
    builder.box('woodLight', 27, 6, -15, 4, 1, 4);
    builder.box('woodDark', 27, 0, -15, 1, 6, 1);
    builder.box('woodDark', 30, 0, -15, 1, 6, 1);
    builder.box('bookRed', 27, 7, -14, 3, 1, 3);
    builder.box('bookBlue', 27, 8, -14, 3, 1, 3);
    builder.box('bookGreen', 27, 9, -14, 3, 1, 3);
    addInteractive({ id: 'books', label: 'Experience', target: '#experience', x: 26, y: 7, z: -15, w: 4, h: 3, d: 4 });

    // ---- bookshelf ----
    builder.box('woodDark', -28, 0, -4, 1, 20, 12); // back
    builder.box('woodDark', -28, 0, -4, 5, 20, 1); // left side
    builder.box('woodDark', -28, 0, 7, 5, 20, 1); // right side
    builder.box('woodMid', -28, 6, -4, 5, 1, 12); // shelf
    builder.box('woodMid', -28, 13, -4, 5, 1, 12);
    builder.box('woodMid', -28, 19, -4, 5, 1, 12);
    const bookColors = ['bookRed', 'bookBlue', 'bookGreen', 'bookBeige', 'bookGray', 'bookPurple', 'bookTeal'];
    let z = -3;
    bookColors.forEach((color, i) => {
        builder.box(color, -26, 7, z, 2, 5 - (i % 3), 1);
        z += 1;
    });
    z = -3;
    bookColors.slice().reverse().forEach((color, i) => {
        builder.box(color, -26, 14, z, 2, 4 - (i % 2), 1);
        z += 1;
    });
    addInteractive({ id: 'shelf', label: 'Education', target: '#education', x: -28, y: 0, z: -4, w: 5, h: 20, d: 12 });

    // ---- whiteboard ----
    builder.box('pictureFrame', -28, 6, -4, 1, 10, 10);
    const whiteboardMat = new THREE.MeshBasicMaterial({ map: whiteboardTex });
    const whiteboard = new THREE.Mesh(new THREE.PlaneGeometry(8 * UNIT, 8 * UNIT), whiteboardMat);
    whiteboard.rotation.y = Math.PI / 2;
    whiteboard.position.set(-26.7 * UNIT, 11 * UNIT, 1 * UNIT);
    sceneGroup.add(whiteboard);
    dispose.push(whiteboardMat, whiteboard.geometry);
    addInteractive({ id: 'whiteboard', label: 'Skills', target: '#skills', x: -28, y: 6, z: -4, w: 2, h: 10, d: 10 });

    // ---- wall clock ----
    builder.box('clockBody', -8, 16, -21, 8, 8, 1);
    builder.box('clockFace', -7, 17, -20, 6, 6, 1);
    const clock = new THREE.Group();
    clock.position.set(-4 * UNIT, 20 * UNIT, -19.6 * UNIT);
    const minuteHand = new THREE.Group();
    minuteHand.add(voxelMesh(mat('clockHand'), -0.5, 0, -0.5, 1, 3, 1));
    const hourHand = new THREE.Group();
    hourHand.add(voxelMesh(mat('clockHand'), -0.5, 0, -0.5, 1, 2, 1));
    clock.add(minuteHand, hourHand);
    sceneGroup.add(clock);

    // ---- wall art ----
    builder.box('pictureFrame', -12, 14, -21, 4, 5, 1);
    builder.box('picture', -11, 15, -20.5, 2, 3, 1);
    builder.box('pictureFrame', -6, 14, -21, 4, 5, 1);
    builder.box('picture', -5, 15, -20.5, 2, 3, 1);

    // ---- plants ----
    builder.box('plantPot', -26, 20, -2, 3, 3, 3); // on bookshelf top
    builder.box('plantGreenDark', -25, 23, -1, 5, 3, 5);
    builder.box('plantGreen', -24, 26, 0, 3, 2, 3);
    builder.box('plantPot', 24, 0, 20, 3, 3, 3); // floor plant at the foot of the bed
    builder.box('plantGreenDark', 24, 3, 20, 3, 3, 3);
    builder.box('plantGreenLight', 24, 6, 20, 1, 3, 1);
    builder.box('plantGreen', 25, 8, 21, 3, 1, 3);

    // ---- headphones (resting on the desk, mapped to contact) ----
    builder.box('headphones', 0, 17, -16, 3, 1, 2);
    builder.box('headphonesCup', 0, 16, -15, 1, 2, 1);
    builder.box('headphonesCup', 2, 16, -15, 1, 2, 1);
    addInteractive({ id: 'headphones', label: 'Contact', target: '#contact', x: 0, y: 16, z: -16, w: 3, h: 3, d: 2 });

    // ---- soft contact shadows ----
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    dispose.push(shadowMat);
    const addShadow = (cx: number, cz: number, w: number, d: number): void => {
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w * UNIT, d * UNIT), shadowMat);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.set(cx * UNIT, 0.03, cz * UNIT);
        shadow.renderOrder = 2;
        sceneGroup.add(shadow);
        dispose.push(shadow.geometry);
    };
    addShadow(-11, -14, 28, 13); // desk
    addShadow(-9, -4, 16, 14); // chair + character
    addShadow(17, 0, 24, 44); // bed (90 x 200 cm)
    addShadow(-26, 2, 8, 16); // bookshelf
    addShadow(27, -13, 8, 8); // bedside table

    // ---- character ----
    buildCharacter({ mat, builder, addInteractive, animated, sceneGroup, mug });

    // ---- terminal cursor (blinking) ----
    const cursor = new THREE.Mesh(
        new THREE.BoxGeometry(0.5 * UNIT, 1.0 * UNIT, 0.4 * UNIT),
        new THREE.MeshBasicMaterial({ color: 0xe6e6ea }),
    );
    cursor.position.set(-2.4 * UNIT, 21.2 * UNIT, -17.4 * UNIT);
    sceneGroup.add(cursor);
    dispose.push(cursor.geometry, cursor.material);

    // ---- steam (animated above the mug) ----
    const steam: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
    for (let i = 0; i < 3; i += 1) {
        const puff = new THREE.Mesh(
            new THREE.BoxGeometry(UNIT, UNIT, UNIT),
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }),
        );
        puff.position.set((-4 + i * 0.6) * UNIT, (20 + i * 1.2) * UNIT, -11 * UNIT);
        sceneGroup.add(puff);
        dispose.push(puff.geometry, puff.material);
        steam.push(puff);
    }

    // ---- batch all static voxels ----
    builder.build(sceneGroup);

    // Flush the scene bounding box so the controller can frame the camera.
    sceneGroup.updateMatrixWorld(true);

    return {
        codeScreens: [{ material: codeScreen.material as THREE.MeshBasicMaterial, textures: codeTextures }],
        bedding,
        mug,
        cursor,
        steam,
        routerLeds,
        clock: { minuteHand, hourHand },
        lampLight,
        monitorLight,
        skyDay: { mesh: sky, material: skyMat },
        skyNight: { mesh: skyNight, material: skyNightMat },
        sun: { mesh: sun, material: sunMat },
        moon: { mesh: moon, material: moonMat },
    };
}
