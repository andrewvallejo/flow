import { animate } from 'motion';

const STRIPPED = [
    'data-sheet',
    'data-chip',
    'data-selected',
    'data-toast',
    'role',
    'aria-label',
    'name',
    'id',
];

export const prefersStill = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Plays something's exit on a lifeless copy, so what's leaving is never
 * mistaken for a page, a menu or a toast that still works
 */
export const leaveGhost = (
    node: HTMLElement,
    rect: DOMRect,
    keyframes: Parameters<typeof animate>[1],
    {
        duration,
        zIndex,
        ease = [0.16, 1, 0.3, 1],
    }: {
        duration: number;
        zIndex: number;
        ease?: [number, number, number, number];
    }
) => {
    const ghost = node.cloneNode(true) as HTMLElement;
    [ghost, ...ghost.querySelectorAll('*')].forEach((element) =>
        STRIPPED.forEach((name) => element.removeAttribute(name))
    );
    ghost.inert = true;
    ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, {
        position: 'fixed',
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        right: 'auto',
        bottom: 'auto',
        translate: 'none',
        transform: '',
        animation: 'none',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: String(zIndex),
    });
    document.body.append(ghost);
    animate(ghost, keyframes, { duration, ease }).then(() => ghost.remove());
};
