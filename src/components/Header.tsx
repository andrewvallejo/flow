import type { Pages } from '@/hooks/usePages';
import { formName } from '@/utils/samplePages';
import { UndoIcon } from './icons/UndoIcon';
import ThemeSwitch from './ThemeSwitch';

const twoDigits = (value: number) => String(value).padStart(2, '0');

export default function Header({
    pages,
}: {
    /** The shared page state and commands */
    pages: Pages;
}) {
    const { loaded, shownPages, shownSelectedId, previous } = pages;
    const position =
        shownPages.findIndex((page) => page.id === shownSelectedId) + 1;
    const undoName = previous ? `Undo ${previous.label}` : 'Undo';
    const textButton =
        'desk-ring h-8 cursor-pointer rounded-md px-2 hover:bg-[var(--desk-hover)] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

    return (
        <header className="relative flex h-12 shrink-0 items-center justify-between gap-3 pr-1 pl-4 text-sm font-semibold text-[var(--desk-text)] sm:h-14 sm:px-6">
            <h1 className="min-w-0 truncate">
                {formName}
                <span className="ml-3 hidden font-medium text-[var(--desk-muted)] sm:inline">
                    Sample form
                </span>
            </h1>
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
                {loaded && (
                    <span className="voice-mono mr-3 text-[var(--desk-muted)]">
                        {twoDigits(position)} / {twoDigits(shownPages.length)}
                    </span>
                )}
                <ThemeSwitch />
                <button
                    type="button"
                    className={textButton}
                    disabled={!previous}
                    aria-label={undoName}
                    title={undoName}
                    onClick={pages.undo}
                >
                    Undo
                </button>
                <button
                    type="button"
                    className={`${textButton} -mr-2`}
                    onClick={pages.reset}
                >
                    Reset sample
                </button>
            </div>
            <div className="flex shrink-0 sm:hidden">
                <ThemeSwitch />
                <button
                    type="button"
                    className={`${textButton} flex !h-11 w-11 shrink-0 items-center justify-center`}
                    disabled={!previous}
                    aria-label={undoName}
                    onClick={pages.undo}
                >
                    <UndoIcon width={20} height={20} />
                </button>
            </div>
        </header>
    );
}
