import * as THREE from 'three';
import { UNIT, voxelMesh, type VoxelBuilder } from '../voxel';

export interface StudyCharacters {
    heads: THREE.Group[];
    forearms: THREE.Group[];
}

export interface StudyCharactersContext {
    builder: VoxelBuilder;
    mat: (key: string) => THREE.MeshLambertMaterial;
    animated: Partial<StudyCharacters>;
    sceneGroup: THREE.Group;
}

interface FigureOptions {
    clothing: string;
    bottom: string;
    skin: string;
    hairMode: 'hijab' | 'curly';
}

// Builds the two seated voxel students. Anton: curly black hair, terracotta
// tee, dark pants. Aura: black hijab with a small face opening, dusty-blue
// floral blouse, dark skirt. Static body voxels go into the shared batch via
// builder; heads and forearms are small groups so typing/head sway can animate.
export function buildStudyCharacters(ctx: StudyCharactersContext): void {
    const { builder, mat, animated, sceneGroup } = ctx;
    const heads: THREE.Group[] = [];
    const forearms: THREE.Group[] = [];

    const box = (key: string, x: number, y: number, z: number, w: number, h: number, d: number): void => {
        builder.box(key, x, y, z, w, h, d);
    };

    const seatedFigure = (cx: number, cz: number, { clothing, bottom, skin, hairMode }: FigureOptions): void => {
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
        const add = (key: string, lx: number, ly: number, lz: number, w = 1, h = 1, d = 1): THREE.Mesh => {
            const mesh = voxelMesh(mat(key), lx, ly, lz, w, h, d);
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
            add('skinShadow', -1, 1, -3, 2, 1, 1);
        }
        sceneGroup.add(head);
        heads.push(head);

        // forearm groups (animated typing)
        for (const side of [-1, 1]) {
            const arm = new THREE.Group();
            arm.position.set((cx + 3 * side) * UNIT, 20 * UNIT, cz * UNIT);
            // upper arm sleeve
            arm.add(voxelMesh(mat(clothing), Math.min(0, side), -2, -1, 2, 2, 2));
            arm.add(voxelMesh(mat(clothing === 'auraBlouse' ? 'auraSkirt' : 'skin'), Math.min(0, side), -5, -1, 2, 3, 2));
            const elbow = new THREE.Group();
            elbow.position.set(side * UNIT, -5 * UNIT, 0);
            elbow.add(voxelMesh(mat(skin), -1, 1, -8, 2, 2, 8));
            elbow.add(voxelMesh(mat(skin), -1, 2, -9, 2, 2, 2));
            arm.add(elbow);
            forearms.push(elbow);
            sceneGroup.add(arm);
        }
    };

    seatedFigure(-6, -6, { clothing: 'antonShirt', bottom: 'antonPants', skin: 'skin', hairMode: 'curly' });
    seatedFigure(6, -6, { clothing: 'auraBlouse', bottom: 'auraSkirt', skin: 'skin', hairMode: 'hijab' });

    animated.heads = heads;
    animated.forearms = forearms;
}
