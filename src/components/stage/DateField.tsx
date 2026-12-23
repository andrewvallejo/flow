'use client';

import { useState } from 'react';

/**
 * Safari on the Mac shows today in an empty date field and iPhones show nothing,
 * so until it is focused or filled we write the format ourselves
 */
export default function DateField() {
    const [value, setValue] = useState('');

    return (
        <span className="relative block">
            <input
                type="date"
                className="field date-field"
                data-filled={value ? 'true' : undefined}
                value={value}
                onChange={(e) => setValue(e.target.value)}
            />
            <span aria-hidden="true" className="date-hint">
                mm/dd/yyyy
            </span>
        </span>
    );
}
