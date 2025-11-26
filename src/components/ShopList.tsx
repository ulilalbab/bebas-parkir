import { Shop } from '@/types';
import { MapPin, Navigation, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ShopListProps {
    shops: Shop[];
    onAddShop: () => void;
}

export default function ShopList({ shops, onAddShop }: ShopListProps) {
    if (shops.length === 0) {
        return (
            <div className="text-center py-10 text-gray-400">
                <MapPin className="w-12 h-12 mx-auto mb-2 opacity-20" />
                <p>Tidak ada toko bebas parkir di radius ini.</p>
                <button
                    onClick={onAddShop}
                    className="mt-4 text-emerald-600 font-semibold text-sm hover:underline"
                >
                    Tambahkan Toko Baru
                </button>
            </div>
        );
    }

    return (
        <div className="grid gap-3 sm:grid-cols-2 pb-20">
            {shops.map(shop => (
                <div key={shop.id} className="bg-white p-4 rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-bold text-gray-900">{shop.name}</h3>
                            <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">{shop.type}</span>
                        </div>
                        <div className="text-right">
                            <span className="block text-lg font-bold text-emerald-600">
                                {shop.distance?.toFixed(1)} <span className="text-xs font-normal">km</span>
                            </span>
                        </div>
                    </div>

                    <div className="mt-3 text-sm text-gray-600 bg-emerald-50 p-2 rounded border border-emerald-100">
                        <p className="flex items-start gap-1">
                            <CheckCircle2 size={14} className="mt-0.5 text-emerald-600 shrink-0" />
                            {shop.notes || "Dikonfirmasi bebas tukang parkir."}
                        </p>
                    </div>

                    <div className="mt-3 flex gap-2">
                        <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 bg-blue-50 text-blue-600 py-1.5 rounded-lg text-xs font-bold text-center flex items-center justify-center gap-1 hover:bg-blue-100 transition-colors"
                        >
                            <Navigation size={12} /> Navigasi
                        </a>
                        <button className="flex-1 bg-red-50 text-red-600 py-1.5 rounded-lg text-xs font-bold text-center flex items-center justify-center gap-1 hover:bg-red-100 transition-colors">
                            <AlertTriangle size={12} /> Lapor Pungli
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
