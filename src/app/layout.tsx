import type { Metadata, Viewport } from 'next';
import { Recursive } from 'next/font/google';
import { themeScript } from '@/utils/theme';
import './globals.css';

const recursive = Recursive({
    subsets: ['latin'],
    axes: ['CASL', 'MONO'],
    display: 'swap',
    variable: '--font-recursive',
});

export const metadata: Metadata = {
    title: 'Flow',
    description: 'Made by Andrew Vallejo',
};

export const viewport: Viewport = {
    viewportFit: 'cover',
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={recursive.variable}
            // The theme script sets data-theme before React arrives
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="antialiased">{children}</body>
        </html>
    );
}
