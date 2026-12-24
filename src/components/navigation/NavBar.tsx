'use client';

import {
    closestCenter,
    DndContext,
    DragOverlay,
    KeyboardSensor,
    MeasuringStrategy,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    restrictToFirstScrollableAncestor,
    restrictToHorizontalAxis,
} from '@dnd-kit/modifiers';
import {
    horizontalListSortingStrategy,
    SortableContext,
    sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import Image from 'next/image';
import { useReducedMotion } from 'motion/react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useChipRow } from '@/hooks/useChipRow';
import { useFlip } from '@/hooks/useFlip';
import { useIsNarrow } from '@/hooks/useIsNarrow';
import type { Pages } from '@/hooks/usePages';
import { useSettingsMenu } from '@/hooks/useSettingsMenu';
import type { ChipDrag } from '@/types/navChip';
import type { Page } from '@/types/page';
import { focusChip } from '@/utils/focusChip';
import { chipMotion } from '@/utils/pageMotion';
import { SettingsMenu } from '../SettingsMenu';
import Toast from '../Toast';
import DashedDivider from './DashedDivider';
import GapButton from './GapButton';
import NavChip, { HeldChip } from './NavChip';
import NavNewPage from './NavNewPage';
import SortableChipWrapper from './SortableChipWrapper';

const fade =
    'pointer-events-none absolute inset-y-0 z-10 w-4 sm:w-10 from-[var(--bar)] to-transparent';

export default function NavBar({
    pages,
}: {
    /** The shared page state and commands */
    pages: Pages;
}) {
    const { loaded, shownPages, selectedId, shownSelectedId, drag } = pages;
    const settings = useSettingsMenu();
    const isNarrow = useIsNarrow();
    const isStill = useReducedMotion();
    const [focusedId, setFocusedId] = useState<string | null>(null);
    const row = useChipRow({
        selectedId,
        order: pages.pages.map((page) => page.id).join(),
        isDragging: !!drag,
        renaming: pages.renaming,
        isNarrow,
    });
    const tablistRef = useRef<HTMLDivElement>(null);
    useFlip({
        containerRef: tablistRef,
        attribute: 'data-chip',
        // On a phone the selected chip is wider, so selecting moves the others
        order:
            pages.pages.map((page) => page.id).join() +
            (isNarrow ? `:${selectedId}` : ''),
        loaded,
        // dnd-kit has already moved the chips by the time a drag lands
        isHandled: !!drag,
        beforeChange: pages.beforeChange,
        motion: chipMotion,
    });
    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 220, tolerance: 8 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
            keyboardCodes: {
                start: ['Space'],
                end: ['Space', 'Enter'],
                cancel: ['Escape'],
            },
        })
    );

    const { openChipId, close } = settings;

    // A page picked up with the keyboard is set down before a press does
    // anything else. dnd-kit has no call for that, so this is its drop key
    const isHolding = !!drag;
    useEffect(() => {
        if (!isHolding) return;
        const setDown = () =>
            document.dispatchEvent(
                new KeyboardEvent('keydown', { code: 'Space' })
            );
        document.addEventListener('pointerdown', setDown, true);
        return () => document.removeEventListener('pointerdown', setDown, true);
    }, [isHolding]);

    // The menu belongs to the selected chip, so it leaves with the selection
    useEffect(() => {
        if (openChipId && openChipId !== selectedId) close();
    }, [openChipId, selectedId, close]);

    /** The list in its saved order; dnd-kit moves the chips while dragging */
    const chips = pages.pages;
    const positionOf = (id: string) =>
        shownPages.findIndex((page) => page.id === id) + 1;
    const nameOf = (page: Page) =>
        shownPages.find((p) => p.id === page.id)?.name ?? page.name;
    const openIndex = chips.findIndex((page) => page.id === openChipId);
    const held = chips.find((page) => page.id === drag?.heldId);
    const tabStop = chips.some((page) => page.id === focusedId)
        ? focusedId
        : shownSelectedId;

    const addPage = (index: number) => {
        close();
        pages.insert(index);
    };

    const movePage = (id: string, to: number) => {
        pages.move(id, to);
        focusChip(id);
    };

    const removePage = (id: string) => focusChip(pages.remove(id));

    const handleKeyDown = (
        e: React.KeyboardEvent,
        page: Page,
        index: number,
        chipDrag: ChipDrag
    ) => {
        if (drag) return;
        if (e.code === 'Space') {
            chipDrag.listeners?.onKeyDown?.(e);
            return;
        }

        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (step && e.altKey) {
            e.preventDefault();
            movePage(page.id, index + step);
        } else if (step || e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            const to =
                e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? chips.length - 1
                      : index + (step ?? 0);
            if (chips[to]) focusChip(chips[to].id);
        } else if (e.key === 'F2') {
            e.preventDefault();
            pages.startRename(page.id);
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            // A key held down deletes one page, the one Undo can bring back
            if (!e.repeat) removePage(page.id);
        } else if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
            e.preventDefault();
            pages.select(page.id);
            settings.open(page.id);
        }
    };

    return (
        <nav
            aria-label="Pages"
            className="relative z-20 flex h-[calc(76px+env(safe-area-inset-bottom))] w-full shrink-0 items-center border-t border-[var(--bar-line)] bg-[var(--bar)] pb-[env(safe-area-inset-bottom)] sm:h-[calc(88px+env(safe-area-inset-bottom))]"
        >
            <div className="flex h-10 shrink-0 items-center gap-2.5 border-r border-[var(--bar-line)] px-2.5 sm:pr-5 sm:pl-6">
                <Image
                    src="/mark.svg"
                    alt="Flow"
                    width={24}
                    height={34}
                    draggable="false"
                    className="h-7 w-auto sm:h-[34px]"
                />
                <span
                    aria-hidden="true"
                    className="voice-casual hidden text-lg text-[#EEF1F7] sm:inline"
                >
                    Flow
                </span>
            </div>

            <div className="relative h-full min-w-0 flex-1">
                <div
                    ref={row.scrollerRef}
                    onScroll={row.updateFades}
                    onWheel={(e) => {
                        // Let a regular mouse wheel scroll the bar sideways
                        if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY;
                    }}
                    className="no-scrollbar flex h-full items-center overflow-x-auto overflow-y-hidden"
                >
                    {loaded && (
                        <div
                            ref={tablistRef}
                            role="tablist"
                            aria-label="Form pages"
                            onBlur={(e) => {
                                if (
                                    !e.currentTarget.contains(e.relatedTarget)
                                ) {
                                    setFocusedId(null);
                                }
                            }}
                            className="fade-in relative mx-auto flex h-full w-max items-center px-4"
                        >
                            {chips.length > 1 && (
                                <div className="absolute inset-x-6 inset-y-0 max-sm:hidden">
                                    <DashedDivider />
                                </div>
                            )}
                            <DndContext
                                id="pages"
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                modifiers={[
                                    restrictToHorizontalAxis,
                                    restrictToFirstScrollableAncestor,
                                ]}
                                accessibility={{
                                    // Moves are read out by our own live region
                                    announcements: {
                                        onDragStart: () => undefined,
                                        onDragOver: () => undefined,
                                        onDragEnd: () => undefined,
                                        onDragCancel: () => undefined,
                                    },
                                    screenReaderInstructions: {
                                        draggable:
                                            'Press Space to pick up a page, arrow keys to move it, Space to drop it, Escape to cancel.',
                                    },
                                }}
                                measuring={{
                                    droppable: {
                                        strategy: MeasuringStrategy.Always,
                                    },
                                }}
                                onDragStart={({ active }) => {
                                    close();
                                    pages.startDrag(String(active.id));
                                }}
                                onDragOver={({ over }) => {
                                    if (over) pages.dragOver(String(over.id));
                                }}
                                onDragEnd={() => pages.endDrag(true)}
                                onDragCancel={() => pages.endDrag(false)}
                            >
                                <SortableContext
                                    items={chips.map((page) => page.id)}
                                    strategy={horizontalListSortingStrategy}
                                >
                                    {chips.map((page, index) => (
                                        <Fragment key={page.id}>
                                            {index > 0 && (
                                                <GapButton
                                                    label={`Insert page between ${chips[index - 1].name} and ${page.name}`}
                                                    isHidden={!!drag}
                                                    onClick={() =>
                                                        addPage(index)
                                                    }
                                                />
                                            )}
                                            <SortableChipWrapper
                                                id={page.id}
                                                isStill={!!isStill}
                                                isRaised={
                                                    page.id === shownSelectedId
                                                }
                                            >
                                                {(chipDrag) => (
                                                    <NavChip
                                                        page={{
                                                            ...page,
                                                            name: nameOf(page),
                                                        }}
                                                        position={positionOf(
                                                            page.id
                                                        )}
                                                        isSelected={
                                                            page.id ===
                                                            shownSelectedId
                                                        }
                                                        hasMenuButton={
                                                            page.id ===
                                                            selectedId
                                                        }
                                                        isMenuOpen={
                                                            page.id ===
                                                            openChipId
                                                        }
                                                        isTabStop={
                                                            page.id === tabStop
                                                        }
                                                        draft={
                                                            pages.renaming
                                                                ?.id === page.id
                                                                ? pages.renaming
                                                                      .draft
                                                                : null
                                                        }
                                                        drag={chipDrag}
                                                        onSelect={() =>
                                                            pages.select(
                                                                page.id
                                                            )
                                                        }
                                                        onStartRename={() =>
                                                            pages.startRename(
                                                                page.id
                                                            )
                                                        }
                                                        onDraftChange={
                                                            pages.changeDraft
                                                        }
                                                        onFinishRename={(
                                                            save,
                                                            fromKeyboard
                                                        ) => {
                                                            pages.finishRename(
                                                                save
                                                            );
                                                            if (fromKeyboard) {
                                                                focusChip(
                                                                    page.id
                                                                );
                                                            }
                                                        }}
                                                        onToggleMenu={() =>
                                                            settings.toggle(
                                                                page.id
                                                            )
                                                        }
                                                        onContextMenu={() => {
                                                            pages.select(
                                                                page.id
                                                            );
                                                            settings.open(
                                                                page.id
                                                            );
                                                        }}
                                                        onKeyDown={(e) =>
                                                            handleKeyDown(
                                                                e,
                                                                page,
                                                                index,
                                                                chipDrag
                                                            )
                                                        }
                                                        onFocus={() =>
                                                            setFocusedId(
                                                                page.id
                                                            )
                                                        }
                                                    />
                                                )}
                                            </SortableChipWrapper>
                                        </Fragment>
                                    ))}
                                </SortableContext>
                                <DragOverlay
                                    dropAnimation={isStill ? null : undefined}
                                >
                                    {held && (
                                        <div className="flex justify-center">
                                            <HeldChip
                                                name={held.name}
                                                position={positionOf(held.id)}
                                                hasMenuButton={
                                                    held.id === selectedId
                                                }
                                            />
                                        </div>
                                    )}
                                </DragOverlay>
                            </DndContext>
                        </div>
                    )}
                </div>
                {row.fades.left && (
                    <div className={`${fade} left-0 bg-linear-to-r`} />
                )}
                {row.fades.right && (
                    <div className={`${fade} right-0 bg-linear-to-l`} />
                )}
            </div>

            <div className="flex h-10 shrink-0 items-center border-l border-[var(--bar-line)] px-1.5 sm:pr-6 sm:pl-4">
                <NavNewPage onClick={() => addPage(chips.length)} />
            </div>

            {openIndex >= 0 && openChipId && (
                <SettingsMenu
                    pageId={openChipId}
                    index={openIndex}
                    count={chips.length}
                    hasReset={isNarrow}
                    onClose={(returnFocus) => {
                        close();
                        if (returnFocus) focusChip(openChipId);
                    }}
                    onRename={() => {
                        close();
                        pages.startRename(openChipId);
                    }}
                    onDuplicate={() => {
                        close();
                        focusChip(pages.duplicate(openChipId));
                    }}
                    onMove={(to) => {
                        close();
                        movePage(openChipId, to);
                    }}
                    onDelete={() => {
                        close();
                        removePage(openChipId);
                    }}
                    onReset={() => {
                        close();
                        focusChip(pages.reset());
                    }}
                />
            )}

            {pages.toast && (
                <Toast
                    key={pages.toast.key}
                    text={pages.toast.text}
                    onDismiss={pages.dismissToast}
                    onUndo={
                        pages.toast.canUndo
                            ? () => focusChip(pages.undo())
                            : undefined
                    }
                />
            )}
        </nav>
    );
}
