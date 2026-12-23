export default function IconLabel({
    label,
    children,
}: {
    /** Text shown beside the icon */
    label: string;
    /** The icon */
    children: React.ReactNode;
}) {
    return (
        <span className="flex items-center gap-2.5">
            {children}
            <span>{label}</span>
        </span>
    );
}
