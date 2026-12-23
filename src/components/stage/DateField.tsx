'use client';

import { useState } from 'react';

/** Reads as a placeholder until someone picks a day */
export default function DateField() {
    const [value, setValue] = useState('');

    return (
        <input
            type="date"
            className="field date-field"
            data-filled={value ? 'true' : undefined}
            value={value}
            onChange={(e) => setValue(e.target.value)}
        />
    );
}
