'use client';

import { useLayoutEffect } from 'react';
import { leaveGhost } from '@/utils/ghost';

/** Fades out a copy of the element when it unmounts */
export const useLeaveGhost = (
    ref: React.RefObject<HTMLElement | null>,
    duration: number,
    zIndex: number
) => {
    useLayoutEffect(() => {
        const node = ref.current;
        return () => {
            if (!node) return;
            const rect = node.getBoundingClientRect();
            // Development runs effects twice; only a removed node has left
            queueMicrotask(() => {
                if (!node.isConnected) {
                    leaveGhost(
                        node,
                        rect,
                        { opacity: 0 },
                        { duration, zIndex }
                    );
                }
            });
        };
    }, [ref, duration, zIndex]);
};
