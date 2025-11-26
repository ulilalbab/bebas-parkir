'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Shop, UserLocation } from '@/types';

// Fix for default marker icons in Next.js/Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Component to update map view when center changes
function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
}

interface MapProps {
    center: [number, number];
    zoom: number;
    shops: Shop[];
    userLocation: UserLocation | null;
}

export default function Map({ center, zoom, shops, userLocation }: MapProps) {
    return (
        <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
            <ChangeView center={center} zoom={zoom} />
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* User Location Marker */}
            {userLocation && (
                <Marker
                    position={[userLocation.lat, userLocation.lng]}
                    icon={L.divIcon({
                        className: 'custom-div-icon',
                        html: `<div style="background-color: #3b82f6; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 0 4px #3b82f640;"></div>`,
                        iconSize: [20, 20],
                        iconAnchor: [10, 10]
                    })}
                >
                    <Popup>Lokasi Anda</Popup>
                </Marker>
            )}

            {/* Shop Markers */}
            {shops.map((shop) => (
                <Marker key={shop.id} position={[shop.lat, shop.lng]}>
                    <Popup>
                        <div className="font-sans">
                            <strong>{shop.name}</strong><br />
                            <span className="text-gray-600 text-xs">{shop.type}</span><br />
                            <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}`}
                                target="_blank"
                                className="text-emerald-600 text-xs font-bold no-underline"
                            >
                                Buka Maps {shop.distance ? `(${shop.distance.toFixed(1)} km)` : ''}
                            </a>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}
