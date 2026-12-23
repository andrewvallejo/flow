'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { prefersStill } from '@/utils/ghost';
import type { PageMotion } from '@/utils/pageMotion';

interface Spot {
    element: HTMLElement;
    /** Where it is on screen, mid-flight or not */
    x: number;
    rect: DOMRect;
    index: number;
}

interface FlipOptions {
    containerRef: React.RefObject<HTMLElement | null>;
    /** The attribute carrying the page id on each item */
    attribute: 'data-sheet' | 'data-chip';
    /** The ids in shown order */
    order: string;
    loaded: boolean;
    /** Set while something else is already moving these items */
    isHandled?: boolean;
    /** Calls back while the DOM still shows the old list */
    beforeChange: (listener: () => void) => () => void;
    motion: PageMotion;
}

/** The part that moves: a sheet's paper, or the item itself */
const movingPart = (item: HTMLElement) =>
    item.querySelector<HTMLElement>('[data-paper]') ?? item;

const shiftOf = (element: HTMLElement) =>
    new DOMMatrix(getComputedStyle(element).transform).m41;

const isOnScreen = (left: number, width: number) =>
    left < window.innerWidth && left + width > 0;

const measure = (container: HTMLElement, attribute: string) =>
    [...container.querySelectorAll<HTMLElement>(`[${attribute}]`)].map(
        (item, index) => {
            const element = movingPart(item);
            const rect = item.getBoundingClientRect();
            const shift = shiftOf(element);
            // A sheet's slot never moves itself; a chip is its own slot
            const home = element === item ? rect.left - shift : rect.left;
            return {
                id: item.getAttribute(attribute) ?? '',
                element,
                rect,
                home,
                x: home + shift,
                index,
            };
        }
    );

/**
 * Moves items from where they were on screen to where the new order puts them.
 * Measured against the screen, so a row that re-centers in the same frame
 * can't fling the sheet being held
 */
export const useFlip = ({
    containerRef,
    attribute,
    order,
    loaded,
    isHandled = false,
    beforeChange,
    motion,
}: FlipOptions) => {
    const before = useRef<Map<string, Spot> | null>(null);
    const now = useRef({ loaded, isHandled, order });
    const lastOrder = useRef(order);

    useEffect(
        () =>
            beforeChange(() => {
                const container = containerRef.current;
                const { loaded, isHandled } = now.current;
                before.current =
                    container && loaded && !isHandled
                        ? new Map(
                              measure(container, attribute).map((spot) => [
                                  spot.id,
                                  spot,
                              ])
                          )
                        : null;
            }),
        [beforeChange, containerRef, attribute]
    );

    useLayoutEffect(() => {
        now.current = { loaded, isHandled, order };
        const changed = lastOrder.current !== order;
        lastOrder.current = order;
        const container = containerRef.current;
        const old = before.current;
        if (!changed || !container || !old) return;
        before.current = null;

        const spots = measure(container, attribute);
        const floor = container.getBoundingClientRect().bottom;
        const still = prefersStill();
        const isReorder =
            spots.length === old.size && spots.every(({ id }) => old.has(id));

        spots.forEach(({ id, element, rect, home, index }) => {
            const was = old.get(id);
            if (!was) {
                if (isOnScreen(home, rect.width)) motion.enter(element, floor);
                return;
            }
            // Centers, so a chip that changes width still glides from where it was
            const delta = was.x + was.rect.width / 2 - (home + rect.width / 2);
            const direction =
                Math.abs(delta) > 1
                    ? Math.sign(delta)
                    : Math.sign(was.index - index);
            const isSeen =
                isOnScreen(was.x, rect.width) || isOnScreen(home, rect.width);
            if (still || !isSeen) {
                // A flight still under way would carry its old offset along
                if (Math.abs(was.x - was.rect.left) > 1) {
                    motion.rest(element);
                }
                return;
            }
            if (Math.abs(delta) < 1 && !direction) return;
            motion.move(element, delta, direction, isReorder);
        });

        const ids = new Set(spots.map(({ id }) => id));
        old.forEach(({ element, rect }, id) => {
            if (!ids.has(id) && isOnScreen(rect.left, rect.width)) {
                motion.leave(element, rect, floor);
            }
        });
    }, [order, loaded, isHandled, containerRef, attribute, motion]);
};
