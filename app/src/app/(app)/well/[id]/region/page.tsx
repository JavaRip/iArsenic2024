'use client';
import dynamic from 'next/dynamic';

// Leaflet touches `window` at import time, so this view can't be server-rendered
const Geolocation = dynamic(
    () => import('@/views/Geolocation').then(mod => mod.default),
    { ssr: false }
);

export default function Page() {
    return <Geolocation />;
}
