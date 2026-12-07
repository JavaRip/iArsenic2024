'use client';
import dynamic from 'next/dynamic';

const Map = dynamic(
    () => import('@/views/Map').then(mod => mod.default || (mod as any).Map),
    { ssr: false }
);

export default function MapPage() {
    return <Map />;
}
