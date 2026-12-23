'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';

/** Keeps the menu this far from the edges of the bar */
const EDGE_GAP = 8;
/** Matches the `w-[11rem]` of the menu */
const MENU_WIDTH = 176;

/**
 * Tracks which chip has its settings open and where the menu sits.
 * The menu renders in the bar, above the scrolling chips, so it can't be clipped by them
 * */
export const useSettingsMenu = () => {
    const [openChipId, setOpenChipId] = useState<string | null>(null);
    const [left, setLeft] = useState(0);

    const navRef = useRef<HTMLElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const chipRef = useRef<HTMLElement | null>(null);

    const activeChip = useSearchParams().get('chip');

    const close = useCallback(() => setOpenChipId(null), []);

    const reposition = useCallback(() => {
        if (!navRef.current || !chipRef.current) return;

        const nav = navRef.current.getBoundingClientRect();
        const chip = chipRef.current.getBoundingClientRect();
        const furthestLeft = nav.width - MENU_WIDTH - EDGE_GAP;

        setLeft(
            Math.max(EDGE_GAP, Math.min(chip.left - nav.left, furthestLeft))
        );
    }, []);

    const toggle = useCallback(
        (chipId: string, chip: HTMLElement) => {
            chipRef.current = chip;
            reposition();
            setOpenChipId((prev) => (prev === chipId ? null : chipId));
        },
        [reposition]
    );

    // Only the active chip has settings, so moving to another page closes them
    useEffect(() => close(), [activeChip, close]);

    useEffect(() => {
        if (!openChipId) return;

        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                !menuRef.current?.contains(target) &&
                !chipRef.current?.contains(target)
            ) {
                close();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('resize', reposition);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('resize', reposition);
        };
    }, [openChipId, close, reposition]);

    return { openChipId, left, navRef, menuRef, toggle, close, reposition };
};
