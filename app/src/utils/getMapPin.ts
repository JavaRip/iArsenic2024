'use client';

import markerShadowImg from 'leaflet/dist/images/marker-shadow.png';
import L from "leaflet";

const markerShadow = typeof markerShadowImg === 'string' ? markerShadowImg : (markerShadowImg as any).src;

export default function getMapPin(color: string = 'blue') {
    return L.icon({
        iconUrl: `/map-markers/${color}.png`,
        shadowUrl: markerShadow,
        iconSize: [25, 41],
        shadowSize: [41, 41],
        iconAnchor: [12, 41],
        shadowAnchor: [12, 41],
        popupAnchor: [1, -34],
    });
}
