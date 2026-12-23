'use client';

import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';

/** Keeps the selected chip centered in a full bar and says which edges fade */
export const useChipRow = ({
    selectedId,
    order,
    isDragging,
    renaming,
}: {
    selectedId: string;
    /** The saved order of the chips */
    order: string;
    isDragging: boolean;
    renaming: { id: string; draft: string } | null;
}) => {
    const scrollerRef = useRef<HTMLDivElement>(null);
    const hasCentered = useRef(false);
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

    const center = useCallback(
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
        const behavior = hasCentered.current && !still ? 'smooth' : 'instant';
        if (center(behavior)) hasCentered.current = true;
        else updateFades();
    }, [order, isDragging, center, updateFades]);

    // The field grows as it is typed in; keep all of it, and its halo, in view
    useLayoutEffect(() => {
        const scroller = scrollerRef.current;
        const chip = scroller?.querySelector(`[data-chip="${renaming?.id}"]`);
        if (!scroller || !chip) return;
        const outer = scroller.getBoundingClientRect();
        const inner = chip.getBoundingClientRect();
        const past = inner.right + 8 - outer.right;
        const before = outer.left + 8 - inner.left;
        if (past > 0) scroller.scrollLeft += past;
        else if (before > 0) scroller.scrollLeft -= before;
        updateFades();
    }, [renaming, updateFades]);

    useEffect(() => {
        const scroller = scrollerRef.current;
        if (!scroller) return;
        const observer = new ResizeObserver(() => center('instant'));
        observer.observe(scroller);
        // Chip widths change once the font arrives
        document.fonts.ready.then(() => center('instant'));
        return () => observer.disconnect();
    }, [center]);

    return { scrollerRef, fades, updateFades };
};
