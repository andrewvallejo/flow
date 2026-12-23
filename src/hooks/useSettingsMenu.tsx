'use client';

import { useCallback, useState } from 'react';

/** Tracks which chip has its menu open. SettingsMenu places itself against it */
export const useSettingsMenu = () => {
    const [openChipId, setOpenChipId] = useState<string | null>(null);

    const close = useCallback(() => setOpenChipId(null), []);
    const open = useCallback((chipId: string) => setOpenChipId(chipId), []);
    const toggle = useCallback(
        (chipId: string) =>
            setOpenChipId((prev) => (prev === chipId ? null : chipId)),
        []
    );

    return { openChipId, open, toggle, close };
};
