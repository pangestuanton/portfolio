import * as THREE from 'three';
import { UNIT, voxelMesh } from './voxel.js';

// A seated voxel developer with black curly hair and a casual flannel shirt.
// Static body voxels go into the shared instanced batch; the torso, head and
// arms are individual groups so they can animate subtly (breathing, typing,
// head glances, posture shifts). Torso, arms and head share one waist pivot
// so the upper body moves as a connected whole.
/**
 * @param {import('./build.js').SceneContext} ctx
 */
export function buildCharacter(ctx) {
    const { mat, addInteractive, animated } = ctx;
    const builder = /** @type {import('./voxel.js').VoxelBuilder} */ (ctx.builder);

    // Character sits on the chair, facing -Z (toward the monitors).
    const cx = -9;
    const cz = -4;

    // ---- static body (batched) ----
    /** @param {string} key @param {number} lx @param {number} ly @param {number} lz @param {number} w @param {number} h @param {number} d */
    const body = (key, lx, ly, lz, w, h, d) => builder.add(key, cx + lx, ly, cz + lz, w, h, d);

    // Pelvis / hips (pants) stay in the static batch; everything above the
    // waist rides on the pivot group below.
    body('pants', -3, 9, -2, 6, 3, 4);

    // ---- torso (animated waist pivot) ----
    const torso = new THREE.Group();
    torso.position.set(cx * UNIT, 12 * UNIT, cz * UNIT);
    /** @param {string} key @param {number} lx @param {number} ly @param {number} lz @param {number} [w] @param {number} [hh] @param {number} [d] */
    const t = (key, lx, ly, lz, w = 1, hh = 1, d = 1) => torso.add(voxelMesh(THREE, mat(key), lx, ly, lz, w, hh, d));
    // Torso: flannel shirt with plaid accents (grid Y now relative to the waist).
    t('shirt', -3, 0, -2, 6, 9, 4);
    t('shirtDark', -3, 1, -2, 6, 1, 4);
    t('shirtDark', -3, 5, -2, 6, 1, 4);
    t('shirtCheck', -1, 0, -2, 1, 9, 4);
    t('shirtCheck', 1, 3, -2, 1, 6, 4);
    // Neck.
    t('skin', -1, 9, -1, 2, 1, 2);
    ctx.sceneGroup.add(torso);
    // Thighs (seated, forward toward the desk).
    body('pants', -3, 9, -6, 3, 3, 5);
    body('pants', 1, 9, -6, 3, 3, 5);
    // Shins down to the floor.
    body('pants', -3, 0, -6, 3, 9, 3);
    body('pants', 1, 0, -6, 3, 9, 3);
    // Shoes.
    body('shoe', -3, 0, -8, 3, 2, 4);
    body('shoe', 1, 0, -8, 3, 2, 4);

    // ---- head (animated group, parented to the torso pivot) ----
    const head = new THREE.Group();
    head.position.set(0, 10 * UNIT, 0); // was grid Y 22; torso pivot sits at grid Y 12
    /** @param {string} key @param {number} lx @param {number} ly @param {number} lz @param {number} [w] @param {number} [hh] @param {number} [d] */
    const h = (key, lx, ly, lz, w = 1, hh = 1, d = 1) => head.add(voxelMesh(THREE, mat(key), lx, ly, lz, w, hh, d));
    // Skull.
    h('skin', -2, 0, -2, 5, 5, 5);
    // Curly hair: crown, sides, and back.
    h('hair', -2, 3, -2, 5, 2, 5);
    h('hair', -2, 5, -2, 5, 1, 5);
    h('hair', -3, 1, -1, 1, 3, 3);
    h('hair', 3, 1, -1, 1, 3, 3);
    h('hair', -2, 1, 2, 5, 3, 1);
    h('hairShine', -1, 6, -1, 1, 1, 1);
    h('hairShine', 1, 6, 0, 1, 1, 1);
    h('hairShine', 0, 5, 2, 2, 1, 1);
    // Face: eyes and a small mouth protrude one voxel in front (-Z).
    h('black', -2, 3, -3, 1, 1, 1);
    h('black', 1, 3, -3, 1, 1, 1);
    h('skinShadow', -1, 1, -3, 2, 1, 1);
    torso.add(head);

    // ---- arms (animated groups, parented to the torso pivot) ----
    const elbows = [];
    for (const side of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(3 * side * UNIT, 8 * UNIT, 0); // was grid (cx ± 3, 20, cz); pivot-relative now

        // Upper arm: shirt sleeve over skin, shoulder to elbow.
        arm.add(voxelMesh(THREE, mat('shirt'), Math.min(0, side), -2, -1, 2, 2, 2));
        arm.add(voxelMesh(THREE, mat('skin'), Math.min(0, side), -5, -1, 2, 3, 2));

        const elbow = new THREE.Group();
        elbow.position.set(side * UNIT, -5 * UNIT, 0);
        // Forearm extends toward the keyboard; hand rests on the keys.
        elbow.add(voxelMesh(THREE, mat('skin'), -1, 1, -8, 2, 2, 8));
        elbow.add(voxelMesh(THREE, mat('skin'), -1, 2, -9, 2, 2, 2));
        arm.add(elbow);
        elbows.push(elbow);
        torso.add(arm);
    }

    animated.character = { torso, head, elbows };

    // Whole-character hit area for "About".
    addInteractive({ id: 'character', label: 'About me', target: '#about', x: cx - 4, y: 0, z: cz - 8, w: 8, h: 28, d: 10 });
}
