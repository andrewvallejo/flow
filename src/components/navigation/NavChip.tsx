'use client';

import IconLabel from '@/components/IconLabel';
import { DragIcon } from '../icons/DragIcon';
import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface NavChipProps {
    /** Unique identifier for the chip */
    chipId?: string;
    /** Text label displayed on the chip */
    label?: string;
    /** Text label displayed on the chip */
    variant?: 'primary' | 'secondary';
    /** Event listeners for drag functionality */
    dragListeners?: React.HTMLAttributes<HTMLElement>;
    /** Indicates whether the chip is currently being dragged */
    isDragging?: boolean;
    /** Indicates whether the settings menu of this chip is open */
    isSettingsOpen?: boolean;
    /** A callback handler for creating a new chip */
    onClick?: (position: number) => void;
    /** A callback handler for opening or closing the settings of the active chip */
    onSettingsClick?: (chipId: string, chip: HTMLElement) => void;
    /** Content to be rendered inside the chip */
    children: React.ReactNode;
}

export default function NavChip({
    chipId = '',
    label = '',
    variant = 'primary',
    dragListeners,
    isDragging,
    isSettingsOpen,
    onClick,
    onSettingsClick,
    children,
}: NavChipProps) {
    const [isHovered, setIsHovered] = useState(false);

    const chipRef = useRef<HTMLButtonElement>(null);

    const searchParams = useSearchParams();
    const router = useRouter();

    const activeChip = searchParams.get('chip');
    const isActive = (activeChip ?? '1') === chipId;

    const handleChipClick = () => {
        if (!isActive) {
            onClick?.(Number(chipId));
            const params = new URLSearchParams(searchParams.toString());
            params.set('chip', chipId);
            router.push(`?${params.toString()}`);
        } else if (chipRef.current) {
            onSettingsClick?.(chipId, chipRef.current);
        }
    };

    useEffect(() => {
        if (isActive) {
            chipRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'nearest',
            });
        }
    }, [isActive]);

    return (
        <div className="relative z-10 shrink-0">
            <button
                ref={chipRef}
                type="button"
                onClick={handleChipClick}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`flex w-full cursor-pointer scroll-mx-10 items-center justify-stretch rounded-lg border whitespace-nowrap ${
                    variant === 'primary'
                        ? 'bg-[var(--color-button-primary)]'
                        : 'bg-[var(--color-button-secondary)]'
                } px-[0.25rem] py-[.4rem] transition-all duration-100 ease-in focus:shadow-[var(--shadow-focus)] focus:ring-[var(--color-icon-flag)] focus:outline-[.5px] ${
                    isActive
                        ? 'border-transparent bg-[var(--color-button-secondary)] shadow-[var(--shadow-active)]'
                        : 'border-[var(--color-border)] text-[var(--color-text-inactive)] hover:bg-[var(--color-button-hover)]'
                }`}
            >
                <IconLabel label={label} variant={variant}>
                    {children}
                </IconLabel>
                {isActive && variant !== 'secondary' && (
                    <span
                        {...dragListeners}
                        className="ml-1 cursor-grab touch-none focus:outline-none"
                        role="button"
                        tabIndex={-1}
                    >
                        <DragIcon
                            color={
                                isSettingsOpen
                                    ? 'var(--color-icon-flag)'
                                    : isHovered
                                      ? 'var(--color-chip-focus)'
                                      : isDragging
                                        ? 'var(--color-icon-active)'
                                        : ''
                            }
                        />
                    </span>
                )}
            </button>
        </div>
    );
}
