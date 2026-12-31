import { useEffect, useRef } from 'react';
import { profile } from '../../data/portfolio';
import { attachTilt } from '../../lib/motion';
import { PixelScene } from './PixelScene';

export function Portrait() {
    const photoRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const photo = photoRef.current;
        if (!photo) return;
        const detachTilt = attachTilt(photo);
        const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
        const onClick = () => {
            if (finePointer.matches) return;
            photo.classList.toggle('is-touched');
        };
        photo.addEventListener('click', onClick);
        return () => {
            photo.removeEventListener('click', onClick);
            detachTilt();
        };
    }, []);

    return (
        <figure className="about-photo reveal">
            <img
                ref={photoRef}
                src="/assets/profile.jpg"
                width={720}
                height={1277}
                alt={profile.name}
                loading="lazy"
                data-tilt=""
            />
            <PixelScene />
        </figure>
    );
}
