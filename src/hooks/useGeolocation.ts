import { useState, useEffect } from 'react';
import { UserLocation } from '@/types';

type LocationStatus = 'loading' | 'success' | 'error' | 'denied';

export function useGeolocation() {
    const [location, setLocation] = useState<UserLocation | null>(null);
    const [status, setStatus] = useState<LocationStatus>('loading');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!navigator.geolocation) {
            setStatus('error');
            setError('Geolocation is not supported by this browser.');
            setLocation({ lat: -6.175, lng: 106.827 }); // Fallback Jakarta
            return;
        }

        const options = {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 0
        };

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
                setStatus('success');
            },
            (err) => {
                console.warn("Geolocation failed/denied.", err.message);
                setStatus('denied');
                setError(err.message);
                setLocation({ lat: -6.175, lng: 106.827 }); // Fallback Jakarta
            },
            options
        );
    }, []);

    return { location, status, error };
}
