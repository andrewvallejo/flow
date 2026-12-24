'use client';

import { useCallback, useEffect, useRef } from 'react';

import type { Pages } from '@/hooks/usePages';
import { useFlip } from '@/hooks/useFlip';
import { useSheetScroll } from '@/hooks/useSheetScroll';
import { focusChip } from '@/utils/focusChip';
import { sheetMotion } from '@/utils/pageMotion';
import StrokeMark from '../StrokeMark';
import PageSheet from './PageSheet';

export default function PageStage({
    pages,
}: {
    /** The shared page state and commands */
    pages: Pages;
}) {
    const { loaded, shownPages, shownSelectedId, drag } = pages;
    const scroll = useSheetScroll({
        order: shownPages.map((page) => page.id).join(),
        selectedId: shownSelectedId,
        source: pages.source,
        isDragging: !!drag,
        onSwipe: pages.swipeSelect,
        onSettle: pages.settleSwipe,
    });
    // After the scroll hook, so the row has re-centered before sheets measure
    useFlip({
        containerRef: scroll.rowRef,
        attribute: 'data-sheet',
        order: shownPages.map((page) => page.id).join(),
        loaded,
        beforeChange: pages.beforeChange,
        motion: sheetMotion,
    });
    const shown = useRef(shownPages);
    useEffect(() => {
        shown.current = shownPages;
    });
    const { select } = pages;
    const go = useCallback(
        (to: number) => select(shown.current[to].id),
        [select]
    );
    const isEmpty = loaded && !shownPages.length;
    const emptyButton =
        'desk-ring h-11 cursor-pointer rounded-[10px] px-5 text-sm font-semibold';

    return (
        <main className="relative min-h-0 flex-1">
            <div
                ref={scroll.rowRef}
                onScroll={scroll.handleScroll}
                onPointerDown={scroll.takeOver}
                onTouchStart={scroll.touchStart}
                onTouchEnd={scroll.touchEnd}
                onTouchCancel={scroll.touchEnd}
                onWheel={scroll.takeOver}
                className={`no-scrollbar absolute inset-0 flex items-center gap-4 overflow-x-auto overflow-y-hidden px-8 pt-2 pb-4 sm:gap-10 sm:px-[calc(50%-210px)] sm:pt-6 sm:pb-20 ${
                    drag ? '' : 'snap-x snap-mandatory'
                } ${loaded ? 'fade-in' : ''}`}
            >
                {shownPages.map((page, index) => (
                    <PageSheet
                        key={page.id}
                        id={page.id}
                        name={page.name}
                        kind={page.kind}
                        index={index}
                        count={shownPages.length}
                        isSelected={page.id === shownSelectedId}
                        isLifted={page.id === drag?.heldId}
                        lean={page.id === drag?.heldId ? drag.lean : 0}
                        onGo={go}
                    />
                ))}
            </div>
            {isEmpty && (
                <div className="fade-in absolute inset-0 flex flex-col items-center justify-center gap-4 text-[var(--desk-text)]">
                    <StrokeMark className="cut-mark h-[148px]" />
                    <p className="font-semibold">No pages yet.</p>
                    <button
                        type="button"
                        onClick={() => pages.insert(0)}
                        className={`${emptyButton} bg-[var(--desk-text)] text-[var(--on-desk-text)]`}
                    >
                        Add page
                    </button>
                    <button
                        type="button"
                        onClick={() => focusChip(pages.reset())}
                        className={`${emptyButton} sm:hidden`}
                    >
                        Reset sample
                    </button>
                </div>
            )}
        </main>
    );
}
