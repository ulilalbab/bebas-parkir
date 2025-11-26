import { useState } from 'react';
import { Shop, UserLocation } from '@/types';

interface AddShopModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (shop: Shop) => void;
    userLocation: UserLocation | null;
}

export default function AddShopModal({ isOpen, onClose, onAdd, userLocation }: AddShopModalProps) {
    const [newShop, setNewShop] = useState({ name: '', type: 'Minimarket', lat: '', lng: '', notes: '' });

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const shop: Shop = {
            id: Date.now(),
            name: newShop.name,
            type: newShop.type,
            lat: parseFloat(newShop.lat),
            lng: parseFloat(newShop.lng),
            verified: false,
            notes: newShop.notes
        };
        onAdd(shop);
        setNewShop({ name: '', type: 'Minimarket', lat: '', lng: '', notes: '' });
    };

    const handleSimulateGoogleImport = () => {
        // Simulate async import
        setTimeout(() => {
            setNewShop(prev => ({
                ...prev,
                name: "Simulasi Cafe (Imported)",
                lat: "-6.200",
                lng: "106.816",
                notes: "Data diimpor dari Maps Business"
            }));
        }, 500);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <h3 className="font-bold text-lg">Tambah Lokasi Baru</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">Nama Toko</label>
                        <div className="flex gap-2">
                            <input
                                required
                                type="text"
                                className="flex-1 border p-2 rounded focus:ring-2 ring-emerald-500 outline-none"
                                placeholder="Contoh: Alfamart Dipatiukur"
                                value={newShop.name}
                                onChange={e => setNewShop({ ...newShop, name: e.target.value })}
                            />
                            <button
                                type="button"
                                onClick={handleSimulateGoogleImport}
                                className="text-xs bg-blue-100 text-blue-700 px-2 rounded hover:bg-blue-200"
                            >
                                Paste Maps Link
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Latitude</label>
                            <input
                                required
                                type="number" step="any"
                                className="w-full border p-2 rounded"
                                value={newShop.lat}
                                onChange={e => setNewShop({ ...newShop, lat: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Longitude</label>
                            <input
                                required
                                type="number" step="any"
                                className="w-full border p-2 rounded"
                                value={newShop.lng}
                                onChange={e => setNewShop({ ...newShop, lng: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="text-xs text-blue-600 cursor-pointer hover:underline" onClick={() => userLocation && setNewShop({ ...newShop, lat: userLocation.lat.toString(), lng: userLocation.lng.toString() })}>
                        📍 Gunakan lokasi saya saat ini
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase">Catatan</label>
                        <textarea
                            className="w-full border p-2 rounded h-20 text-sm"
                            placeholder="Info tambahan: parkir di sebelah kiri, gratis jam 8-10, dsb."
                            value={newShop.notes}
                            onChange={e => setNewShop({ ...newShop, notes: e.target.value })}
                        ></textarea>
                    </div>

                    <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition">
                        Simpan Lokasi
                    </button>
                </form>
            </div>
        </div>
    );
}
