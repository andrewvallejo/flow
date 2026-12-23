'use client';

import { useTheme } from '@/hooks/useTheme';
import { MoonIcon } from './icons/MoonIcon';
import { SunIcon } from './icons/SunIcon';

export default function ThemeSwitch() {
    const { theme, toggle } = useTheme();
    const label = theme === 'night' ? 'Switch to day' : 'Switch to night';

    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onClick={toggle}
            className="desk-ring flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-[var(--desk-hover)] sm:size-9"
        >
            {/* CSS picks the glyph, so the right one is there on first paint */}
            <span className="sun-glyph">
                <SunIcon width={20} height={20} />
            </span>
            <span className="moon-glyph">
                <MoonIcon width={20} height={20} />
            </span>
        </button>
    );
}
