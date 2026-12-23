'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLeaveGhost } from '@/hooks/useLeaveGhost';
import IconLabel from './IconLabel';
import { CopyIcon } from './icons/CopyIcon';
import { DeleteIcon } from './icons/DeleteIcon';
import { DuplicateIcon } from './icons/DuplicateIcon';
import { FlagIcon } from './icons/FlagIcon';
import { LinkIcon } from './icons/LinkIcon';
import { MoveIcon } from './icons/MoveIcon';
import { RenameIcon } from './icons/RenameIcon';

const MENU_WIDTH = 220;
/** Keeps the menu this far from the edges of the screen */
const EDGE_GAP = 12;
/** Sits this far above the chip */
const CHIP_GAP = 8;

interface SettingsMenuProps {
    /** The page the menu belongs to */
    pageId: string;
    /** Zero-based position of that page */
    index: number;
    /** How many pages there are */
    count: number;
    /** Shows the page count and Reset, which the phone header has no room for */
    hasFooter: boolean;
    onClose: (returnFocus: boolean) => void;
    onRename: () => void;
    onDuplicate: () => void;
    onMove: (to: number) => void;
    onDelete: () => void;
    onReset: () => void;
}

export function SettingsMenu({
    pageId,
    index,
    count,
    hasFooter,
    onClose,
    onRename,
    onDuplicate,
    onMove,
    onDelete,
    onReset,
}: SettingsMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);
    const [place, setPlace] = useState({ left: 0, bottom: 0, origin: 0 });
    const [isCopied, setIsCopied] = useState(false);
    useLeaveGhost(menuRef, 0.1, 40);

    useLayoutEffect(() => {
        const reposition = () => {
            const chip = document.querySelector(`[data-chip="${pageId}"]`);
            if (!chip) return;
            const rect = chip.getBoundingClientRect();
            const left = Math.max(
                EDGE_GAP,
                Math.min(rect.left, window.innerWidth - MENU_WIDTH - EDGE_GAP)
            );
            setPlace({
                left,
                bottom: window.innerHeight - rect.top + CHIP_GAP,
                origin: Math.max(0, rect.left - left),
            });
        };
        reposition();
        window.addEventListener('resize', reposition);
        document.addEventListener('scroll', reposition, true);
        return () => {
            window.removeEventListener('resize', reposition);
            document.removeEventListener('scroll', reposition, true);
        };
    }, [pageId]);

    useEffect(() => {
        menuRef.current
            ?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')
            ?.focus({ preventScroll: true });

        const handlePointerDown = (e: PointerEvent) => {
            const target = e.target as Element;
            if (
                !menuRef.current?.contains(target) &&
                !target.closest(`[data-chip="${pageId}"]`)
            ) {
                onClose(false);
            }
        };
        document.addEventListener('pointerdown', handlePointerDown);
        return () =>
            document.removeEventListener('pointerdown', handlePointerDown);
    }, [pageId, onClose]);

    useEffect(() => {
        if (!isCopied) return;
        const timer = window.setTimeout(() => setIsCopied(false), 1500);
        return () => window.clearTimeout(timer);
    }, [isCopied]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        const items = [
            ...(menuRef.current?.querySelectorAll<HTMLElement>(
                '[role="menuitem"]:not(:disabled)'
            ) ?? []),
        ];
        const current = items.indexOf(document.activeElement as HTMLElement);
        const target = {
            ArrowDown: (current + 1) % items.length,
            ArrowUp: (current - 1 + items.length) % items.length,
            Home: 0,
            End: items.length - 1,
        }[e.key];

        if (target !== undefined) {
            e.preventDefault();
            items[target]?.focus();
        } else if (e.key === 'Escape' || e.key === 'Tab') {
            e.preventDefault();
            onClose(true);
        }
    };

    const copyLink = () => {
        const { origin, pathname } = window.location;
        navigator.clipboard
            .writeText(`${origin}${pathname}#${pageId}`)
            .then(() => setIsCopied(true))
            .catch(() => onClose(true));
    };

    const row = (
        label: string,
        icon: React.ReactNode,
        onClick: () => void,
        options: { disabled?: boolean; isDanger?: boolean; hint?: string } = {}
    ) => (
        <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={options.disabled}
            onClick={onClick}
            className={`flex h-11 w-full cursor-pointer items-center justify-between rounded-md px-2.5 outline-none hover:bg-[var(--row-hover)] focus-visible:bg-[var(--row-hover)] disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent sm:h-9 ${
                options.isDanger ? 'text-[var(--danger)]' : ''
            }`}
        >
            <IconLabel label={label}>{icon}</IconLabel>
            {options.hint && (
                <span
                    aria-hidden="true"
                    className="voice-mono hidden text-[#667090] sm:inline"
                >
                    {options.hint}
                </span>
            )}
        </button>
    );

    const icon = { width: 16, height: 16, color: 'currentColor' };

    return createPortal(
        <div
            ref={menuRef}
            onKeyDown={handleKeyDown}
            style={{
                left: place.left,
                bottom: place.bottom,
                width: MENU_WIDTH,
                transformOrigin: `${place.origin}px 100%`,
            }}
            className="menu-in shadow-transient fixed z-40 rounded-xl bg-[var(--float)] p-1.5 text-sm text-[var(--ink)]"
        >
            <div role="menu" aria-label="Page options">
                {row('Rename', <RenameIcon {...icon} />, onRename, {
                    hint: 'F2',
                })}
                {row('Duplicate', <DuplicateIcon {...icon} />, onDuplicate)}
                {row(
                    'Move left',
                    <MoveIcon direction="left" />,
                    () => onMove(index - 1),
                    { disabled: index === 0 }
                )}
                {row(
                    'Move right',
                    <MoveIcon direction="right" />,
                    () => onMove(index + 1),
                    { disabled: index === count - 1 }
                )}
                {row(
                    'Set as first page',
                    <FlagIcon {...icon} />,
                    () => onMove(0),
                    { disabled: index === 0 }
                )}
                {row(
                    isCopied ? 'Copied' : 'Copy link',
                    isCopied ? <CopyIcon {...icon} /> : <LinkIcon />,
                    copyLink
                )}
                <div
                    role="separator"
                    className="mx-2.5 my-1 border-t border-[#E3E7F0]"
                />
                {row('Delete', <DeleteIcon {...icon} />, onDelete, {
                    isDanger: true,
                })}
            </div>
            {hasFooter && (
                <div className="relative mt-1 flex items-center justify-between pt-1 pl-2.5 before:absolute before:inset-x-2.5 before:top-0 before:border-t before:border-[#E3E7F0]">
                    <span className="voice-mono text-[#667090]">
                        {String(index + 1).padStart(2, '0')} /{' '}
                        {String(count).padStart(2, '0')}
                    </span>
                    <button
                        type="button"
                        onClick={onReset}
                        className="ink-ring h-11 cursor-pointer rounded-md px-2.5 font-semibold"
                    >
                        Reset sample
                    </button>
                </div>
            )}
        </div>,
        document.body
    );
}
