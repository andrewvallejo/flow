/** The line the chips sit on */
export default function DashedDivider() {
    return (
        <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-0 left-0 h-[1.5px] w-full -translate-y-1/2"
        >
            <line
                x1="0"
                y1="0.75"
                x2="100%"
                y2="0.75"
                stroke="var(--bar-line)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
            />
        </svg>
    );
}
