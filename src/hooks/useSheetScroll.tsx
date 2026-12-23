'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { SelectionSource } from './usePages';

/** Safari on many iPhones has no `scrollend`, so settle on a pause instead */
const SETTLE_MS = 120;

interface SheetScrollOptions {
    /** The shown order of the sheets */
    order: string;
    selectedId: string;
    source: SelectionSource;
    isDragging: boolean;
    /** Called with the centered sheet once a swipe settles */
    onSettle: (id: string) => void;
}

/** Keeps the selected sheet and the centered sheet the same, both ways */
export const useSheetScroll = ({
    order,
    selectedId,
    source,
    isDragging,
    onSettle,
}: SheetScrollOptions) => {
    const rowRef = useRef<HTMLDivElement>(null);
    /** True while a scroll that we started is in flight */
    const isOwnScroll = useRef(false);
    const timer = useRef<number>(undefined);
    const lastOrder = useRef('');

    const center = useCallback((id: string, behavior: ScrollBehavior) => {
        const row = rowRef.current;
        const sheet = row?.querySelector<HTMLElement>(`[data-sheet="${id}"]`);
        if (!row || !sheet) return;

        const target = Math.max(
            0,
            Math.min(
                sheet.offsetLeft + sheet.offsetWidth / 2 - row.clientWidth / 2,
                row.scrollWidth - row.clientWidth
            )
        );
        if (Math.abs(target - row.scrollLeft) < 2) return;

        isOwnScroll.current = true;
        row.scrollTo({ left: target, behavior });
    }, []);

    useLayoutEffect(() => {
        const reordered = lastOrder.current !== order;
        lastOrder.current = order;
        if (!selectedId || (source === 'scroll' && !reordered)) return;

        const still = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;
        center(
            selectedId,
            reordered || still || source === 'load' ? 'instant' : 'smooth'
        );
    }, [order, selectedId, source, center]);

    const selected = useRef(selectedId);
    useEffect(() => {
        selected.current = selectedId;
    }, [selectedId]);

    useEffect(() => {
        const row = rowRef.current;
        if (!row) return;
        // Only on a real resize: a fresh observer would cut a smooth scroll short
        const observer = new ResizeObserver(() =>
            center(selected.current, 'instant')
        );
        observer.observe(row);
        return () => observer.disconnect();
    }, [center]);

    const handleScroll = () => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
            const row = rowRef.current;
            if (!row || isDragging) return;
            if (isOwnScroll.current) {
                isOwnScroll.current = false;
                return;
            }
            const middle = row.scrollLeft + row.clientWidth / 2;
            const sheets = [
                ...row.querySelectorAll<HTMLElement>('[data-sheet]'),
            ];
            const distance = (sheet: HTMLElement) =>
                Math.abs(sheet.offsetLeft + sheet.offsetWidth / 2 - middle);
            const nearest = sheets.sort((a, b) => distance(a) - distance(b))[0];
            if (nearest?.dataset.sheet) onSettle(nearest.dataset.sheet);
        }, SETTLE_MS);
    };

    /** A finger or a wheel on the row takes the scroll back from us */
    const takeOver = () => {
        isOwnScroll.current = false;
    };

    useEffect(() => () => window.clearTimeout(timer.current), []);

    return { rowRef, handleScroll, takeOver };
};
