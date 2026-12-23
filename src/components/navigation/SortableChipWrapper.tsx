'use client';

import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import type { ChipDrag } from '@/types/navChip';

export default function SortableChipWrapper({
    id,
    isRaised,
    isStill,
    children,
}: {
    /** The page id */
    id: string;
    /** Keeps the selected chip above the fades of a full bar */
    isRaised: boolean;
    /** Reduced motion: chips snap to their new places */
    isStill: boolean;
    /** Renders the chip with what it needs to be dragged */
    children: (drag: ChipDrag) => React.ReactNode;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id,
        transition: {
            duration: 220,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        },
    });

    return (
        <div
            ref={setNodeRef}
            style={{
                transform: CSS.Translate.toString(transform),
                transition: isStill ? undefined : transition,
            }}
            className={`relative shrink-0 ${isRaised ? 'z-20' : ''}`}
        >
            <div className={isDragging ? 'opacity-0' : ''}>
                {children({
                    ref: setActivatorNodeRef,
                    attributes,
                    listeners,
                })}
            </div>
            {isDragging && (
                <div className="pointer-events-none absolute inset-0 rounded-[10px] border-[1.5px] border-dashed border-[var(--lit)] bg-[var(--bar)]" />
            )}
        </div>
    );
}
