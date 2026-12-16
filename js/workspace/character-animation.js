// Delta-time idle animation for the voxel character: breathing through the
// torso pivot, alternating typing on the elbow groups, occasional head
// glances, and slow posture drift. All state lives in the closure, updates
// allocate nothing per frame, and pause()/resume() freeze the idle clock so
// resuming never produces a visible jump.

const BREATH_RATE = (2 * Math.PI) / 4.2; // ~4.2s per breath cycle
const TYPE_RATE = 9; // forearm keystroke rhythm (rad/s-ish phase)
/** @type {[number, number]} */
const GLANCE_INTERVAL = [3.5, 7]; // seconds between head glances
/** @type {[number, number]} */
const POSTURE_INTERVAL = [6, 11]; // seconds between posture adjustments
const GLANCE_DURATION = 1.6; // seconds to turn, hold, and return
const POSTURE_DURATION = 2.4;

/** @param {number} v @param {number} min @param {number} max */
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
/** @param {number} min @param {number} max */
const rand = (min, max) => min + Math.random() * (max - min);
/** @param {number} t */
const smooth = (t) => t * t * (3 - 2 * t); // smoothstep 0..1

// Ease a -1..1 target into a glance: ramp out, hold, ramp back.
/** @param {number} t */
function glanceCurve(t) {
    if (t < 0.25) return smooth(t / 0.25);
    if (t < 0.65) return 1;
    return 1 - smooth((t - 0.65) / 0.35);
}

/**
 * @typedef {Object} Character
 * @property {import('three').Group | null} torso
 * @property {import('three').Group | null} head
 * @property {import('three').Group[]} elbows
 */
/** @param {Character} character */
export function createCharacterAnimator(character) {
    const { torso, head, elbows } = character;
    let time = 0;
    let enabled = true;
    /** @type {{t: number, yaw: number, pitch: number} | null} */
    let glance = null; // { t, yaw, pitch }
    let nextGlanceAt = rand(...GLANCE_INTERVAL);
    /** @type {{t: number, fromPitch: number, toPitch: number, fromRoll: number, toRoll: number} | null} */
    let posture = null; // { t, fromPitch, toPitch, fromRoll, toRoll }
    let posturePitch = 0;
    let postureRoll = 0;
    let nextPostureAt = rand(...POSTURE_INTERVAL);

    /** @param {number} dt */
    const update = (dt) => {
        if (!enabled || dt <= 0) return;
        time += dt;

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

        // Torso: breathing lean + posture. Rotation only — never scale a body.
        if (torso) {
            torso.rotation.x = 0.018 * breath + posturePitch;
            torso.rotation.z = 0.008 * breathSecondary + postureRoll;
            torso.rotation.y = 0.01 * Math.sin(time * 0.18);
        }

        // Typing: hands alternate; each elbow also gets a tiny independent
        // finger-like bob so the rhythm does not look metronomic.
        const type = Math.sin(time * TYPE_RATE);
        const typeAlt = Math.sin(time * TYPE_RATE + Math.PI);
        elbows.forEach((elbow, i) => {
            const phase = i === 0 ? type : typeAlt;
            elbow.rotation.x = phase * 0.1 + Math.sin(time * (TYPE_RATE * 0.5 + i)) * 0.02;
            elbow.rotation.z = (i === 0 ? -1 : 1) * (0.02 + 0.012 * breath);
        });

        // Head: continuous micro-sway plus scheduled glances that ease out,
        // hold, and return — no repetitive robotic loop.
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
        if (head) {
            head.rotation.y = Math.sin(time * 0.35) * 0.03 + glanceYaw + 0.015 * breath;
            head.rotation.x = Math.sin(time * 0.22) * 0.015 + glancePitch + 0.012 * breath;
            head.rotation.z = Math.sin(time * 0.16 + 1.2) * 0.01;
        }
    };

    const reset = () => {
        if (torso) torso.rotation.set(0, 0, 0);
        if (head) head.rotation.set(0, 0, 0);
        elbows.forEach((elbow) => elbow.rotation.set(0, 0, 0));
        time = 0;
        glance = posture = null;
        posturePitch = postureRoll = 0;
        nextGlanceAt = rand(...GLANCE_INTERVAL);
        nextPostureAt = rand(...POSTURE_INTERVAL);
    };

    return {
        update,
        reset,
        pause: () => { enabled = false; },
        resume: () => { enabled = true; },
        setEnabled: (/** @type {unknown} */ value) => { enabled = Boolean(value); },
        get enabled() { return enabled; },
    };
}
