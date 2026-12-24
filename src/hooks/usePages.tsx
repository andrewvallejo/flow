'use client';

import { arrayMove } from '@dnd-kit/sortable';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Page } from '@/types/page';
import { loadPages, savePages, writeHash } from '@/utils/pageStorage';
import { samplePages, sampleStartId } from '@/utils/samplePages';

/** Where the latest selection came from, so the stage knows how to follow it */
export type SelectionSource = 'load' | 'command' | 'scroll';

interface PagesState {
    loaded: boolean;
    pages: Page[];
    selectedId: string;
    source: SelectionSource;
    /** The one step back, with what it will undo */
    previous: { pages: Page[]; selectedId: string; label: string } | null;
    renaming: { id: string; draft: string } | null;
    /**
     * The order under a chip that is still being dragged. `lean` is the way it
     * is being dragged: 0 until the first crossing
     */
    drag: { heldId: string; order: Page[]; lean: number } | null;
    toast: { key: number; text: string; canUndo: boolean } | null;
    announcement: string;
}

const initialState: PagesState = {
    loaded: false,
    pages: [],
    selectedId: '',
    source: 'load',
    previous: null,
    renaming: null,
    drag: null,
    toast: null,
    announcement: '',
};

export const MAX_NAME_LENGTH = 60;

const MISSING_PAGE = "That page isn't in this browser";

const createId = () => `page-${Math.random().toString(36).slice(2, 8)}`;

const describePosition = (pages: Page[], id: string) => {
    const index = pages.findIndex((page) => page.id === id);
    return `${pages[index].name}, position ${index + 1} of ${pages.length}`;
};

/**
 * Owns the pages, the selection, the one-level undo, saving and hash history.
 * The bar, the stage, the menu and the keyboard all call these commands. The
 * ones that change the list return the page to focus, or null when they did
 * nothing. A held page keeps the list still: its order is already worked out,
 * so a change in the meantime would be lost on the drop
 */
export const usePages = () => {
    const [state, setState] = useState(initialState);
    const stateRef = useRef(state);

    const listeners = useRef(new Set<() => void>());

    /** Lets motion measure the old list before a change is rendered */
    const beforeChange = useCallback((listener: () => void) => {
        listeners.current.add(listener);
        return () => {
            listeners.current.delete(listener);
        };
    }, []);

    const update = useCallback((patch: Partial<PagesState>) => {
        listeners.current.forEach((listener) => listener());
        stateRef.current = { ...stateRef.current, ...patch };
        setState(stateRef.current);
    }, []);

    /** A change to the list itself, which Undo can take back */
    const change = useCallback(
        (
            label: string,
            pages: Page[],
            selectedId: string,
            extra?: Partial<PagesState>
        ) => {
            const current = stateRef.current;
            update({
                pages,
                selectedId,
                source: 'command',
                previous: {
                    pages: current.pages,
                    selectedId: current.selectedId,
                    label,
                },
                toast: null,
                ...extra,
            });
        },
        [update]
    );

    const select = useCallback(
        (id: string) => {
            if (id === stateRef.current.selectedId) return;
            writeHash(id, true);
            update({ selectedId: id, source: 'command' });
        },
        [update]
    );

    /** Follows a swipe while it is still moving */
    const swipeSelect = useCallback(
        (id: string) => {
            if (id === stateRef.current.selectedId) return;
            update({ selectedId: id, source: 'scroll' });
        },
        [update]
    );

    /**
     * The URL waits for the swipe to end (Safari limits history calls), and
     * swiping adds no history
     */
    const settleSwipe = useCallback(() => {
        const { selectedId } = stateRef.current;
        if (window.location.hash !== `#${selectedId}`) {
            writeHash(selectedId, false);
        }
    }, []);

    const insert = useCallback(
        (index: number) => {
            if (stateRef.current.drag) return;
            const page: Page = {
                id: createId(),
                name: 'Untitled page',
                kind: 'blank',
            };
            const pages = stateRef.current.pages.toSpliced(index, 0, page);
            writeHash(page.id, true);
            change(`add ${page.name}`, pages, page.id, {
                renaming: { id: page.id, draft: page.name },
                announcement: describePosition(pages, page.id),
            });
        },
        [change]
    );

    const duplicate = useCallback(
        (id: string) => {
            const { pages, drag } = stateRef.current;
            if (drag) return null;
            const index = pages.findIndex((page) => page.id === id);
            const source = pages[index];
            const copy = {
                ...source,
                id: createId(),
                name: `${source.name} copy`.slice(0, MAX_NAME_LENGTH),
            };
            const next = pages.toSpliced(index + 1, 0, copy);
            writeHash(copy.id, true);
            change(`duplicate ${source.name}`, next, copy.id, {
                announcement: describePosition(next, copy.id),
            });
            return copy.id;
        },
        [change]
    );

    const move = useCallback(
        (id: string, to: number) => {
            const { pages, selectedId, drag } = stateRef.current;
            const from = pages.findIndex((page) => page.id === id);
            if (drag || from < 0 || to === from || !pages[to]) return;
            const next = arrayMove(pages, from, to);
            change(`move ${pages[from].name}`, next, selectedId, {
                announcement: describePosition(next, id),
            });
        },
        [change]
    );

    const remove = useCallback(
        (id: string) => {
            const { pages, selectedId, drag } = stateRef.current;
            const index = pages.findIndex((page) => page.id === id);
            if (drag || index < 0) return null;
            const next = pages.toSpliced(index, 1);
            const neighborId = (next[index] ?? next[index - 1])?.id ?? '';
            const nextSelected = id === selectedId ? neighborId : selectedId;
            writeHash(nextSelected, false);
            change(`delete ${pages[index].name}`, next, nextSelected, {
                toast: {
                    key: Date.now(),
                    text: `Deleted "${pages[index].name}"`,
                    canUndo: true,
                },
                announcement: `Deleted ${pages[index].name}`,
            });
            return neighborId;
        },
        [change]
    );

    const undo = useCallback(() => {
        const { previous, drag } = stateRef.current;
        if (drag || !previous) return null;
        writeHash(previous.selectedId, false);
        update({
            pages: previous.pages,
            selectedId: previous.selectedId,
            source: 'command',
            previous: null,
            renaming: null,
            toast: null,
            announcement: `Undid ${previous.label}`,
        });
        return previous.selectedId;
    }, [update]);

    const reset = useCallback(() => {
        if (stateRef.current.drag) return null;
        const selectedId = sampleStartId;
        writeHash(selectedId, false);
        change('reset', samplePages, selectedId, {
            renaming: null,
            announcement: 'Sample form restored',
        });
        return selectedId;
    }, [change]);

    const startRename = useCallback(
        (id: string) => {
            const page = stateRef.current.pages.find((p) => p.id === id);
            if (!page) return;
            select(id);
            update({ renaming: { id, draft: page.name } });
        },
        [select, update]
    );

    const changeDraft = useCallback(
        (draft: string) => {
            const { renaming } = stateRef.current;
            if (renaming) update({ renaming: { ...renaming, draft } });
        },
        [update]
    );

    const finishRename = useCallback(
        (save: boolean) => {
            const { renaming, pages, selectedId } = stateRef.current;
            if (!renaming) return;
            const page = pages.find((p) => p.id === renaming.id);
            const name = renaming.draft.trim();
            if (!save || !page || !name || name === page.name) {
                update({ renaming: null });
                return;
            }
            change(
                `rename ${page.name}`,
                pages.map((p) => (p === page ? { ...p, name } : p)),
                selectedId,
                { renaming: null }
            );
        },
        [change, update]
    );

    const startDrag = useCallback(
        (heldId: string) =>
            update({
                drag: { heldId, order: stateRef.current.pages, lean: 0 },
                source: 'command',
            }),
        [update]
    );

    const dragOver = useCallback(
        (overId: string) => {
            const { drag, pages } = stateRef.current;
            if (!drag) return;
            const from = pages.findIndex((p) => p.id === drag.heldId);
            const to = pages.findIndex((p) => p.id === overId);
            const order = arrayMove(pages, from, to);
            const was = drag.order.findIndex((p) => p.id === drag.heldId);
            const lean = Math.sign(to - was) || drag.lean;
            update({
                drag: { ...drag, order, lean },
                announcement: describePosition(order, drag.heldId),
            });
        },
        [update]
    );

    /** Dropping keeps the previewed order and lights the page that was held */
    const endDrag = useCallback(
        (save: boolean) => {
            const { drag, pages, selectedId } = stateRef.current;
            if (!drag) return;
            if (!save) {
                update({ drag: null, source: 'command' });
                return;
            }
            const { heldId, order } = drag;
            const moved = order.some((page, i) => page !== pages[i]);
            if (heldId !== selectedId) writeHash(heldId, false);
            if (!moved) {
                update({ drag: null, selectedId: heldId, source: 'command' });
                return;
            }
            const held = pages.find((p) => p.id === heldId);
            change(`move ${held?.name}`, order, heldId, {
                drag: null,
                announcement: describePosition(order, heldId),
            });
        },
        [change, update]
    );

    const dismissToast = useCallback(() => update({ toast: null }), [update]);

    useEffect(() => {
        const linkedId = window.location.hash.slice(1);
        const saved = loadPages(linkedId);
        writeHash(saved.selectedId, false);
        update({ ...saved, loaded: true });
        // Pages are kept in the browser, so a link can name one that isn't here
        if (linkedId && linkedId !== saved.selectedId) {
            update({
                toast: { key: 0, text: MISSING_PAGE, canUndo: false },
                announcement: MISSING_PAGE,
            });
        }
    }, [update]);

    useEffect(() => {
        if (state.loaded) {
            savePages({ pages: state.pages, selectedId: state.selectedId });
        }
    }, [state.loaded, state.pages, state.selectedId]);

    useEffect(() => {
        const handlePopState = () => {
            const id = window.location.hash.slice(1);
            const { pages, selectedId } = stateRef.current;
            if (pages.some((page) => page.id === id)) {
                update({ selectedId: id, source: 'command' });
            } else {
                writeHash(selectedId, false);
            }
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [update]);

    /** What both the bar and the stage show, so they can't disagree */
    const draftName = (page: Page) =>
        state.renaming?.id === page.id
            ? { ...page, name: state.renaming.draft }
            : page;

    return {
        ...state,
        beforeChange,
        shownPages: (state.drag?.order ?? state.pages).map(draftName),
        shownSelectedId: state.drag?.heldId ?? state.selectedId,
        select,
        swipeSelect,
        settleSwipe,
        insert,
        duplicate,
        move,
        remove,
        undo,
        reset,
        startRename,
        changeDraft,
        finishRename,
        startDrag,
        dragOver,
        endDrag,
        dismissToast,
    };
};

export type Pages = ReturnType<typeof usePages>;
