import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RevealManager } from '../src/components/RevealManager';
import { allowPageScroll } from '../src/scenes/scene-lifecycle';

describe('motion and input', () => {
    it('staggers only simultaneous entries and immediately reveals focused content', () => {
        const observe = vi.spyOn(IntersectionObserver.prototype, 'observe');
        const unobserve = vi.spyOn(IntersectionObserver.prototype, 'unobserve');
        render(
            <>
                <RevealManager pathname="/" />
                <div className="reveal">Intro</div>
                <div className="reveal">First</div>
                <div className="reveal"><a href="#home">Second</a></div>
                <div className="reveal">Later</div>
            </>,
        );
        const observer = observe.mock.contexts[0] as IntersectionObserver & {
            trigger(entries: Partial<IntersectionObserverEntry>[]): void;
        };
        const [intro, first, second, later] = document.querySelectorAll<HTMLElement>('.reveal');
        const entry = (target: HTMLElement, top = window.innerHeight) => ({
            target, isIntersecting: true, boundingClientRect: new DOMRect(0, top, 320, 80),
        });
        observer.trigger([entry(intro, 0), entry(first), entry(second)]);
        expect(intro).not.toHaveClass('is-entering');
        expect(first.style.getPropertyValue('--entry-delay')).toBe('0ms');
        expect(second.style.getPropertyValue('--entry-delay')).toBe('45ms');
        expect(second).toHaveClass('is-entering');
        screen.getByRole('link').focus();
        expect(second).not.toHaveClass('is-entering');
        observer.trigger([entry(later)]);
        expect(later.style.getPropertyValue('--entry-delay')).toBe('0ms');
        expect(unobserve).toHaveBeenCalledWith(later);
    });

    it('leaves content visible without setting up an observer for reduced motion', () => {
        const observe = vi.spyOn(IntersectionObserver.prototype, 'observe');
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        vi.stubGlobal('matchMedia', () => ({ ...media, matches: true }));
        render(<><RevealManager pathname="/" /><div className="reveal">Visible</div></>);
        expect(observe).not.toHaveBeenCalled();
        expect(screen.getByText('Visible')).toBeVisible();
    });

    it('passes normal wheels through a scene and reserves Alt and pinch for zoom', () => {
        const canvas = document.createElement('canvas');
        const controls = { enableZoom: true };
        const controller = new AbortController();
        const page = document.createElement('div');
        page.append(canvas);
        const onWheel = vi.fn();
        page.addEventListener('wheel', onWheel);
        canvas.addEventListener('wheel', event => {
            if (controls.enableZoom) event.preventDefault();
        });
        allowPageScroll(canvas, controls, controller.signal);
        const wheel = (options: WheelEventInit) => canvas.dispatchEvent(
            new WheelEvent('wheel', { bubbles: true, cancelable: true, ...options }),
        );
        expect(wheel({})).toBe(true);
        expect(onWheel).toHaveBeenCalledOnce();
        expect(controls.enableZoom).toBe(true);
        expect(wheel({ altKey: true })).toBe(false);
        expect(wheel({ ctrlKey: true })).toBe(false);
        controller.abort();
        expect(wheel({})).toBe(false);
    });
});
