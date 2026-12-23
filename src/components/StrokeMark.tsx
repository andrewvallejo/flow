import { markPaths } from '@/utils/markPaths';

/** The two strokes of the mark as flat cut paper. Size and color come from CSS */
export default function StrokeMark({ className }: { className?: string }) {
    return (
        <svg aria-hidden="true" viewBox="80 20 330 474" className={className}>
            {markPaths.map((d) => (
                <path key={d} d={d} />
            ))}
        </svg>
    );
}
