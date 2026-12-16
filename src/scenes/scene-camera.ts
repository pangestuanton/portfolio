import * as THREE from 'three';

// Box3.setFromObject skips InstancedMesh instances, so each instance's exact
// axis-aligned box must be unioned in to frame the room correctly.
export function sceneBounds(group: THREE.Object3D): THREE.Box3 {
    const bounds = new THREE.Box3().setFromObject(group);
    const matrix = new THREE.Matrix4();
    const corner = new THREE.Vector3();
    group.traverse(obj => {
        const mesh = obj as THREE.InstancedMesh;
        if (!mesh.isInstancedMesh) return;
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        const box = mesh.geometry.boundingBox;
        if (!box) return;
        const { min, max } = box;
        for (let i = 0; i < mesh.count; i += 1) {
            mesh.getMatrixAt(i, matrix);
            for (let c = 0; c < 8; c += 1) {
                corner.set(
                    (c & 1) ? max.x : min.x,
                    (c & 2) ? max.y : min.y,
                    (c & 4) ? max.z : min.z,
                ).applyMatrix4(matrix);
                bounds.expandByPoint(corner);
            }
        }
    });
    return bounds;
}

export interface FrameOrthographicResult {
    homeTarget: THREE.Vector3;
    fitFrustum(ratio: number): void;
}

// Positions an orthographic camera at the shared home angle and returns a
// fitFrustum function that frames the scene bounds for any aspect ratio. The
// two rooms pass their own padding and fallback aspect; everything else is
// identical so a single implementation keeps their framing consistent.
export function frameOrthographic(
    group: THREE.Object3D,
    camera: THREE.OrthographicCamera,
    { pad = 1.1, defaultRatio = 16 / 9 }: { pad?: number; defaultRatio?: number } = {},
): FrameOrthographicResult {
    const bounds = sceneBounds(group);
    const homeTarget = bounds.getCenter(new THREE.Vector3());
    const radius = bounds.getBoundingSphere(new THREE.Sphere()).radius;
    const distance = Math.max(radius * 3.4, 1);
    const azimuth = Math.PI / 4;
    const elevation = 0.5;
    camera.position.set(
        homeTarget.x + distance * Math.sin(azimuth) * Math.cos(elevation),
        homeTarget.y + distance * Math.sin(elevation),
        homeTarget.z + distance * Math.cos(azimuth) * Math.cos(elevation),
    );
    camera.lookAt(homeTarget);

    const corners: THREE.Vector3[] = [];
    for (let i = 0; i < 8; i += 1) {
        corners.push(new THREE.Vector3(
            (i & 1) ? bounds.max.x : bounds.min.x,
            (i & 2) ? bounds.max.y : bounds.min.y,
            (i & 4) ? bounds.max.z : bounds.min.z,
        ));
    }
    camera.updateMatrixWorld(true);
    const viewMatrix = camera.matrixWorldInverse;
    let halfH = 0.5;
    let halfW = 0.5;
    for (const corner of corners) {
        const projected = corner.clone().applyMatrix4(viewMatrix);
        halfH = Math.max(halfH, Math.abs(projected.y));
        halfW = Math.max(halfW, Math.abs(projected.x));
    }
    halfH *= pad;
    halfW *= pad;

    return {
        homeTarget,
        fitFrustum(ratio: number) {
            const aspect = ratio || defaultRatio;
            const fitH = Math.max(halfH, halfW / aspect);
            const fitW = fitH * aspect;
            camera.top = fitH;
            camera.bottom = -fitH;
            camera.left = -fitW;
            camera.right = fitW;
            camera.updateProjectionMatrix();
        },
    };
}
