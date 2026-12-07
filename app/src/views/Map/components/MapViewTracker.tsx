'use client';

import { useMapEvents } from 'react-leaflet';
import { MapView } from '../mapUrlState';

interface props {
    onViewChange: (view: MapView) => void
}

// Reports the map's centre and zoom after each pan or zoom
export default function MapViewTracker({ onViewChange }: props) {
    useMapEvents({
        moveend: (e) => {
            const map = e.target;
            const center = map.getCenter();
            onViewChange({ lat: center.lat, lng: center.lng, zoom: map.getZoom() });
        },
    });

    return null;
}
