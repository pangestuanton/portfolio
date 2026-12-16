// Type declarations for the vendored OrbitControls module. The vendored file is
// kept byte-identical to three@0.170.0, so it is described here instead of being
// annotated in place. TypeScript resolves this .d.ts for imports of
// 'js/vendor/OrbitControls.js'; it is never copied to dist/.
import type { Camera, EventDispatcher, MOUSE, TOUCH, Vector3 } from 'three';

export class OrbitControls extends EventDispatcher<{ change: { type: string } }> {
    constructor(object: Camera, domElement?: HTMLElement | null);
    object: Camera;
    domElement: HTMLElement;
    enabled: boolean;
    target: Vector3;
    minDistance: number;
    maxDistance: number;
    minZoom: number;
    maxZoom: number;
    minPolarAngle: number;
    maxPolarAngle: number;
    minAzimuthAngle: number;
    maxAzimuthAngle: number;
    enableDamping: boolean;
    dampingFactor: number;
    enableZoom: boolean;
    zoomSpeed: number;
    enableRotate: boolean;
    rotateSpeed: number;
    enablePan: boolean;
    panSpeed: number;
    screenSpacePanning: boolean;
    keyPanSpeed: number;
    autoRotate: boolean;
    autoRotateSpeed: number;
    keys: Record<string, string>;
    mouseButtons: { LEFT?: MOUSE, MIDDLE?: MOUSE, RIGHT?: MOUSE };
    touches: { ONE?: TOUCH, TWO?: TOUCH };
    update(deltaTime?: number): boolean;
    saveState(): void;
    reset(): void;
    dispose(): void;
    getPolarAngle(): number;
    getAzimuthalAngle(): number;
    getDistance(): number;
    listenToKeyEvents(domElement: HTMLElement): void;
    stopListenToKeyEvents(): void;
}
