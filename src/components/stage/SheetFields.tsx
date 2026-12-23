import type { PageKind } from '@/types/page';
import DateField from './DateField';

const body: Record<PageKind, string> = {
    welcome:
        "Our kiln fires twice a week and there is usually room on a shelf. Tell us what you've made and we'll fit it in. It takes about two minutes.",
    about: 'So we know whose pots are whose.',
    pieces: 'Measure the tallest one. Shelves are spaced to fit.',
    firing: 'Not sure? Pick bisque if the work is unglazed.',
    done: "Thanks. We'll email you when your shelf is booked. Pieces are ready about three days after firing.",
    blank: "Nothing on this page yet. Fields can't be added in this demo.",
};

const Field = ({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) => (
    <label className="flex flex-col gap-1.5 text-[13px] leading-[18px] font-medium">
        {label}
        {children}
    </label>
);

const Choice = ({
    type,
    name,
    label,
}: {
    type: 'radio' | 'checkbox';
    name?: string;
    label: string;
}) => (
    <label className="flex min-h-8 cursor-pointer items-center gap-3">
        <input type={type} name={name} className="ink-ring choice" />
        {label}
    </label>
);

/** The written body of a sample page. Typeable, never saved */
export default function SheetFields({
    pageId,
    kind,
}: {
    /** Keeps radio groups apart between copies of a page */
    pageId: string;
    kind: PageKind;
}) {
    return (
        <>
            <p className="mt-3">{body[kind]}</p>
            <div className="mt-6 flex flex-col gap-4 empty:hidden">
                {kind === 'about' && (
                    <>
                        <Field label="Full name">
                            <input className="field" autoComplete="off" />
                        </Field>
                        <Field label="Email">
                            <input
                                className="field"
                                type="email"
                                autoComplete="off"
                            />
                        </Field>
                        <Choice type="checkbox" label="I'm a studio member" />
                    </>
                )}
                {kind === 'pieces' && (
                    <>
                        <Field label="How many pieces?">
                            <input
                                className="field"
                                type="number"
                                min="0"
                                placeholder="6"
                            />
                        </Field>
                        <Field label="Tallest piece, in inches">
                            <input
                                className="field"
                                type="number"
                                min="0"
                                placeholder="7"
                            />
                        </Field>
                        <Field label="Clay">
                            <select className="field select-field">
                                <option>Stoneware</option>
                                <option>Porcelain</option>
                                <option>Earthenware</option>
                            </select>
                        </Field>
                    </>
                )}
                {kind === 'firing' && (
                    <>
                        <fieldset className="flex flex-col gap-1">
                            <legend className="sr-only">Firing</legend>
                            {[
                                'Bisque, cone 04',
                                'Glaze, cone 6',
                                'Glaze, cone 10',
                            ].map((label) => (
                                <Choice
                                    key={label}
                                    type="radio"
                                    name={`firing-${pageId}`}
                                    label={label}
                                />
                            ))}
                        </fieldset>
                        <Field label="Earliest drop-off day">
                            <DateField />
                        </Field>
                    </>
                )}
            </div>
        </>
    );
}
