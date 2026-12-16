import { useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';

/**
 * Small pixel-art portrait caption. Plays once when scrolled into view and can
 * be replayed with the button; reduced-motion visitors skip the animation.
 */
export function PixelScene() {
    const sceneRef = useRef<HTMLElement>(null);
    const replayRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene) return;
        const motion = matchMedia('(prefers-reduced-motion: reduce)');

        const play = () => {
            if (motion.matches) return;
            scene.classList.remove('is-playing');
            void scene.offsetWidth;
            scene.classList.add('is-playing');
        };
        const onAnimationEnd = (event: AnimationEvent) => {
            if (event.target instanceof Element && event.target.classList.contains('pixel-character')) {
                scene.classList.remove('is-playing');
            }
        };
        const onMotionChange = () => {
            if (motion.matches) scene.classList.remove('is-playing');
        };
        const replay = replayRef.current;

        replay?.addEventListener('click', play);
        scene.addEventListener('animationend', onAnimationEnd);
        motion.addEventListener?.('change', onMotionChange);

        let observer: IntersectionObserver | null = null;
        if ('IntersectionObserver' in window) {
            observer = new IntersectionObserver(entries => {
                if (!entries[0]?.isIntersecting) return;
                play();
                observer?.disconnect();
            }, { threshold: 0.5 });
            observer.observe(scene);
        } else {
            play();
        }

        return () => {
            observer?.disconnect();
            replay?.removeEventListener('click', play);
            scene.removeEventListener('animationend', onAnimationEnd);
            motion.removeEventListener?.('change', onMotionChange);
        };
    }, []);

    return (
        <figcaption className="pixel-scene" id="pixelScene" ref={sceneRef}>
            <svg
                className="pixel-scene-art"
                viewBox="0 0 192 112"
                role="img"
                aria-label="Pixel art Pangestu dengan kemeja flanel merah sedang menulis kode di laptop"
                shapeRendering="crispEdges"
                xmlns="http://www.w3.org/2000/svg"
            >
                <rect x="4" y="96" width="184" height="4" fill="currentColor" opacity=".23" />
                <g className="pixel-character">
                    <path d="M28 84h8v-8h8v8h8v12H28zm24-8h8v20h-8z" fill="#25354b" />
                    <path d="M24 52h40v36H24z" fill="#942f37" />
                    <path d="M24 60h40v4H24zm0 16h40v4H24zm12-24h4v36h-4zm16 0h4v36h-4z" fill="#25252a" />
                    <path d="M20 60h4v24h-4zm44 0h4v24h-4z" fill="#ad7d60" />
                    <path d="M36 44h16v12H36z" fill="#ad7d60" />
                    <path d="M24 20h40v28H24z" fill="#c9956f" />
                    <path d="M20 20h8v20h-8zm40 0h8v20h-8z" fill="#1f2024" />
                    <path d="M24 12h8V8h24v4h8v16h-8v-4h-8v4h-8v-4H24z" fill="#1f2024" />
                    <path d="M28 28h8v4h-8zm20 0h8v4h-8z" fill="#2c2625" />
                    <path d="M32 40h16v4H32z" fill="#9d644c" />
                    <path d="M52 68h8v4h-8z" fill="#d9e2dc" />
                </g>
                <path d="M72 76h108v20H72z" fill="#596474" />
                <path d="M80 40h88v44H80z" fill="#26364b" />
                <path d="M84 44h80v36H84z" fill="#182635" />
                <path d="M72 84h108v8H72z" fill="#8a95a1" />
                <path d="M96 48h32v4H96zm0 12h44v4H96zm8 12h28v4h-28z" fill="#80a8c2" />
                <path d="M104 54h24v4h-24zm4 12h36v4h-36z" fill="#b99878" />
                <rect className="pixel-cursor" x="144" y="72" width="4" height="4" fill="#e7e8e6" />
                <path d="M152 24h4v4h-4zm8 8h4v4h-4z" fill="#748fa8" />
            </svg>
            <span className="pixel-scene-copy">
                <strong>Between code and campus.</strong>
                <small>A small portrait in pixels</small>
            </span>
            <button
                ref={replayRef}
                className="pixel-replay"
                id="pixelReplay"
                type="button"
                aria-label="Replay pixel art animation"
                title="Replay animation"
            >
                <RotateCcw aria-hidden="true" />
            </button>
        </figcaption>
    );
}
