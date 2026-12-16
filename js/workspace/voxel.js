import * as THREE from 'three';

// A single voxel unit in world space. Everything is placed on an integer
// grid measured in these units so objects keep a consistent, crisp voxel
// proportion. 1 unit = 5 cm, so a 20-unit-wide desk is 1 meter wide.
export const UNIT = 0.05;

/** @type {THREE.BoxGeometry | null} */
let sharedBox = null;
/** @param {typeof import('three')} THREE @returns {THREE.BoxGeometry} */
export function unitBox(THREE) {
    if (!sharedBox) sharedBox = new THREE.BoxGeometry(UNIT, UNIT, UNIT);
    return sharedBox;
}

// World-space center of a voxel whose grid corner is (x, y, z) and whose
// size is (w, h, d) voxel units. Written into `target` when given.
/**
 * @param {number} x @param {number} y @param {number} z
 * @param {number} w @param {number} h @param {number} d
 * @param {THREE.Vector3} [target]
 * @returns {THREE.Vector3}
 */
export function centerOf(x, y, z, w, h, d, target = new THREE.Vector3()) {
    return target.set((x + w / 2) * UNIT, (y + h / 2) * UNIT, (z + d / 2) * UNIT);
}

// A single animated/interactive voxel mesh sharing the global unit geometry.
/**
 * @param {typeof import('three')} THREE
 * @param {THREE.Material} material
 * @param {number} x @param {number} y @param {number} z
 * @param {number} [w] @param {number} [h] @param {number} [d]
 * @returns {THREE.Mesh}
 */
export function voxelMesh(THREE, material, x, y, z, w = 1, h = 1, d = 1) {
    const mesh = new THREE.Mesh(unitBox(THREE), material);
    centerOf(x, y, z, w, h, d, mesh.position);
    mesh.scale.set(w, h, d);
    return mesh;
}

// A Box3 in world space from voxel grid coordinates.
/**
 * @param {number} x @param {number} y @param {number} z
 * @param {number} w @param {number} h @param {number} d
 * @returns {THREE.Box3}
 */
export function voxelBox3(x, y, z, w, h, d) {
    return new THREE.Box3(
        new THREE.Vector3(x * UNIT, y * UNIT, z * UNIT),
        new THREE.Vector3((x + w) * UNIT, (y + h) * UNIT, (z + d) * UNIT),
    );
}

// Batches many static voxels into one InstancedMesh per color key. This keeps
// the bulk of the room to roughly one draw call per distinct color instead of
// one draw call per voxel. `materialFor` resolves a color key to a shared
// material so the same palette color is never duplicated.
export class VoxelBuilder {
    /**
     * @param {typeof import('three')} THREE
     * @param {(key: string) => THREE.Material} materialFor
     */
    constructor(THREE, materialFor) {
        this.THREE = THREE;
        this.materialFor = materialFor;
        /** @type {{key: string, x: number, y: number, z: number, w: number, h: number, d: number}[]} */
        this.items = [];
    }

    /**
     * @param {string} key
     * @param {number} x @param {number} y @param {number} z
     * @param {number} [w] @param {number} [h] @param {number} [d]
     */
    add(key, x, y, z, w = 1, h = 1, d = 1) {
        this.items.push({ key, x, y, z, w, h, d });
        return this;
    }

    /**
     * @param {string} key
     * @param {number} x @param {number} y @param {number} z
     * @param {number} w @param {number} h @param {number} d
     */
    box(key, x, y, z, w, h, d) {
        return this.add(key, x, y, z, w, h, d);
    }

    /** @param {THREE.Object3D} parent @returns {THREE.InstancedMesh[]} */
    build(parent) {
        const THREE = this.THREE;
        /** @type {Map<string, {key: string, x: number, y: number, z: number, w: number, h: number, d: number}[]>} */
        const byKey = new Map();
        for (const item of this.items) {
            if (!byKey.has(item.key)) byKey.set(item.key, []);
            /** @type {{key: string, x: number, y: number, z: number, w: number, h: number, d: number}[]} */ (byKey.get(item.key)).push(item);
        }

        const meshes = [];
        const matrix = new THREE.Matrix4();
        const position = new THREE.Vector3();
        const scale = new THREE.Vector3();
        const quaternion = new THREE.Quaternion();

        for (const [key, items] of byKey) {
            const mesh = new THREE.InstancedMesh(unitBox(THREE), this.materialFor(key), items.length);
            items.forEach((item, index) => {
                centerOf(item.x, item.y, item.z, item.w, item.h, item.d, position);
                scale.set(item.w, item.h, item.d);
                matrix.compose(position, quaternion, scale);
                mesh.setMatrixAt(index, matrix);
            });
            mesh.instanceMatrix.needsUpdate = true;
            mesh.computeBoundingSphere();
            mesh.name = `voxels:${key}`;
            parent.add(mesh);
            meshes.push(mesh);
        }
        return meshes;
    }
}
