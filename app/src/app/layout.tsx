import type { Metadata } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import Providers from './providers';
import './globals.css';

export const metadata: Metadata = {
    title: 'iArsenic',
    description: 'Arsenic risk assessment for wells in Bangladesh',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="bn">
            <head>
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/icon?family=Material+Icons"
                />
                <script src="https://accounts.google.com/gsi/client" async />
            </head>
            <body className="bengali">
                <AppRouterCacheProvider>
                    <Providers>
                        {children}
                    </Providers>
                </AppRouterCacheProvider>
            </body>
        </html>
    );
}
