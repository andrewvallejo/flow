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
    isNarrow,
}: {
    selectedId: string;
    /** The saved order of the chips */
    order: string;
    isDragging: boolean;
    renaming: { id: string; draft: string } | null;
    /** On a phone the row re-centers at once and the chips glide instead */
    isNarrow: boolean;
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

    const isRenaming = !!renaming;
    // Before paint, so the chips measure where the row has ended up. Runs
    // again when a rename ends, as the chip changes width then
    useLayoutEffect(() => {
        if (isDragging) return;
        const still = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;
        const behavior =
            hasCentered.current && !still && !isNarrow ? 'smooth' : 'instant';
        if (center(behavior)) hasCentered.current = true;
        else updateFades();
    }, [order, isDragging, isRenaming, isNarrow, center, updateFades]);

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

    const latest = useRef(center);
    useEffect(() => {
        latest.current = center;
    }, [center]);

    useEffect(() => {
        const scroller = scrollerRef.current;
        if (!scroller) return;
        // Only on a real resize: a fresh observer would cut a smooth scroll short
        const observer = new ResizeObserver(() => latest.current('instant'));
        observer.observe(scroller);
        // Chip widths change once the font arrives
        document.fonts.ready.then(() => latest.current('instant'));
        return () => observer.disconnect();
    }, []);

    return { scrollerRef, fades, updateFades };
};
