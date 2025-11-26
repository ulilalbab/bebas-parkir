'use client';

import { useState, useMemo } from 'react';
import {
  ParkingCircle,
  Plus,
  Search,
  Navigation,
  List,
  Map as MapIcon,
  Database,
  AlertTriangle
} from 'lucide-react';
import MapWrapper from '@/components/MapWrapper';
import ShopList from '@/components/ShopList';
import AddShopModal from '@/components/AddShopModal';
import BulkEditModal from '@/components/BulkEditModal';
import { useGeolocation } from '@/hooks/useGeolocation';
import { INITIAL_SHOPS } from '@/data/shops';
import { calculateDistance } from '@/utils/distance';
import { Shop } from '@/types';

export default function Home() {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [shops, setShops] = useState<Shop[]>(INITIAL_SHOPS);
  const [searchQuery, setSearchQuery] = useState('');
  const [maxDistance, setMaxDistance] = useState(5);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const { location: userLocation, status: locationStatus } = useGeolocation();

  const filteredShops = useMemo(() => {
    return shops.map(shop => {
      const dist = userLocation
        ? calculateDistance(userLocation.lat, userLocation.lng, shop.lat, shop.lng)
        : 0;
      return { ...shop, distance: dist };
    }).filter(shop => {
      const matchesSearch = shop.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDistance = userLocation ? (shop.distance || 0) <= maxDistance : true;
      return matchesSearch && matchesDistance;
    }).sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }, [shops, userLocation, searchQuery, maxDistance]);

  const handleAddShop = (shop: Shop) => {
    setShops([...shops, shop]);
    setShowAddModal(false);
  };

  const handleBulkSave = (newShops: Shop[]) => {
    setShops(newShops);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-800 font-sans overflow-hidden">

      {/* Header */}
      <header className="bg-emerald-600 text-white p-4 shadow-md z-20">
        <div className="flex justify-between items-center max-w-4xl mx-auto">
          <div className="flex items-center gap-2">
            <ParkingCircle className="w-8 h-8 text-yellow-300" />
            <div>
              <h1 className="text-xl font-bold tracking-tight">BebasParkir</h1>
              <p className="text-xs text-emerald-100">Database Toko Anti-Pungli</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-white text-emerald-700 px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1 hover:bg-emerald-50 transition-colors"
          >
            <Plus size={16} /> Tambah
          </button>
        </div>
      </header>

      {/* Controls & Filter */}
      <div className="bg-white border-b p-3 z-10">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Cari toko (Indomaret, Lawson...)"
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
              <Navigation size={14} className="text-blue-500" />
              <span className="hidden sm:inline">Jarak Maks:</span>
              <select
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="bg-transparent font-semibold focus:outline-none cursor-pointer"
              >
                <option value={1}>1 km</option>
                <option value={5}>5 km</option>
                <option value={10}>10 km</option>
                <option value={25}>25 km</option>
                <option value={9999}>Semua</option>
              </select>
            </div>

            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow text-emerald-600' : 'text-gray-500 hover:text-gray-700'}`}
                title="List View"
              >
                <List size={18} />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'map' ? 'bg-white shadow text-emerald-600' : 'text-gray-500 hover:text-gray-700'}`}
                title="Map View"
              >
                <MapIcon size={18} />
              </button>
            </div>

            <button
              onClick={() => setShowBulkModal(true)}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              title="Bulk Edit / Database"
            >
              <Database size={18} />
            </button>
          </div>

          {locationStatus === 'success' ? (
            <p className="text-xs text-emerald-600 flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              GPS Aktif: Radius {maxDistance}km
            </p>
          ) : locationStatus === 'loading' ? (
            <p className="text-xs text-orange-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"></span>
              Mencari lokasi...
            </p>
          ) : (
            <p className="text-xs text-red-500 flex items-center gap-1">
              <AlertTriangle size={10} />
              Lokasi Default (GPS Error/Denied)
            </p>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative">

        {/* LIST VIEW */}
        {viewMode === 'list' && (
          <div className="h-full overflow-y-auto p-4 max-w-4xl mx-auto">
            <ShopList shops={filteredShops} onAddShop={() => setShowAddModal(true)} />
          </div>
        )}

        {/* MAP VIEW */}
        {viewMode === 'map' && (
          <div className="h-full w-full relative">
            <MapWrapper
              center={userLocation ? [userLocation.lat, userLocation.lng] : [-6.175, 106.827]}
              zoom={13}
              shops={filteredShops}
              userLocation={userLocation}
            />

            <button
              className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white px-4 py-2 rounded-full shadow-lg text-sm font-bold text-gray-700 z-[400] flex items-center gap-2 hover:bg-gray-50 transition-colors"
              onClick={() => setViewMode('list')}
            >
              <List size={16} /> Lihat Daftar
            </button>
          </div>
        )}
      </div>

      <AddShopModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddShop}
        userLocation={userLocation}
      />

      <BulkEditModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        shops={shops}
        onSave={handleBulkSave}
      />

    </div>
  );
}
