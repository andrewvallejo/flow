import { animate } from 'motion';
import { leaveGhost, prefersStill } from './ghost';
import { paperOf } from './paper';

/** How sheets and chips each answer a change in the list */
export interface PageMotion {
    /** `delta` is how far back on screen it was; `direction` is 1 leftward */
    move: (
        element: HTMLElement,
        delta: number,
        direction: number,
        isReorder: boolean
    ) => void;
    /** Drops a flight that nobody can see */
    rest: (element: HTMLElement) => void;
    /** `floor` is the bottom edge of the row, where the bar starts */
    enter: (element: HTMLElement, floor: number) => void;
    leave: (element: HTMLElement, rect: DOMRect, floor: number) => void;
}

const travel = { type: 'spring', visualDuration: 0.4, bounce: 0.1 } as const;
/** The fastest a flight may carry over, in px a second */
const TOP_SPEED = 3200;
const rise = { type: 'spring', visualDuration: 0.36, bounce: 0.12 } as const;
const ease = [0.16, 1, 0.3, 1] as const;

const trailingTilt = () =>
    window.matchMedia('(max-width: 639px)').matches ? 0.7 : 1.4;

/** Paper pivots from its bottom edge, so the top trails when it travels */
export const sheetMotion: PageMotion = {
    move: (element, delta, direction, isReorder) => {
        const { x, rotate } = paperOf(element);
        const velocity = Math.max(
            -TOP_SPEED,
            Math.min(x.getVelocity(), TOP_SPEED)
        );
        x.jump(delta);
        // Quick reversals stack up distance; take longer rather than jump
        const visualDuration = Math.max(
            travel.visualDuration,
            Math.abs(delta) / 1750
        );
        animate(x, 0, { ...travel, visualDuration, velocity });
        // The held sheet leans instead: it isn't travelling anywhere
        if (!isReorder || !direction) return;
        if (element.classList.contains('is-lifted')) return;
        const tilt = trailingTilt() * direction;
        animate(rotate, [rotate.get(), tilt, -0.28 * tilt, 0], {
            duration: 0.5,
            times: [0, 0.3, 0.75, 1],
        });
    },
    rest: (element) => paperOf(element).x.jump(0),
    enter: (element, floor) => {
        if (prefersStill()) {
            animate(element, { opacity: [0, 1] }, { duration: 0.12 });
            return;
        }
        // Rises from behind the bar, top edge first
        const { y, rotate } = paperOf(element);
        y.jump(floor - element.getBoundingClientRect().top);
        rotate.jump(1.4);
        animate(y, 0, rise);
        animate(rotate, 0, rise);
    },
    leave: (element, rect, floor) => {
        if (prefersStill()) {
            leaveGhost(
                element,
                rect,
                { opacity: 0 },
                { duration: 0.12, zIndex: 15 }
            );
            return;
        }
        // Back behind the bar, which sits above the ghost
        leaveGhost(
            element,
            rect,
            { y: floor - rect.top },
            { duration: 0.22, zIndex: 15, ease: [0.5, 0, 0.9, 0.4] }
        );
    },
};

export const chipMotion: PageMotion = {
    move: (chip, delta) => {
        animate(chip, { x: [delta, 0] }, { duration: 0.22, ease });
    },
    rest: (chip) => {
        animate(chip, { x: 0 }, { duration: 0 });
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
