import type { Metadata, Viewport } from 'next';
import { Recursive } from 'next/font/google';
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
        <html lang="en" className={recursive.variable}>
            <body className="antialiased">{children}</body>
        </html>
    );
}
