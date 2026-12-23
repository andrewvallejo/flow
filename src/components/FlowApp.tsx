'use client';

import { useEffect } from 'react';
import { usePages } from '@/hooks/usePages';
import { focusChip } from '@/utils/focusChip';
import Desk from './Desk';
import Header from './Header';
import NavBar from './navigation/NavBar';
import PageStage from './stage/PageStage';

export default function FlowApp() {
    const pages = usePages();
    const { undo } = pages;

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const isUndo =
                e.key.toLowerCase() === 'z' &&
                (e.metaKey || e.ctrlKey) &&
                !e.shiftKey;
            const isTyping = (e.target as Element).closest?.(
                'input:not([type="radio"], [type="checkbox"]), textarea, select, [contenteditable]'
            );
            if (!isUndo || isTyping) return;
            e.preventDefault();
            focusChip(undo());
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo]);

    const header = {
        ...pages,
        // The button disables itself, so hand the focus to the restored chip
        undo: () => {
            const id = undo();
            focusChip(id);
            return id;
        },
    };

    return (
        <div className="relative flex h-dvh flex-col overflow-hidden">
            <Desk />
            <Header pages={header} />
            <PageStage pages={pages} />
            <NavBar pages={pages} />
            <div data-live aria-live="polite" className="sr-only">
                {pages.announcement}
            </div>
        </div>
    );
}
