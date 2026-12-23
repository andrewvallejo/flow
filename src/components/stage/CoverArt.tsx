import type { PageKind } from '@/types/page';
import StrokeMark from '../StrokeMark';

/** Where the two strokes sit on the front and back of the form */
const placement: Partial<Record<PageKind, string>> = {
    welcome: 'bottom-[-59%] left-[16%] h-[136%]',
    done: 'right-[10%] bottom-[-46%] h-[120%] rotate-180',
};

/** The mark drawn huge and cropped by the paper, behind the text */
export default function CoverArt({ kind }: { kind: PageKind }) {
    if (!placement[kind]) return null;
    return (
        <StrokeMark
            className={`cover-mark pointer-events-none absolute aspect-[330/474] ${placement[kind]}`}
        />
    );
}
