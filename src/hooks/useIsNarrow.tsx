'use client';

import { useSyncExternalStore } from 'react';

/** Matches everything under Tailwind's `sm` breakpoint */
const QUERY = '(max-width: 639px)';

const subscribe = (onChange: () => void) => {
    const media = window.matchMedia(QUERY);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
};

/** True for the phone composition */
export const useIsNarrow = () =>
    useSyncExternalStore(
        subscribe,
        () => window.matchMedia(QUERY).matches,
        () => false
    );
