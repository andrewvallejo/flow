'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Keeps the selected chip centred in a full bar and says which edges fade */
export const useChipRow = ({
    selectedId,
    order,
    isDragging,
}: {
    selectedId: string;
    /** The saved order of the chips */
    order: string;
    isDragging: boolean;
}) => {
    const scrollerRef = useRef<HTMLDivElement>(null);
    const hasCentred = useRef(false);
    const [fades, setFades] = useState({ left: false, right: false });

    const updateFades = useCallback(() => {
        const scroller = scrollerRef.current;
        if (!scroller) return;
        const left = scroller.scrollLeft > 1;
        const right =
            scroller.scrollLeft + scroller.clientWidth <
            scroller.scrollWidth - 1;
        setFades((prev) =>
            prev.left === left && prev.right === right ? prev : { left, right }
        );
    }, []);

    const centre = useCallback(
        (behavior: ScrollBehavior) => {
            const scroller = scrollerRef.current;
            const chip = scroller?.querySelector(`[data-chip="${selectedId}"]`);
            if (!scroller || !chip) return false;
            const outer = scroller.getBoundingClientRect();
            const inner = chip.getBoundingClientRect();
            scroller.scrollTo({
                left:
                    scroller.scrollLeft +
                    inner.left -
                    outer.left +
                    inner.width / 2 -
                    scroller.clientWidth / 2,
                behavior,
            });
            updateFades();
            return true;
        },
        [selectedId, updateFades]
    );

    useEffect(() => {
        if (isDragging) return;
        const still = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;
        const behavior = hasCentred.current && !still ? 'smooth' : 'instant';
        if (centre(behavior)) hasCentred.current = true;
        else updateFades();
    }, [order, isDragging, centre, updateFades]);

    useEffect(() => {
        const scroller = scrollerRef.current;
        if (!scroller) return;
        const observer = new ResizeObserver(() => centre('instant'));
        observer.observe(scroller);
        // Chip widths change once the font arrives
        document.fonts.ready.then(() => centre('instant'));
        return () => observer.disconnect();
    }, [centre]);

    return { scrollerRef, fades, updateFades };
};
