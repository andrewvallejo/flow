/** Focuses a chip once the next render has placed it, or Add page when none */
export const focusChip = (id: string) => {
    requestAnimationFrame(() => {
        const selector = id
            ? `[data-chip="${id}"] [role="tab"]`
            : 'nav [aria-label="Add page"]';
        document
            .querySelector<HTMLElement>(selector)
            ?.focus({ preventScroll: true });
    });
};
