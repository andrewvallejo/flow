import { IconProps } from '@/types/icon';

export function DotsIcon({
    width = 16,
    height = 16,
    color = 'currentColor',
}: IconProps) {
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M3.5 8h.01M8 8h.01M12.5 8h.01"
                stroke={color}
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
