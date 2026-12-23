import { IconProps } from '@/types/icon';

export function FlagIcon({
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
                d="M3.5 14V3c1.5-.9 3-.8 4.5-.2s3 .8 4.5-.1v6.8c-1.5.9-3 .7-4.5.1s-3-.7-4.5.2"
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
