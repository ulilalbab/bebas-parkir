export interface Shop {
    id: number;
    name: string;
    type: string;
    lat: number;
    lng: number;
    verified: boolean;
    notes?: string;
    distance?: number;
}

export interface UserLocation {
    lat: number;
    lng: number;
}
