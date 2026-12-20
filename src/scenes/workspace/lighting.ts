import * as THREE from 'three';
import type { MaterialEntry } from '../material-maps';
import type { WorkspaceRefs } from './build';

interface LightingConfig {
    ambient: number;
    hemi: number;
    hemiSky: number;
    hemiGround: number;
    dir: number;
    dirColor: number;
    lamp: number;
    monitor: number;
    lampGlow: number;
    night: number;
}

// Smooth day/night lighting controller for the voxel workspace. Owns the
// ambient/hemisphere/directional rig plus the desk-lamp and monitor point
// lights, and cross-fades the window sky/sun/moon materials. Colors and
// targets are preallocated once; per-frame updates only lerp numbers.
export function createLightingController({
    refs,
    ambient,
    hemi,
    dir,
    lambert,
    basic,
    colorFor,
}: {
    refs: WorkspaceRefs;
    ambient: THREE.AmbientLight;
    hemi: THREE.HemisphereLight;
    dir: THREE.DirectionalLight;
    lambert: Map<string, MaterialEntry<THREE.MeshLambertMaterial>>;
    basic: Map<string, MaterialEntry<THREE.MeshBasicMaterial>>;
    colorFor: (key: string, dark: boolean) => number;
}) {
    const smooth = (t: number): number => t * t * (3 - 2 * t);

    const configs: Record<'light' | 'dark', LightingConfig> = {
        light: {
            ambient: 0.32, hemi: 0.55, hemiSky: 0xffffff, hemiGround: 0xb8a890,
            dir: 0.55, dirColor: 0xfff4e0, lamp: 0, monitor: 0.2, lampGlow: 1, night: 0,
        },
        dark: {
            ambient: 0.22, hemi: 0.3, hemiSky: 0x4a5568, hemiGround: 0x241f1a,
            dir: 0.3, dirColor: 0x8fa3c8, lamp: 5, monitor: 1.2, lampGlow: 1.6, night: 1,
        },
    };

    const colors = {
        hemiSky: new THREE.Color(configs.light.hemiSky),
        hemiGround: new THREE.Color(configs.light.hemiGround),
        dir: new THREE.Color(configs.light.dirColor),
    };
    const materialTargets = new Map<THREE.Material, THREE.Color>();

    let targets = configs.light;
    let nightBlend = 0; // 0 = day, 1 = night

    const applyMaterialTheme = (dark: boolean): void => {
        materialTargets.clear();
        for (const { material, key } of lambert.values()) {
            materialTargets.set(material, new THREE.Color(colorFor(key, dark)));
        }
        for (const { material, key } of basic.values()) {
            materialTargets.set(material, new THREE.Color(colorFor(key, dark)));
        }
    };

    // First call snaps instantly (no cross-fade from the wrong theme);
    // later theme changes blend via the render loop's update.
    let themed = false;
    const setTheme = (dark: boolean): void => {
        targets = dark ? configs.dark : configs.light;
        colors.hemiSky.setHex(targets.hemiSky);
        colors.hemiGround.setHex(targets.hemiGround);
        colors.dir.setHex(targets.dirColor);
        applyMaterialTheme(dark);
        nightBlend = dark ? 1 : 0;
        if (!themed) {
            themed = true;
            ambient.intensity = targets.ambient;
            hemi.intensity = targets.hemi;
            hemi.color.copy(colors.hemiSky);
            hemi.groundColor.copy(colors.hemiGround);
            dir.intensity = targets.dir;
            dir.color.copy(colors.dir);
            refs.lampLight.intensity = targets.lamp;
            refs.monitorLight.intensity = targets.monitor;
            for (const [material, targetColor] of materialTargets) {
                if ('color' in material && material.color instanceof THREE.Color) {
                    material.color.copy(targetColor);
                }
            }
        }
    };

    const update = (dt: number, immediate: boolean): void => {
        const alpha = immediate ? 1 : 1 - Math.exp(-dt * 6);
        ambient.intensity += (targets.ambient - ambient.intensity) * alpha;
        hemi.intensity += (targets.hemi - hemi.intensity) * alpha;
        hemi.color.lerp(colors.hemiSky, alpha);
        hemi.groundColor.lerp(colors.hemiGround, alpha);
        dir.intensity += (targets.dir - dir.intensity) * alpha;
        dir.color.lerp(colors.dir, alpha);
        refs.lampLight.intensity += (targets.lamp - refs.lampLight.intensity) * alpha;
        refs.monitorLight.intensity += (targets.monitor - refs.monitorLight.intensity) * alpha;

        // Materials ease to the active palette (also covers the sky/sun/moon
        // albedo swap); the night blend then cross-fades the window meshes.
        for (const [material, targetColor] of materialTargets) {
            if ('color' in material && material.color instanceof THREE.Color) {
                material.color.lerp(targetColor, alpha);
            }
        }
        nightBlend += (targets.night - nightBlend) * alpha;
        const b = smooth(Math.min(1, Math.max(0, nightBlend)));
        refs.skyDay.mesh.visible = b < 0.98;
        refs.skyNight.mesh.visible = b > 0.02;
        // Sun sets as the moon rises; both share a window pane region.
        refs.sun.mesh.visible = b < 0.5;
        refs.moon.mesh.visible = b >= 0.5;
    };

    return { setTheme, update, configs };
}
