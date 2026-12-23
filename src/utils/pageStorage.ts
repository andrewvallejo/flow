import type { Page } from '@/types/page';
import { samplePages, sampleStartId } from './samplePages';

const STORAGE_KEY = 'flow.v2';

export interface SavedPages {
    pages: Page[];
    selectedId: string;
}

const isPage = (value: unknown): value is Page => {
    const page = value as Partial<Page> | null;
    return (
        typeof page?.id === 'string' &&
        typeof page.name === 'string' &&
        typeof page.kind === 'string'
    );
};

/** The URL hash wins, then what was saved, then the sample */
export const loadPages = (hash: string): SavedPages => {
    let saved: SavedPages = {
        pages: samplePages,
        selectedId: sampleStartId,
    };

    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
        if (Array.isArray(parsed?.pages) && parsed.pages.every(isPage)) {
            saved = { pages: parsed.pages, selectedId: parsed.selectedId };
        }
    } catch {
        // Unreadable or blocked storage falls back to the sample
    }

    const { pages } = saved;
    const selectedId =
        [hash, saved.selectedId].find((id) => pages.some((p) => p.id === id)) ??
        pages[0]?.id ??
        '';

    return { pages, selectedId };
};

export const savePages = (saved: SavedPages) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
        // The demo still works without saving
    }
};

export const writeHash = (id: string, push: boolean) => {
    const url = id
        ? `#${id}`
        : `${window.location.pathname}${window.location.search}`;
    try {
        if (push && window.location.hash !== `#${id}`) {
            window.history.pushState(null, '', url);
        } else {
            window.history.replaceState(null, '', url);
        }
    } catch {
        // Safari refuses after too many calls; that costs the address only
    }
};
