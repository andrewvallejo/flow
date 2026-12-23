import { animate } from 'motion';
import { leaveGhost, prefersStill } from './ghost';

/** How sheets and chips each answer a change in the list */
export interface PageMotion {
    /** `delta` is how far back on screen it was; `direction` is 1 leftward */
    move: (
        element: HTMLElement,
        delta: number,
        direction: number,
        isReorder: boolean
    ) => void;
    enter: (element: HTMLElement) => void;
    leave: (element: HTMLElement, rect: DOMRect) => void;
}

const spring = { type: 'spring', visualDuration: 0.24, bounce: 0.15 } as const;
const ease = [0.16, 1, 0.3, 1] as const;

/** Paper pivots from its bottom edge, so the top trails when it travels */
export const sheetMotion: PageMotion = {
    move: (paper, delta, direction, isReorder) => {
        animate(paper, { x: [delta, 0] }, spring);
        if (!isReorder || !direction) return;
        animate(
            paper,
            { rotate: [null, 1.4 * direction, -0.4 * direction, 0] },
            { duration: 0.5, times: [0, 0.3, 0.75, 1] }
        );
    },
    enter: (paper) => {
        if (prefersStill()) {
            animate(paper, { opacity: [0, 1] }, { duration: 0.12 });
            return;
        }
        animate(
            paper,
            { y: [24, 0], rotate: [1.4, 0], opacity: [0, 1] },
            { type: 'spring', duration: 0.5, bounce: 0.15 }
        );
    },
    leave: (paper, rect) => {
        const still = prefersStill();
        leaveGhost(
            paper,
            rect,
            still ? { opacity: 0 } : { opacity: 0, y: 24 },
            {
                duration: still ? 0.12 : 0.16,
                zIndex: 15,
            }
        );
    },
};

export const chipMotion: PageMotion = {
    move: (chip, delta) => {
        animate(chip, { x: [delta, 0] }, { duration: 0.22, ease });
    },
    enter: (chip) => {
        if (prefersStill()) {
            animate(chip, { opacity: [0, 1] }, { duration: 0.12 });
            return;
        }
        // Unrolls from nothing to its width, halo and all
        animate(
            chip,
            {
                clipPath: [
                    'inset(-8px 100% -8px -8px)',
                    'inset(-8px -8px -8px -8px)',
                ],
            },
            { duration: 0.2, ease }
        ).then(() => {
            chip.style.clipPath = '';
        });
    },
    leave: (chip, rect) => {
        const still = prefersStill();
        leaveGhost(
            chip,
            rect,
            still ? { opacity: 0 } : { opacity: 0, width: 0 },
            { duration: still ? 0.12 : 0.16, zIndex: 25 }
        );
    },
};
