import * as THREE from 'three';
import { UNIT } from '../voxel';

// Delta-time idle animation for the voxel character. Between typing sessions
// he takes short breaks drawn from a shuffled bag: sipping coffee (the mug
// follows the right hand), stretching both arms overhead, resting a hand on
// his chin, or looking around the room. All state lives in the closure, the
// per-frame path allocates nothing, and pause()/resume() freeze the clock so
// resuming never produces a visible jump.

const BREATH_RATE = (2 * Math.PI) / 4.2; // ~4.2s per breath cycle
const TYPE_RATE = 9; // forearm keystroke rhythm (rad/s-ish phase)
const GLANCE_INTERVAL: [number, number] = [3.5, 7]; // seconds between head glances
const POSTURE_INTERVAL: [number, number] = [6, 11]; // seconds between posture adjustments
const GLANCE_DURATION = 1.6; // seconds to turn, hold, and return
const POSTURE_DURATION = 2.4;
const FIRST_BREAK: [number, number] = [3.5, 6.5]; // typing seconds before the first activity
const BREAK_INTERVAL: [number, number] = [6, 11]; // typing seconds between activities

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const rand = (min: number, max: number): number => min + Math.random() * (max - min);
const smooth = (t: number): number => t * t * (3 - 2 * t); // smoothstep 0..1

// Ease a -1..1 target into a glance: ramp out, hold, ramp back.
function glanceCurve(t: number): number {
    if (t < 0.25) return smooth(t / 0.25);
    if (t < 0.65) return 1;
    return 1 - smooth((t - 0.65) / 0.35);
}

// Fade an activity in, hold it, then fade it back out.
function envelope(p: number): number {
    return smooth(clamp(p / 0.18, 0, 1)) * (1 - smooth(clamp((p - 0.82) / 0.18, 0, 1)));
}

type ActivityKind = 'coffee' | 'stretch' | 'think' | 'look';

const ACTIVITIES: readonly { kind: ActivityKind; duration: number }[] = [
    { kind: 'coffee', duration: 4.8 },
    { kind: 'stretch', duration: 5.4 },
    { kind: 'think', duration: 4.4 },
    { kind: 'look', duration: 3.8 },
];

export interface Character {
    torso: THREE.Group | null;
    head: THREE.Group | null;
    arms: THREE.Group[];
    elbows: THREE.Group[];
    mug: THREE.Group | null;
}

export function createCharacterAnimator(character: Character) {
    const { torso, head, arms, elbows, mug } = character;
    const leftArm = arms[0] ?? null;
    const rightArm = arms[1] ?? null;
    const leftElbow = elbows[0] ?? null;
    const rightElbow = elbows[1] ?? null;

    // Preallocated scratch objects for placing the mug in the right hand.
    const mugRestPos = mug ? mug.position.clone() : null;
    const mugRestQuat = mug ? mug.quaternion.clone() : null;
    const mugHandleOffset = new THREE.Vector3(2.5 * UNIT, 2 * UNIT, 0.5 * UNIT);
    const handInElbow = new THREE.Vector3(0, 3 * UNIT, -8 * UNIT);
    const handWorld = new THREE.Vector3();
    const handleWorld = new THREE.Vector3();
    const heldPos = new THREE.Vector3();
    const mugTilt = new THREE.Euler();
    const mugQuat = new THREE.Quaternion();

    let time = 0;
    let enabled = true;
    let glance: { t: number; yaw: number; pitch: number } | null = null;
    let nextGlanceAt = rand(...GLANCE_INTERVAL);
    let posture: {
        t: number;
        fromPitch: number;
        toPitch: number;
        fromRoll: number;
        toRoll: number;
    } | null = null;
    let posturePitch = 0;
    let postureRoll = 0;
    let nextPostureAt = rand(...POSTURE_INTERVAL);
    let activity: { kind: ActivityKind; t: number; duration: number } | null = null;
    let lastKind: ActivityKind | null = null;
    let nextActivityAt = rand(...FIRST_BREAK);

    const update = (dt: number): void => {
        if (!enabled || dt <= 0) return;
        time += dt;

        // Pick the next break from typing; avoid repeating the same one twice.
        if (!activity && time >= nextActivityAt) {
            let index = Math.floor(Math.random() * ACTIVITIES.length);
            if (lastKind && ACTIVITIES[index].kind === lastKind) index = (index + 1) % ACTIVITIES.length;
            const def = ACTIVITIES[index];
            activity = { kind: def.kind, t: 0, duration: def.duration };
            lastKind = def.kind;
        }

        let kind: ActivityKind | null = null;
        let progress = 0;
        if (activity) {
            activity.t += dt;
            progress = clamp(activity.t / activity.duration, 0, 1);
            kind = activity.kind;
            if (activity.t >= activity.duration) {
                activity = null;
                nextActivityAt = time + rand(...BREAK_INTERVAL);
            }
        }

        const env = kind ? envelope(progress) : 0;
        // Coffee uses a lift phase and then a separate sip/tilt phase.
        let raise = 0;
        let tilt = 0;
        if (kind === 'coffee') {
            raise = smooth(clamp(progress / 0.3, 0, 1)) * (1 - smooth(clamp((progress - 0.72) / 0.28, 0, 1)));
            tilt = smooth(clamp((progress - 0.3) / 0.2, 0, 1)) * (1 - smooth(clamp((progress - 0.56) / 0.22, 0, 1)));
        }
        const typing = 1 - (kind === 'coffee' ? Math.max(raise, tilt) : env);

        const breath = Math.sin(time * BREATH_RATE);
        const breathSecondary = Math.sin(time * BREATH_RATE * 0.5 + 0.6);

        // Posture: occasionally drift to a new subtle lean, eased over time.
        if (!posture && time >= nextPostureAt) {
            posture = {
                t: 0,
                fromPitch: posturePitch,
                toPitch: rand(-0.015, 0.045),
                fromRoll: postureRoll,
                toRoll: rand(-0.02, 0.02),
            };
            nextPostureAt = time + rand(...POSTURE_INTERVAL);
        }
        if (posture) {
            posture.t += dt / POSTURE_DURATION;
            const k = smooth(clamp(posture.t, 0, 1));
            posturePitch = posture.fromPitch + (posture.toPitch - posture.fromPitch) * k;
            postureRoll = posture.fromRoll + (posture.toRoll - posture.fromRoll) * k;
            if (posture.t >= 1) posture = null;
        }

        // Head: continuous micro-sway plus scheduled glances that ease out,
        // hold, and return — no repetitive robotic loop. Glances fade while an
        // activity owns the head.
        let glanceYaw = 0;
        let glancePitch = 0;
        if (!glance && time >= nextGlanceAt) {
            glance = { t: 0, yaw: rand(-0.22, 0.22), pitch: rand(-0.04, 0.09) };
            nextGlanceAt = time + GLANCE_DURATION + rand(...GLANCE_INTERVAL);
        }
        if (glance) {
            glance.t += dt / GLANCE_DURATION;
            const k = glanceCurve(clamp(glance.t, 0, 1));
            glanceYaw = glance.yaw * k;
            glancePitch = glance.pitch * k;
            if (glance.t >= 1) glance = null;
        }

        // ---- baseline: breathing, posture, typing ----
        let torsoX = 0.018 * breath + posturePitch;
        let torsoY = 0.01 * Math.sin(time * 0.18);
        let torsoZ = 0.008 * breathSecondary + postureRoll;

        const type = Math.sin(time * TYPE_RATE);
        const typeAlt = Math.sin(time * TYPE_RATE + Math.PI);
        let armLx = 0;
        let armLy = 0;
        let armLz = 0;
        let armRx = 0;
        let armRy = 0;
        let armRz = 0;
        let elbowLx = (type * 0.1 + Math.sin(time * (TYPE_RATE * 0.5)) * 0.02) * typing;
        let elbowLz = -(0.02 + 0.012 * breath) * typing;
        let elbowRx = (typeAlt * 0.1 + Math.sin(time * (TYPE_RATE * 0.5 + 1)) * 0.02) * typing;
        let elbowRz = (0.02 + 0.012 * breath) * typing;

        let headX = Math.sin(time * 0.22) * 0.015 + 0.012 * breath + glancePitch * typing;
        let headY = Math.sin(time * 0.35) * 0.03 + 0.015 * breath + glanceYaw * typing;
        let headZ = Math.sin(time * 0.16 + 1.2) * 0.01;

        // ---- activities ----
        if (kind === 'coffee') {
            // Right hand picks up the mug (which follows the hand), sips, sets it down.
            armRy -= 0.2 * raise;
            armRz += 0.1 * raise;
            elbowRx += 0.9 * raise;
            elbowRz += 0.8 * raise;
            torsoX += 0.05 * raise;
            headX += 0.1 * tilt;
            headZ += -0.05 * tilt;
        } else if (kind === 'stretch') {
            // Both arms reach up and out, chest opens, chin lifts.
            const reach = env;
            armLx += 0.18 * reach;
            armRx += 0.18 * reach;
            armLz -= 2.35 * reach;
            armRz += 2.35 * reach;
            elbowLx -= 0.28 * reach;
            elbowRx -= 0.28 * reach;
            const sway = Math.sin(time * 1.3) * 0.03 * reach;
            armLz += sway;
            armRz -= sway;
            torsoX += 0.12 * reach;
            headX += 0.16 * reach;
        } else if (kind === 'think') {
            // Right hand rests against the chin, head tilts toward it and nods.
            armRy -= 0.24 * env;
            armRz += 0.06 * env;
            elbowRx += 0.86 * env;
            elbowRz += 0.78 * env;
            torsoX += 0.02 * env;
            headZ += -0.1 * env;
            headY += -0.12 * env;
            headX += 0.04 * env + 0.035 * Math.sin(time * 1.7) * env;
        } else if (kind === 'look') {
            // Slow sweep across the room, shoulders following the gaze.
            const sweep = Math.sin(progress * Math.PI * 2) * env;
            headY += sweep * 0.55;
            headZ += sweep * 0.04;
            torsoY += sweep * 0.16;
            headX += 0.05 * env;
            armLx += 0.02 * env;
            armRx += 0.02 * env;
        }

        // ---- apply pose ----
        if (torso) torso.rotation.set(torsoX, torsoY, torsoZ);
        if (head) head.rotation.set(headX, headY, headZ);
        leftArm?.rotation.set(armLx, armLy, armLz);
        rightArm?.rotation.set(armRx, armRy, armRz);
        leftElbow?.rotation.set(elbowLx, 0, elbowLz);
        rightElbow?.rotation.set(elbowRx, 0, elbowRz);

        // ---- mug ----
        if (mug && mugRestPos && mugRestQuat) {
            if (kind === 'coffee' && raise > 0 && rightElbow) {
                // Keep the handle glued to the right hand and tip the mug
                // toward the mouth during the sip phase.
                rightElbow.updateWorldMatrix(true, false);
                handWorld.copy(handInElbow).applyMatrix4(rightElbow.matrixWorld);
                mugTilt.set(0.55 * tilt, 0, 0);
                mugQuat.setFromEuler(mugTilt);
                handleWorld.copy(mugHandleOffset).applyQuaternion(mugQuat);
                heldPos.copy(handWorld).sub(handleWorld);
                mug.position.lerpVectors(mugRestPos, heldPos, raise);
                mug.quaternion.copy(mugQuat);
            } else {
                mug.position.copy(mugRestPos);
                mug.quaternion.copy(mugRestQuat);
            }
        }
    };

    const reset = (): void => {
        if (torso) torso.rotation.set(0, 0, 0);
        if (head) head.rotation.set(0, 0, 0);
        leftArm?.rotation.set(0, 0, 0);
        rightArm?.rotation.set(0, 0, 0);
        leftElbow?.rotation.set(0, 0, 0);
        rightElbow?.rotation.set(0, 0, 0);
        if (mug && mugRestPos && mugRestQuat) {
            mug.position.copy(mugRestPos);
            mug.quaternion.copy(mugRestQuat);
        }
        time = 0;
        glance = posture = activity = null;
        lastKind = null;
        posturePitch = postureRoll = 0;
        nextGlanceAt = rand(...GLANCE_INTERVAL);
        nextPostureAt = rand(...POSTURE_INTERVAL);
        nextActivityAt = rand(...FIRST_BREAK);
    };

    return {
        update,
        reset,
        pause: () => { enabled = false; },
        resume: () => { enabled = true; },
        setEnabled: (value: unknown) => { enabled = Boolean(value); },
        get enabled() { return enabled; },
    };
}
