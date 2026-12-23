import { memo } from 'react';
import type { PageKind } from '@/types/page';
import StrokeMark from '../StrokeMark';
import SheetFields from './SheetFields';

interface PageSheetProps {
    id: string;
    name: string;
    kind: PageKind;
    /** Zero-based position */
    index: number;
    /** How many pages there are */
    count: number;
    isSelected: boolean;
    /** Its chip is being dragged */
    isLifted: boolean;
    /** Selects the page at a position */
    onGo: (index: number) => void;
}

const primary =
    'ink-ring ml-auto h-11 cursor-pointer rounded-md bg-[var(--sheet-button)] px-5 font-semibold text-[var(--sheet-button-text)] sm:h-10';

function PageSheet({
    id,
    name,
    kind,
    index,
    count,
    isSelected,
    isLifted,
    onGo,
}: PageSheetProps) {
    const isFirst = index === 0;
    const isLast = index === count - 1;
    const twoDigits = (value: number) => String(value).padStart(2, '0');

    return (
        <div
            data-sheet={id}
            data-selected={isSelected ? 'true' : undefined}
            className={`relative h-full w-[calc(100vw-64px)] shrink-0 snap-center sm:h-[min(560px,calc(100%-48px))] sm:w-[420px] ${
                isSelected ? 'z-10' : ''
            }`}
        >
            <div
                data-paper
                onClick={isSelected ? undefined : () => onGo(index)}
                className={`sheet relative h-full rounded-[14px] ${
                    isSelected ? 'is-on' : ''
                } ${isLifted ? 'is-lifted' : ''}`}
            >
                {kind === 'welcome' && (
                    <StrokeMark className="cover-mark pointer-events-none absolute bottom-6 left-6 h-[148px] sm:bottom-10 sm:left-10" />
                )}
                <div
                    inert={!isSelected}
                    className="relative flex h-full flex-col p-6 [content-visibility:auto] sm:p-10"
                >
                    <span className="voice-mono">
                        {twoDigits(index + 1)} / {twoDigits(count)}
                    </span>
                    <div className="no-scrollbar -mx-1.5 mt-4 min-h-0 flex-1 overflow-y-auto px-1.5 pb-1.5 text-[15px] leading-6">
                        <h2 className="voice-casual -mb-0.5 line-clamp-3 min-h-[1lh] pb-0.5 text-[28px] leading-[30px] tracking-[-0.01em] break-words sm:text-[34px] sm:leading-9">
                            {name}
                        </h2>
                        <SheetFields pageId={id} kind={kind} />
                    </div>
                    <div className="flex shrink-0 items-center pt-4 text-sm">
                        {!isFirst && (
                            <button
                                type="button"
                                onClick={() => onGo(index - 1)}
                                className="ink-ring -ml-3 h-11 cursor-pointer rounded-md px-3 font-semibold sm:h-10"
                            >
                                Back
                            </button>
                        )}
                        {!isLast && (
                            <button
                                type="button"
                                onClick={() => onGo(index + 1)}
                                className={primary}
                            >
                                {isFirst ? 'Start' : 'Next'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default memo(PageSheet);
