/**
 * Focuses a chip once the next render has placed it. An empty id means no page
 * is left, so Add page gets it; null means nothing changed
 */
export const focusChip = (id: string | null) => {
    if (id === null) return;
    requestAnimationFrame(() => {
        const selector = id
            ? `[data-chip="${id}"] [role="tab"]`
            : 'nav [aria-label="Add page"]';
        document
            .querySelector<HTMLElement>(selector)
            ?.focus({ preventScroll: true });
    });
};
