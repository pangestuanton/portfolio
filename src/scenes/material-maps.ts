import * as THREE from 'three';

export interface MaterialEntry<T extends THREE.Material> {
    key: string;
    material: T;
}

// Shared Lambert/Basic material maps keyed by palette color. Each color key
// resolves once; both scenes reuse this to avoid duplicating a material for the
// same palette entry. The returned mat/basicMat helpers feed the builder,
// while the maps themselves let controllers sync theme colors and dispose.
export function createMaterialMaps(colorFor: (key: string, dark: boolean) => number) {
    const lambert = new Map<string, MaterialEntry<THREE.MeshLambertMaterial>>();
    const basic = new Map<string, MaterialEntry<THREE.MeshBasicMaterial>>();

    const mat = (key: string): THREE.MeshLambertMaterial => {
        let entry = lambert.get(key);
        if (!entry) {
            entry = { key, material: new THREE.MeshLambertMaterial({ color: colorFor(key, false) }) };
            lambert.set(key, entry);
        }
        return entry.material;
    };

    const basicMat = (key: string): THREE.MeshBasicMaterial => {
        let entry = basic.get(key);
        if (!entry) {
            entry = { key, material: new THREE.MeshBasicMaterial({ color: colorFor(key, false) }) };
            basic.set(key, entry);
        }
        return entry.material;
    };

    return { lambert, basic, mat, basicMat };
}
