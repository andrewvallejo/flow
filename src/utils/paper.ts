import { motionValue, type MotionValue } from 'motion';

interface Paper {
    x: MotionValue<number>;
    y: MotionValue<number>;
    rotate: MotionValue<number>;
}

const papers = new WeakMap<HTMLElement, Paper>();

/**
 * One sheet's position and tilt. Keeping the values lets a flight that is
 * caught midway carry its speed into the next one
 */
export const paperOf = (element: HTMLElement): Paper => {
    const known = papers.get(element);
    if (known) return known;

    const paper = {
        x: motionValue(0),
        y: motionValue(0),
        rotate: motionValue(0),
    };
    const draw = () => {
        const [x, y, rotate] = [paper.x, paper.y, paper.rotate].map((value) =>
            value.get()
        );
        element.style.transform =
            x || y || rotate
                ? `translate(${x}px, ${y}px) rotate(${rotate}deg)`
                : '';
    };
    Object.values(paper).forEach((value) => value.on('change', draw));
    papers.set(element, paper);
    return paper;
};
