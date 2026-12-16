import * as THREE from 'three';

// A single voxel unit in world space. Everything is placed on an integer grid
// measured in these units so objects keep a consistent, crisp voxel
// proportion. 1 unit = 5 cm, so a 20-unit-wide desk is 1 meter wide.
export const UNIT = 0.05;

let sharedBox: THREE.BoxGeometry | null = null;

export function unitBox(): THREE.BoxGeometry {
    if (!sharedBox) sharedBox = new THREE.BoxGeometry(UNIT, UNIT, UNIT);
    return sharedBox;
}

// World-space center of a voxel whose grid corner is (x, y, z) and whose
// size is (w, h, d) voxel units. Written into `target` when given.
export function centerOf(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    target: THREE.Vector3 = new THREE.Vector3(),
): THREE.Vector3 {
    return target.set((x + w / 2) * UNIT, (y + h / 2) * UNIT, (z + d / 2) * UNIT);
}

// A single animated/interactive voxel mesh sharing the global unit geometry.
export function voxelMesh(
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
): THREE.Mesh {
    const mesh = new THREE.Mesh(unitBox(), material);
    centerOf(x, y, z, w, h, d, mesh.position);
    mesh.scale.set(w, h, d);
    return mesh;
}

// A Box3 in world space from voxel grid coordinates.
export function voxelBox3(x: number, y: number, z: number, w: number, h: number, d: number): THREE.Box3 {
    return new THREE.Box3(
        new THREE.Vector3(x * UNIT, y * UNIT, z * UNIT),
        new THREE.Vector3((x + w) * UNIT, (y + h) * UNIT, (z + d) * UNIT),
    );
}

interface VoxelItem {
    key: string;
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    d: number;
}

// Batches many static voxels into one InstancedMesh per color key. This keeps
// the bulk of the room to roughly one draw call per distinct color instead of
// one draw call per voxel. `materialFor` resolves a color key to a shared
// material so the same palette color is never duplicated.
export class VoxelBuilder {
    private readonly items: VoxelItem[] = [];

    constructor(private readonly materialFor: (key: string) => THREE.Material) {}

    add(key: string, x: number, y: number, z: number, w = 1, h = 1, d = 1): this {
        this.items.push({ key, x, y, z, w, h, d });
        return this;
    }

    box(key: string, x: number, y: number, z: number, w: number, h: number, d: number): this {
        return this.add(key, x, y, z, w, h, d);
    }

    build(parent: THREE.Object3D): THREE.InstancedMesh[] {
        const byKey = new Map<string, VoxelItem[]>();
        for (const item of this.items) {
            const bucket = byKey.get(item.key);
            if (bucket) bucket.push(item);
            else byKey.set(item.key, [item]);
        }

        const meshes: THREE.InstancedMesh[] = [];
        const matrix = new THREE.Matrix4();
        const position = new THREE.Vector3();
        const scale = new THREE.Vector3();
        const quaternion = new THREE.Quaternion();

        for (const [key, items] of byKey) {
            const mesh = new THREE.InstancedMesh(unitBox(), this.materialFor(key), items.length);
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
