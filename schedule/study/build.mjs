import * as THREE from 'three';
import { UNIT, VoxelBuilder, voxelMesh } from '../../js/workspace/voxel.js';
import { makeCardsTexture, makeLoveTexture, makeNotebookTexture, makePaperTexture, makeShadowTexture, makeWoodTexture } from './textures.mjs';
import { buildStudyCharacters } from './characters.mjs';

/**
 * @typedef {Object} StudySceneContext
 * @property {typeof import('three')} THREE
 * @property {(key: string) => import('three').MeshLambertMaterial} mat
 * @property {(key: string) => import('three').MeshBasicMaterial} basic
 * @property {import('three').Group} sceneGroup
 * @property {Array<{dispose?: () => void}>} disposeList
 * @property {Partial<import('./characters.mjs').StudyCharacters>} animated
 */
/**
 * @typedef {Object} StudySceneRefs
 * @property {import('three').Mesh[]} cursors
 * @property {import('three').Mesh<import('three').BufferGeometry, import('three').MeshBasicMaterial>[]} steam
 * @property {{minuteHand: import('three').Group, hourHand: import('three').Group}} clock
 * @property {import('three').PointLight} lampLight
 */

// Builds the cozy two-person study diorama. Static voxels are batched through
// one VoxelBuilder; animated pieces (heads, forearms, cursors, steam, LEDs,
// the wall clock) are returned for the controller to animate.
/** @param {StudySceneContext} ctx @returns {StudySceneRefs} */
export function buildStudyScene(ctx) {
    const { mat, basic, sceneGroup, disposeList, animated } = ctx;
    const builder = new VoxelBuilder(THREE, mat);
    /**
     * @param {string} key
     * @param {number} x @param {number} y @param {number} z
     * @param {number} w @param {number} h @param {number} d
     */
    const box = (key, x, y, z, w, h, d) => builder.box(key, x, y, z, w, h, d);

    const woodTex = makeWoodTexture();
    const paperTex = makePaperTexture();
    const cardsTex = makeCardsTexture();
    const notebookTex = makeNotebookTexture();
    const shadowTex = makeShadowTexture();
    const loveTex = makeLoveTexture();
    disposeList.push(woodTex, paperTex, cardsTex, notebookTex, shadowTex, loveTex);

    // ---- platform + floor ----
    box('platform', -27, -2, -21, 54, 2, 42);
    box('platformDark', -28, -2, -22, 56, 1, 44);
    const floorMat = new THREE.MeshLambertMaterial({ map: woodTex });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(52 * UNIT, 40 * UNIT), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.02, 0);
    floor.name = 'study-floor';
    sceneGroup.add(floor);
    disposeList.push(floorMat, floor.geometry);

    // ---- walls: back with a window opening, left wall ----
    box('wallA', -27, 0, -21, 32, 26, 2); // back-left of window
    box('wallA', 21, 0, -21, 6, 26, 2); // back-right of window
    box('wallA', 5, 0, -21, 16, 7, 2); // below window
    box('wallA', 5, 23, -21, 16, 3, 2); // above window
    box('wallB', -27, 0, -21, 2, 26, 42); // left wall
    box('wallTrim', -25, 0, -19, 52, 2, 1);
    box('wallTrim', -25, 0, -19, 1, 2, 38);

    // ---- wall lettering: "Anton <heart> Viona" on the back wall ----
    box('dark', -17, 21, -19, 22, 4, 1); // plaque backing
    const loveMat = new THREE.MeshBasicMaterial({ map: loveTex, transparent: true });
    const wallText = new THREE.Mesh(new THREE.PlaneGeometry(20 * UNIT, 5 * UNIT), loveMat);
    wallText.position.set(-6 * UNIT, 23 * UNIT, -17.8 * UNIT);
    sceneGroup.add(wallText);
    disposeList.push(loveMat, wallText.geometry);

    // ---- window ----
    const skyMat = basic('skyDay');
    const sky = new THREE.Mesh(new THREE.BoxGeometry(16 * UNIT, 16 * UNIT, 2 * UNIT), skyMat);
    sky.position.set(13 * UNIT, 15 * UNIT, -20 * UNIT);
    sceneGroup.add(sky);
    disposeList.push(sky.geometry);
    box('windowFrame', 4, 6, -20, 18, 18, 1);
    box('windowFrame', 12, 7, -20, 2, 16, 1);
    box('windowFrame', 5, 14, -20, 16, 2, 1);
    const sunMat = basic('sun');
    const sun = new THREE.Mesh(new THREE.BoxGeometry(2 * UNIT, 2 * UNIT, 1 * UNIT), sunMat);
    sun.position.set(8 * UNIT, 18 * UNIT, -19.4 * UNIT);
    sceneGroup.add(sun);
    disposeList.push(sun.geometry);

    // ---- shared desk ----
    box('woodLight', -20, 14, -17, 40, 1, 10); // tabletop
    box('woodDark', -20, 0, -16, 1, 14, 9); // left leg
    box('woodDark', 19, 0, -16, 1, 14, 9); // right leg
    box('woodDark', -20, 0, -17, 40, 14, 1); // back panel

    // ---- lamp (between the two laptops) ----
    box('dark', -3, 15, -14, 3, 1, 3); // base
    box('dark', -2, 16, -13, 1, 4, 1); // neck
    box('woodVeryDark', -3, 20, -14, 3, 2, 3); // shade
    const lampBulb = new THREE.Mesh(new THREE.BoxGeometry(1 * UNIT, 1 * UNIT, 1 * UNIT), basic('lampGlow'));
    lampBulb.position.set(-1.5 * UNIT, 20 * UNIT, -12.5 * UNIT);
    sceneGroup.add(lampBulb);
    disposeList.push(lampBulb.geometry);
    const lampLight = new THREE.PointLight(0xffc98a, 0, 5, 1.8);
    lampLight.position.set(-1.5 * UNIT, 21 * UNIT, -11.5 * UNIT);
    sceneGroup.add(lampLight);

    // ---- screens ----
    /** @param {import('three').Texture} tex */
    const screenMaterial = (tex) => {
        const material = new THREE.MeshBasicMaterial({ map: tex });
        disposeList.push(material);
        return material;
    };
    /**
     * @param {import('three').Texture} tex
     * @param {number} cx @param {number} cy @param {number} cz
     * @param {number} w @param {number} h
     */
    const addScreen = (tex, cx, cy, cz, w, h) => {
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(w * UNIT, h * UNIT), screenMaterial(tex));
        plane.position.set(cx * UNIT, cy * UNIT, cz * UNIT);
        plane.name = 'study-screen';
        sceneGroup.add(plane);
        disposeList.push(plane.geometry);
        return plane;
    };

    // Anton's laptop (left): paper document.
    box('metalDark', -13, 15, -16, 8, 1, 5);
    box('screenBezel', -13, 16, -16, 8, 6, 1);
    addScreen(paperTex, -9, 19, -14.7, 6, 4);

    // Aura's laptop (right): flashcards.
    box('metalDark', 5, 15, -16, 8, 1, 5);
    box('screenBezel', 5, 16, -16, 8, 6, 1);
    addScreen(cardsTex, 9, 19, -14.7, 6, 4);

    // ---- keyboards, stationery, mugs, notebooks ----
    // Anton keyboard
    box('keyboardBase', -9, 15, -11, 6, 1, 3);
    box('keyboardKey', -8, 16, -10, 4, 1, 2);
    box('dark', -1, 15, -10, 2, 1, 2); // mouse
    // Aura keyboard
    box('keyboardBase', 3, 15, -11, 6, 1, 3);
    box('keyboardKey', 4, 16, -10, 4, 1, 2);
    box('dark', 10, 15, -10, 2, 1, 2); // mouse

    // Anton mug (coffee)
    box('mugAnton', -12, 15, -12, 2, 3, 2);
    box('coffee', -11, 18, -11, 1, 1, 1);
    box('mugAnton', -10, 16, -11, 1, 2, 1);
    // Aura mug (tea)
    box('mugAura', 11, 15, -12, 2, 3, 2);
    box('tea', 12, 18, -11, 1, 1, 1);
    box('mugAura', 13, 16, -11, 1, 2, 1);

    // notebooks (paper stack + floral cover), pencils, sticky notes
    box('paper', -14, 15, -13, 4, 1, 3);
    box('noteBlue', -13, 16, -12, 2, 1, 2);
    const floral = new THREE.Mesh(
        new THREE.BoxGeometry(3 * UNIT, 1 * UNIT, 4 * UNIT),
        new THREE.MeshLambertMaterial({ map: notebookTex }),
    );
    floral.position.set(14 * UNIT, 15.5 * UNIT, -13 * UNIT);
    sceneGroup.add(floral);
    disposeList.push(floral.material, floral.geometry);
    box('pencil', -4, 15, -12, 1, 1, 3);
    box('pencil', 2, 15, -12, 1, 1, 3);
    box('noteSage', -2, 15, -9, 2, 1, 2);
    box('noteRose', 0, 15, -9, 2, 1, 2);

    // ---- two chairs ----
    /** @param {number} cx @param {string} key */
    const chair = (cx, key) => {
        box(key, cx - 2, 8, -8, 4, 1, 4); // seat
        box(key, cx - 2, 9, -4, 4, 9, 1); // backrest
        box('metalDark', cx, 0, -6, 1, 8, 1); // pole
        box('metalDark', cx - 3, 0, -8, 6, 1, 6); // base
    };
    chair(-6, 'chairAnton');
    chair(6, 'chairAura');

    // ---- wall clock ----
    box('clockBody', -22, 18, -19, 6, 6, 1);
    box('clockFace', -21, 19, -18, 4, 4, 1);
    const clock = new THREE.Group();
    clock.position.set(-19 * UNIT, 21 * UNIT, -17.6 * UNIT);
    const minuteHand = new THREE.Group();
    minuteHand.add(voxelMesh(THREE, mat('clockHand'), -0.5, 0, -0.5, 1, 2, 1));
    const hourHand = new THREE.Group();
    hourHand.add(voxelMesh(THREE, mat('clockHand'), -0.5, 0, -0.5, 1, 2, 1));
    clock.add(minuteHand, hourHand);
    sceneGroup.add(clock);

    // ---- bookshelf on the left wall ----
    box('woodDark', -24, 0, -2, 1, 18, 10); // back
    box('woodDark', -24, 0, -2, 4, 18, 1); // left side
    box('woodDark', -24, 0, 7, 4, 18, 1); // right side
    box('woodMid', -24, 5, -2, 4, 1, 10);
    box('woodMid', -24, 11, -2, 4, 1, 10);
    box('woodMid', -24, 17, -2, 4, 1, 10);
    const bookColors = ['bookRed', 'bookBlue', 'bookGreen', 'bookBeige', 'bookGray', 'bookPurple', 'bookTeal'];
    let z = -1;
    bookColors.forEach((color, i) => {
        box(color, -22, 6, z, 2, 4 - (i % 3), 1);
        z += 1;
    });
    z = -1;
    bookColors.slice().reverse().forEach((color, i) => {
        box(color, -22, 12, z, 2, 4 - (i % 2), 1);
        z += 1;
    });

    // ---- plants ----
    box('plantPot', -22, 18, -1, 3, 2, 3); // on the shelf top
    box('plantGreenDark', -21, 20, 0, 5, 2, 5);
    box('plantGreen', -20, 22, 1, 3, 1, 3);
    box('plantPot', -23, 0, 14, 3, 3, 3); // floor plant by the left wall
    box('plantGreenDark', -23, 3, 14, 3, 3, 3);
    box('plantGreenLight', -23, 6, 14, 1, 3, 1);
    box('plantGreen', -22, 8, 15, 3, 1, 3);
    box('plantPot', 22, 0, 2, 3, 3, 3); // plant near the window corner
    box('plantGreenDark', 22, 3, 2, 3, 3, 3);
    box('plantGreen', 22, 6, 2, 2, 2, 2);

    // ---- characters ----
    buildStudyCharacters({ box, mat, animated, sceneGroup });

    // ---- blinking cursors on both laptops ----
    const cursorMat = new THREE.MeshBasicMaterial({ color: 0x33302c });
    const makeCursor = (/** @type {number} */ x) => {
        const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.4 * UNIT, 1.2 * UNIT, 0.4 * UNIT), cursorMat);
        cursor.position.set(x * UNIT, 19 * UNIT, -14.1 * UNIT);
        sceneGroup.add(cursor);
        disposeList.push(cursor.geometry);
        return cursor;
    };
    const cursors = [makeCursor(-11.5), makeCursor(6.5)];
    disposeList.push(cursorMat);

    // ---- steam above both mugs ----
    const steam = [];
    for (let i = 0; i < 2; i += 1) {
        const puff = new THREE.Mesh(
            new THREE.BoxGeometry(UNIT, UNIT, UNIT),
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }),
        );
        puff.position.set((i === 0 ? -11 : 12) * UNIT, (19 + i) * UNIT, -11 * UNIT);
        sceneGroup.add(puff);
        disposeList.push(puff.geometry, puff.material);
        steam.push(puff);
    }

    // ---- soft contact shadows ----
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    disposeList.push(shadowMat);
    /** @param {number} cx @param {number} cz @param {number} w @param {number} d */
    const addShadow = (cx, cz, w, d) => {
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w * UNIT, d * UNIT), shadowMat);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.set(cx * UNIT, 0.03, cz * UNIT);
        shadow.renderOrder = 2;
        sceneGroup.add(shadow);
        disposeList.push(shadow.geometry);
    };
    addShadow(0, -12, 44, 12); // desk
    addShadow(-6, -4, 12, 12); // Anton + chair
    addShadow(6, -4, 12, 12); // Aura + chair
    addShadow(-22, 2, 8, 14); // bookshelf
    addShadow(22, 2, 8, 8); // corner plant

    builder.build(sceneGroup);
    sceneGroup.updateMatrixWorld(true);

    return {
        cursors,
        steam,
        clock: { minuteHand, hourHand },
        lampLight,
    };
}
