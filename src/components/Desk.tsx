import { markPaths } from '@/utils/markPaths';

const [first, second] = markPaths;

/** The two strokes of the mark, enlarged, behind the stage */
export default function Desk() {
    return (
        <svg
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 h-full w-full"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
        >
            <rect width="1440" height="900" fill="var(--desk)" />
            <g
                transform="translate(-560 -470) scale(4.1)"
                fill="var(--desk-stroke-deep)"
            >
                <path d={first} />
                <path d={second} />
            </g>
            <path
                d={second}
                transform="translate(560 -900) scale(4.1)"
                fill="var(--desk-stroke-pale)"
            />
        </svg>
    );
}
