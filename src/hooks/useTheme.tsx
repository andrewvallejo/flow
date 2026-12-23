'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { chooseTheme, hasChosenTheme, readTheme } from '@/utils/theme';

const subscribe = (onChange: () => void) => {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, {
        attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
};

/** Day or night: the system's until someone presses the switch */
export const useTheme = () => {
    const theme = useSyncExternalStore(subscribe, readTheme, () => 'day');

    useEffect(() => {
        const system = window.matchMedia('(prefers-color-scheme: dark)');
        const follow = () => {
            if (hasChosenTheme()) return;
            document.documentElement.dataset.theme = system.matches
                ? 'night'
                : 'day';
        };
        system.addEventListener('change', follow);
        return () => system.removeEventListener('change', follow);
    }, []);

    const toggle = () => chooseTheme(theme === 'night' ? 'day' : 'night');

    return { theme, toggle };
};
