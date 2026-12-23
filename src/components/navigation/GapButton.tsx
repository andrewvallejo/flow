import { PlusIcon } from '../icons/PlusIcon';

export default function GapButton({
    label,
    isHidden,
    onClick,
}: {
    /** Says which two pages the new one lands between */
    label: string;
    /** Set while a chip is dragged, when the gaps would sit under chips */
    isHidden: boolean;
    /** Inserts a page here */
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onClick={onClick}
            className={`group relative -mx-0.5 flex h-11 w-6 shrink-0 cursor-pointer items-center justify-center outline-none [transition:width_140ms_cubic-bezier(0.16,1,0.3,1)] motion-reduce:[transition:none] sm:mx-0 sm:h-10 sm:w-8 sm:hover:w-14 sm:focus-visible:w-14 ${
                isHidden ? 'invisible' : ''
            }`}
        >
            <span className="flex size-1.5 items-center justify-center rounded-full bg-[#8494BC] text-[#162442] transition-all duration-150 group-hover:size-6 group-hover:bg-[var(--lit)] group-focus-visible:size-6 group-focus-visible:bg-[var(--lit)] group-focus-visible:ring-2 group-focus-visible:ring-[var(--lit)] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[var(--bar)]">
                <span className="scale-0 opacity-0 transition-all duration-150 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
                    <PlusIcon width={14} height={14} />
                </span>
            </span>
        </button>
    );
}
