'use client';

import type { Pages } from '@/hooks/usePages';
import { useSheetScroll } from '@/hooks/useSheetScroll';
import { markPaths } from '@/utils/markPaths';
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
        onSettle: pages.swipeSelect,
    });
    const isEmpty = loaded && !shownPages.length;
    const emptyButton =
        'desk-ring h-11 cursor-pointer rounded-[10px] px-5 text-sm font-semibold';

    return (
        <main className="relative min-h-0 flex-1">
            <div
                ref={scroll.rowRef}
                onScroll={scroll.handleScroll}
                onPointerDown={scroll.takeOver}
                onTouchStart={scroll.takeOver}
                onWheel={scroll.takeOver}
                className={`no-scrollbar absolute inset-0 flex items-center gap-4 overflow-x-auto overflow-y-hidden px-8 pt-2 pb-4 sm:gap-10 sm:px-[calc(50%-210px)] sm:py-0 ${
                    drag ? '' : 'snap-x snap-mandatory'
                } ${loaded ? 'fade-in' : ''}`}
            >
                {shownPages.map((page, index) => (
                    <PageSheet
                        key={page.id}
                        page={page}
                        index={index}
                        count={shownPages.length}
                        isSelected={page.id === shownSelectedId}
                        isLifted={page.id === drag?.heldId}
                        onGo={(to) => pages.select(shownPages[to].id)}
                    />
                ))}
            </div>
            {isEmpty && (
                <div className="fade-in absolute inset-0 flex flex-col items-center justify-center gap-4 text-[var(--desk-text)]">
                    <svg
                        aria-hidden="true"
                        height="96"
                        viewBox="80 20 330 474"
                        fill="var(--desk-stroke-deep)"
                    >
                        {markPaths.map((d) => (
                            <path key={d} d={d} />
                        ))}
                    </svg>
                    <p className="font-semibold">No pages yet.</p>
                    <button
                        type="button"
                        onClick={() => pages.insert(0)}
                        className={`${emptyButton} bg-[var(--desk-text)] text-[var(--desk)]`}
                    >
                        Add page
                    </button>
                    <button
                        type="button"
                        onClick={pages.reset}
                        className={`${emptyButton} sm:hidden`}
                    >
                        Reset sample
                    </button>
                </div>
            )}
        </main>
    );
}
