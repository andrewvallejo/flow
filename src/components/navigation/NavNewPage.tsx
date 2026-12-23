import { PlusIcon } from '../icons/PlusIcon';

export default function NavNewPage({
    onClick,
}: {
    /** Adds a page at the end */
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-label="Add page"
            onClick={onClick}
            className="bar-ring flex size-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[var(--bar-line)] text-sm font-medium text-[#EEF1F7] transition-[background-color,scale] duration-75 hover:bg-[#1F3157] active:scale-[.97] sm:h-10 sm:w-auto sm:px-3"
        >
            <PlusIcon />
            <span className="hidden whitespace-nowrap sm:inline">Add page</span>
        </button>
    );
}
