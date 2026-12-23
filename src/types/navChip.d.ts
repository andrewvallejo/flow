import type {
    DraggableAttributes,
    DraggableSyntheticListeners,
} from '@dnd-kit/core';

/** What the sortable wrapper hands the chip so its page button can drag */
export interface ChipDrag {
    ref: (element: HTMLElement | null) => void;
    attributes: DraggableAttributes;
    listeners: DraggableSyntheticListeners;
}
