import * as THREE from 'three';
import { UNIT, voxelMesh } from '../../js/workspace/voxel.js';

// Builds the two seated voxel students. Anton: curly black hair, terracotta
// tee, dark pants. Aura: black hijab with a small face opening, dusty-blue
// floral blouse, dark skirt. Static body voxels go into the shared batch via
// ctx.box; heads and forearms are small groups so typing/head sway can animate.
/**
 * @typedef {Object} StudyCharacters
 * @property {import('three').Group[]} [heads]
 * @property {import('three').Group[]} [forearms]
 */
/**
 * @typedef {Object} StudyCharactersContext
 * @property {(key: string, x: number, y: number, z: number, w: number, h: number, d: number) => void} box
 * @property {(key: string) => import('three').Material} mat
 * @property {Partial<StudyCharacters>} animated
 * @property {import('three').Object3D} sceneGroup
 */
/**
 * @param {StudyCharactersContext} ctx
 */
export function buildStudyCharacters(ctx) {
    const { box, mat, animated, sceneGroup } = ctx;
    /** @type {import('three').Group[]} */
    const heads = [];
    /** @type {import('three').Group[]} */
    const forearms = [];

    /**
     * @param {number} cx
     * @param {number} cz
     * @param {{clothing: string, bottom: string, skin: string, hairMode: 'hijab' | 'curly'}} options
     */
    const seatedFigure = (cx, cz, { clothing, bottom, skin, hairMode }) => {
        // pelvis + torso
        box(bottom, cx - 3, 9, cz - 2, 6, 3, 4);
        box(clothing, cx - 3, 12, cz - 2, 6, 9, 4);
        // thighs forward, shins down, shoes
        box(bottom, cx - 3, 9, cz - 6, 3, 3, 5);
        box(bottom, cx + 1, 9, cz - 6, 3, 3, 5);
        box(bottom, cx - 3, 0, cz - 6, 3, 9, 3);
        box(bottom, cx + 1, 0, cz - 6, 3, 9, 3);
        box('shoe', cx - 3, 0, cz - 8, 3, 2, 4);
        box('shoe', cx + 1, 0, cz - 8, 3, 2, 4);

        // head group (animated)
        const head = new THREE.Group();
        head.position.set(cx * UNIT, 21 * UNIT, cz * UNIT);
        const add = (/** @type {string} */ key, /** @type {number} */ lx, /** @type {number} */ ly, /** @type {number} */ lz, /** @type {number} */ w = 1, /** @type {number} */ h = 1, /** @type {number} */ d = 1) => {
            const mesh = voxelMesh(THREE, mat(key), lx, ly, lz, w, h, d);
            head.add(mesh);
            return mesh;
        };
        if (hairMode === 'hijab') {
            // face block first, then the hijab frames around it (sides, top,
            // back and under-chin drape) so the face reads clearly from the
            // front and three-quarter views.
            add('skin', -2, 0, -2, 5, 5, 5);
            add('hijab', -3, 0, -1, 1, 7, 5); // left side drape
            add('hijab', 3, 0, -1, 1, 7, 5); // right side drape
            add('hijabSoft', -3, 5, -3, 7, 2, 7); // top cap
            add('hijab', -2, 1, 2, 5, 4, 1); // back drape
            add('hijab', -2, -1, -3, 5, 1, 2); // under-chin drape
            add('black', -2, 3, -3, 1, 1, 1);
            add('black', 1, 3, -3, 1, 1, 1);
        } else {
            add(skin, -2, 0, -2, 5, 5, 5);
            add('hair', -2, 3, -2, 5, 2, 5);
            add('hair', -2, 5, -2, 5, 1, 5);
            add('hair', -3, 1, -1, 1, 3, 3);
            add('hair', 3, 1, -1, 1, 3, 3);
            add('hair', -2, 1, 2, 5, 3, 1);
            add('hairShine', -1, 6, -1, 1, 1, 1);
            add('hairShine', 1, 6, -2, 1, 1, 1);
            add('hairShine', 0, 5, 2, 2, 1, 1);
            add('black', -2, 3, -3, 1, 1, 1);
            add('black', 1, 3, -3, 1, 1, 1);
            add(skin === 'skin' ? 'skinShadow' : 'skinShadow', -1, 1, -3, 2, 1, 1);
        }
        sceneGroup.add(head);
        heads.push(head);

        // forearm groups (animated typing)
        const arms = [];
        for (const side of [-1, 1]) {
            const arm = new THREE.Group();
            arm.position.set((cx + 3 * side) * UNIT, 20 * UNIT, cz * UNIT);
            // upper arm sleeve
            arm.add(voxelMesh(THREE, mat(clothing), Math.min(0, side), -2, -1, 2, 2, 2));
            arm.add(voxelMesh(THREE, mat(clothing === 'auraBlouse' ? 'auraSkirt' : 'skin'), Math.min(0, side), -5, -1, 2, 3, 2));
            const elbow = new THREE.Group();
            elbow.position.set(side * UNIT, -5 * UNIT, 0);
            elbow.add(voxelMesh(THREE, mat(skin), -1, 1, -8, 2, 2, 8));
            elbow.add(voxelMesh(THREE, mat(skin), -1, 2, -9, 2, 2, 2));
            arm.add(elbow);
            arms.push(elbow);
            sceneGroup.add(arm);
        }
        forearms.push(...arms);
    };

    seatedFigure(-6, -6, { clothing: 'antonShirt', bottom: 'antonPants', skin: 'skin', hairMode: 'curly' });
    seatedFigure(6, -6, { clothing: 'auraBlouse', bottom: 'auraSkirt', skin: 'skin', hairMode: 'hijab' });

    animated.heads = heads;
    animated.forearms = forearms;
}
