'use client';
import dynamic from 'next/dynamic';

// Leaflet touches `window` at import time, so this view can't be server-rendered
const Well = dynamic(
    () => import('@/views/Well').then(mod => mod.default),
    { ssr: false }
);

export default function Page() {
    return <Well />;
}
