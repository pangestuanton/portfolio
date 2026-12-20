import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createCharacterAnimator, type Character } from '../src/scenes/workspace/character-animation';
import { UNIT } from '../src/scenes/voxel';

function buildCharacter(): Character {
    const torso = new THREE.Group();
    torso.position.set(-9 * UNIT, 12 * UNIT, -4 * UNIT);
    const head = new THREE.Group();
    head.position.set(0, 10 * UNIT, 0);
    torso.add(head);
    const arms: THREE.Group[] = [];
    const elbows: THREE.Group[] = [];
    for (const side of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(3 * side * UNIT, 8 * UNIT, 0);
        torso.add(arm);
        arms.push(arm);
        const elbow = new THREE.Group();
        elbow.position.set(side * UNIT, -5 * UNIT, 0);
        arm.add(elbow);
        elbows.push(elbow);
    }
    const mug = new THREE.Group();
    mug.position.set(-4 * UNIT, 16 * UNIT, -11 * UNIT);
    return { torso, head, arms, elbows, mug };
}

afterEach(() => vi.restoreAllMocks());

describe('character animation activities', () => {
    it('lifts the mug to the mouth for a sip and puts it back', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const character = buildCharacter();
        const animator = createCharacterAnimator(character);
        const rest = character.mug!.position.clone();
        let peak = 0;
        for (let i = 0; i < 100; i += 1) {
            animator.update(0.1);
            peak = Math.max(peak, character.mug!.position.distanceTo(rest) / UNIT);
        }
        expect(peak).toBeGreaterThan(5);
        expect(character.mug!.position.distanceTo(rest) / UNIT).toBeLessThan(0.001);
        expect(character.mug!.quaternion.y).toBeCloseTo(0, 5);
    });

    it('raises both arms for a stretch', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.3);
        const character = buildCharacter();
        const animator = createCharacterAnimator(character);
        let peak = 0;
        for (let i = 0; i < 70; i += 1) {
            animator.update(0.1);
            peak = Math.max(peak, Math.abs(character.arms[0].rotation.z), Math.abs(character.arms[1].rotation.z));
        }
        expect(peak).toBeGreaterThan(2);
    });

    it('reset returns the mug and limbs to rest mid-activity', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const character = buildCharacter();
        const animator = createCharacterAnimator(character);
        const rest = character.mug!.position.clone();
        for (let i = 0; i < 60; i += 1) animator.update(0.1);
        expect(character.mug!.position.distanceTo(rest) / UNIT).toBeGreaterThan(5);
        animator.reset();
        expect(character.mug!.position.distanceTo(rest)).toBeCloseTo(0, 6);
        expect(character.elbows[1].rotation.x).toBe(0);
        expect(character.arms[1].rotation.y).toBe(0);
    });
});
