'use client';

import { useEffect, useRef, useState } from 'react';
import { useLeaveGhost } from '@/hooks/useLeaveGhost';

const TOAST_MS = 8000;

export default function Toast({
    text,
    onUndo,
    onDismiss,
}: {
    /** What just happened */
    text: string;
    /** Takes the change back, when there is one */
    onUndo?: () => void;
    /** Called once the toast has been up long enough */
    onDismiss: () => void;
}) {
    const [isHeld, setIsHeld] = useState(false);
    const [timeLeft] = useState({ ms: TOAST_MS });

    const toastRef = useRef<HTMLDivElement>(null);
    useLeaveGhost(toastRef, 0.12, 30);

    useEffect(() => {
        if (isHeld) return;
        const started = Date.now();
        const timer = window.setTimeout(onDismiss, timeLeft.ms);
        return () => {
            window.clearTimeout(timer);
            timeLeft.ms -= Date.now() - started;
        };
    }, [isHeld, onDismiss, timeLeft]);

    return (
        <div
            ref={toastRef}
            data-toast
            onPointerEnter={() => setIsHeld(true)}
            onPointerLeave={() => setIsHeld(false)}
            onFocus={() => setIsHeld(true)}
            onBlur={() => setIsHeld(false)}
            className={`toast-in shadow-transient fixed bottom-[calc(76px+env(safe-area-inset-bottom)+16px)] left-1/2 z-30 flex min-h-14 w-max max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-4 rounded-xl bg-[var(--float)] py-1.5 pl-4 text-sm text-[var(--ink)] sm:bottom-[104px] sm:min-h-12 ${
                onUndo ? 'pr-1.5' : 'pr-4'
            }`}
        >
            <span className="min-w-0 truncate">{text}</span>
            {onUndo && (
                <button
                    type="button"
                    onClick={onUndo}
                    className="ink-ring h-11 shrink-0 cursor-pointer rounded-md px-3 font-semibold hover:bg-[var(--row-hover)] sm:h-9"
                >
                    Undo
                </button>
            )}
        </div>
    );
}
