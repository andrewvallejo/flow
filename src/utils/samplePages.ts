import type { Page } from '@/types/page';

export const formName = 'Kiln share: book a firing';

/** A first visit opens here, with paper on both sides */
export const sampleStartId = 'your-pieces';

export const samplePages: Page[] = [
    { id: 'welcome', name: 'Welcome', kind: 'welcome' },
    { id: 'about-you', name: 'About you', kind: 'about' },
    { id: 'your-pieces', name: 'Your pieces', kind: 'pieces' },
    { id: 'firing', name: 'Firing', kind: 'firing' },
    { id: 'all-set', name: 'All set', kind: 'done' },
];
