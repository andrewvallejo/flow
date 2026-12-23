'use client';

import { useEffect, useRef } from 'react';
import { MAX_NAME_LENGTH } from '@/hooks/usePages';
import type { ChipDrag } from '@/types/navChip';
import type { Page } from '@/types/page';
import { DotsIcon } from '../icons/DotsIcon';

interface NavChipProps {
    /** The page this chip stands for */
    page: Page;
    /** Shown position, starting at 1 */
    position: number;
    /** Lit: the page whose sheet is in the light */
    isSelected: boolean;
    /** Keeps room for "⋯", so the chip holds its width during a drag */
    hasMenuButton: boolean;
    /** Whether the menu is open */
    isMenuOpen: boolean;
    /** Whether Tab lands on this chip */
    isTabStop: boolean;
    /** The name being typed, when this chip is being renamed */
    draft: string | null;
    drag: ChipDrag;
    onSelect: () => void;
    onStartRename: () => void;
    onDraftChange: (draft: string) => void;
    /** `fromKeyboard` asks for focus to return to the chip */
    onFinishRename: (save: boolean, fromKeyboard: boolean) => void;
    onToggleMenu: () => void;
    onContextMenu: () => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
    onFocus: () => void;
}

const box =
    'relative flex h-11 items-center rounded-[10px] border text-sm font-medium whitespace-nowrap sm:h-10';
const lit = 'border-transparent bg-[var(--lit)] text-[#162442]';
const unlit =
    'border-[var(--bar-line)] bg-[var(--bar)] text-[#AEB9D0] hover:bg-[#1F3157] hover:text-white';
const nameWidth = 'max-w-[160px] truncate sm:max-w-[200px]';

const Position = ({ value }: { value: number }) => (
    <span className="voice-mono">{String(value).padStart(2, '0')}</span>
);

/** The copy of a chip that follows the pointer */
export function HeldChip({
    name,
    position,
    hasMenuButton,
}: {
    name: string;
    position: number;
    hasMenuButton: boolean;
}) {
    return (
        <div
            className={`${box} ${lit} shadow-transient scale-[1.04] -rotate-2 cursor-grabbing gap-2 pl-3 motion-reduce:scale-100 motion-reduce:rotate-0 ${
                hasMenuButton ? 'pr-[5px]' : 'pr-3'
            }`}
        >
            <Position value={position} />
            <span className={nameWidth}>{name}</span>
            {hasMenuButton && (
                <span className="flex size-7 items-center justify-center">
                    <DotsIcon />
                </span>
            )}
        </div>
    );
}

export default function NavChip({
    page,
    position,
    isSelected,
    hasMenuButton,
    isMenuOpen,
    isTabStop,
    draft,
    drag,
    onSelect,
    onStartRename,
    onDraftChange,
    onFinishRename,
    onToggleMenu,
    onContextMenu,
    onKeyDown,
    onFocus,
}: NavChipProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    /** A long press on touch also asks for a context menu; that one is a drag */
    const pointerType = useRef('mouse');
    const isRenaming = draft !== null;

    useEffect(() => {
        if (!isRenaming) return;
        inputRef.current?.focus({ preventScroll: true });
        inputRef.current?.select();
    }, [isRenaming]);

    if (isRenaming) {
        return (
            <div
                data-chip={page.id}
                data-selected="true"
                className={`${box} gap-2 border-transparent bg-white pr-[41px] pl-3 text-[#162442] ring-[3px] ring-[var(--lit)]`}
            >
                <Position value={position} />
                <span className="relative block max-w-[150px] min-w-12 sm:max-w-[240px]">
                    <span
                        aria-hidden="true"
                        className="invisible block overflow-hidden pr-0.5 whitespace-pre"
                    >
                        {draft || ' '}
                    </span>
                    <input
                        ref={inputRef}
                        aria-label="Page name"
                        value={draft}
                        maxLength={MAX_NAME_LENGTH}
                        onChange={(e) => onDraftChange(e.target.value)}
                        onBlur={() => onFinishRename(true, false)}
                        onKeyDown={(e) => {
                            if (e.key !== 'Enter' && e.key !== 'Escape') return;
                            e.preventDefault();
                            onFinishRename(e.key === 'Enter', true);
                        }}
                        className="absolute inset-0 w-full bg-transparent outline-none"
                    />
                </span>
            </div>
        );
    }

    return (
        <div
            data-chip={page.id}
            data-selected={isSelected ? 'true' : undefined}
            className={`${box} ${isSelected ? lit : unlit} transition-[background-color,color,scale] duration-150 has-[[role=tab]:active]:scale-[.97] has-[[role=tab]:focus-visible]:outline-2 has-[[role=tab]:focus-visible]:outline-offset-2 has-[[role=tab]:focus-visible]:outline-[var(--lit)]`}
        >
            <button
                type="button"
                ref={drag.ref}
                {...drag.attributes}
                {...drag.listeners}
                role="tab"
                aria-selected={isSelected}
                tabIndex={isTabStop ? 0 : -1}
                title={page.name}
                onClick={onSelect}
                onDoubleClick={onStartRename}
                onFocus={onFocus}
                onKeyDown={onKeyDown}
                onPointerDownCapture={(e) => {
                    pointerType.current = e.pointerType;
                }}
                onContextMenu={(e) => {
                    e.preventDefault();
                    if (pointerType.current !== 'touch') onContextMenu();
                }}
                className={`flex h-full cursor-pointer touch-manipulation items-center gap-2 rounded-[10px] outline-none select-none [-webkit-touch-callout:none] ${
                    !hasMenuButton
                        ? 'px-3'
                        : isSelected
                          ? 'pr-0.5 pl-3 sm:pr-2'
                          : // Holds the "⋯" width, centered, while another chip is held
                            'px-[27px] sm:px-[26.5px]'
                }`}
            >
                <Position value={position} />
                <span className={nameWidth}>{page.name}</span>
            </button>
            {hasMenuButton && isSelected && (
                <button
                    type="button"
                    aria-label={`Options for ${page.name}`}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    tabIndex={0}
                    onClick={onToggleMenu}
                    className="group ink-ring flex h-full w-10 cursor-pointer items-center justify-center rounded-[10px] sm:mr-[5px] sm:h-7 sm:w-7 sm:rounded-md"
                >
                    <span
                        className={`flex size-7 items-center justify-center rounded-md group-hover:bg-[#162442]/10 ${
                            isMenuOpen ? 'bg-[#162442]/10' : ''
                        }`}
                    >
                        <DotsIcon />
                    </span>
                </button>
            )}
        </div>
    );
}
