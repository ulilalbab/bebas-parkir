import { Shop } from '@/types';

export const INITIAL_SHOPS: Shop[] = [
    { id: 1, name: "Indomaret Point Tebet", type: "Minimarket", lat: -6.228, lng: 106.854, verified: true, notes: "Parkir luas, satpam ramah, no pungli." },
    { id: 2, name: "FamilyMart Bulungan", type: "Minimarket", lat: -6.240, lng: 106.795, verified: true, notes: "Gratis tis." },
    { id: 3, name: "Apotek K-24 Margonda", type: "Apotek", lat: -6.370, lng: 106.830, verified: false, notes: "Biasanya gratis kalau malam." },
    { id: 4, name: "Lawson Cipete", type: "Minimarket", lat: -6.275, lng: 106.800, verified: true, notes: "Aman terkendali." },
];
