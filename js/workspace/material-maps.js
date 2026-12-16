import * as THREE from 'three';

// Shared Lambert/Basic material maps keyed by palette color. Each color key
// resolves once; both scenes reuse this to avoid duplicating a material for
// the same palette entry. The returned mat/basicMat helpers feed the builder,
// while the maps themselves let controllers sync theme colors and dispose.
/** @param {(key: string, dark: boolean) => number} colorFor */
export function createMaterialMaps(colorFor) {
    /** @type {Map<string, {key: string, material: THREE.MeshLambertMaterial}>} */
    const lambert = new Map();
    /** @type {Map<string, {key: string, material: THREE.MeshBasicMaterial}>} */
    const basic = new Map();
    /** @param {string} key */
    const mat = (key) => {
        if (!lambert.has(key)) lambert.set(key, { key, material: new THREE.MeshLambertMaterial({ color: colorFor(key, false) }) });
        return /** @type {{material: THREE.MeshLambertMaterial}} */ (lambert.get(key)).material;
    };
    /** @param {string} key */
    const basicMat = (key) => {
        if (!basic.has(key)) basic.set(key, { key, material: new THREE.MeshBasicMaterial({ color: colorFor(key, false) }) });
        return /** @type {{material: THREE.MeshBasicMaterial}} */ (basic.get(key)).material;
    };
    return { lambert, basic, mat, basicMat };
}
