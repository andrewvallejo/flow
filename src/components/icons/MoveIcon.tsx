export function MoveIcon({
    direction,
}: {
    /** Which way the arrow points */
    direction: 'left' | 'right';
}) {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={direction === 'left' ? 'rotate-180' : ''}
        >
            <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
