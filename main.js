import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  MapPin, 
  Navigation, 
  Plus, 
  Search, 
  List, 
  Map as MapIcon, 
  Database, 
  AlertTriangle,
  CheckCircle2,
  ParkingCircle
} from 'lucide-react';

// --- Dummy Data Awal ---
const INITIAL_SHOPS = [
  { id: 1, name: "Indomaret Point Tebet", type: "Minimarket", lat: -6.228, lng: 106.854, verified: true, notes: "Parkir luas, satpam ramah, no pungli." },
  { id: 2, name: "FamilyMart Bulungan", type: "Minimarket", lat: -6.240, lng: 106.795, verified: true, notes: "Gratis tis." },
  { id: 3, name: "Apotek K-24 Margonda", type: "Apotek", lat: -6.370, lng: 106.830, verified: false, notes: "Biasanya gratis kalau malam." },
  { id: 4, name: "Lawson Cipete", type: "Minimarket", lat: -6.275, lng: 106.800, verified: true, notes: "Aman terkendali." },
];

// --- Utility: Hitung Jarak (Haversine Formula) ---
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 9999;
  const R = 6371; // Radius bumi dalam km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c; 
};

export default function BebasParkirApp() {
  // State
  const [viewMode, setViewMode] = useState('list');
  const [shops, setShops] = useState(INITIAL_SHOPS);
  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('loading'); // 'loading', 'success', 'error', 'denied'
  const [searchQuery, setSearchQuery] = useState('');
  const [maxDistance, setMaxDistance] = useState(5);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  
  // State form
  const [newShop, setNewShop] = useState({ name: '', type: 'Minimarket', lat: '', lng: '', notes: '' });
  const [bulkData, setBulkData] = useState(JSON.stringify(INITIAL_SHOPS, null, 2));

  // Refs untuk Leaflet
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  // 1. Load Leaflet Scripts & Styles secara manual
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => {
      // Trigger map init jika viewMode adalah map
      if (viewMode === 'map') initMap();
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup script tags is complicated
    };
  }, []);

  // 2. Get User Location (Improved with options & error handling)
  useEffect(() => {
    if (!navigator.geolocation) {
      console.log("Geolocation is not supported by this browser.");
      setLocationStatus('error');
      setUserLocation({ lat: -6.175, lng: 106.827 }); // Fallback Jakarta
      return;
    }

    const options = {
      enableHighAccuracy: false, // Low accuracy is faster and sufficient for this app
      timeout: 15000,            // Wait max 15s
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocationStatus('success');
      },
      (error) => {
        // Log message specifically instead of the whole object
        console.warn("Geolocation failed/denied. Using default location.", error.message);
        setLocationStatus('denied');
        setUserLocation({ lat: -6.175, lng: 106.827 }); // Fallback Jakarta (Monas)
      },
      options
    );
  }, []);

  // 3. Filter Logic
  const filteredShops = useMemo(() => {
    return shops.map(shop => {
      const dist = userLocation 
        ? calculateDistance(userLocation.lat, userLocation.lng, shop.lat, shop.lng) 
        : 0;
      return { ...shop, distance: dist };
    }).filter(shop => {
      const matchesSearch = shop.name.toLowerCase().includes(searchQuery.toLowerCase());
      // If location is denied/error (using fallback), show all shops or behave differently
      // Here we still filter by distance from the fallback location if needed, 
      // but usually users want to see everything if GPS is off.
      // For this demo, we keep the distance filter active based on the fallback location.
      const matchesDistance = userLocation ? shop.distance <= maxDistance : true;
      return matchesSearch && matchesDistance;
    }).sort((a, b) => a.distance - b.distance);
  }, [shops, userLocation, searchQuery, maxDistance]);

  // 4. Init Map Function
  const initMap = () => {
    if (!window.L || !mapRef.current || mapInstanceRef.current) return;

    // Use user location or fallback
    const defaultCenter = userLocation ? [userLocation.lat, userLocation.lng] : [-6.175, 106.827];
    const map = window.L.map(mapRef.current).setView(defaultCenter, 13);

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;
    updateMarkers(); // Initial markers
  };

  // 5. Update Markers Function
  const updateMarkers = () => {
    const map = mapInstanceRef.current;
    if (!map || !window.L) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add User Marker
    if (userLocation) {
      const isFallback = locationStatus === 'denied' || locationStatus === 'error';
      const color = isFallback ? '#ef4444' : '#3b82f6'; // Red if fallback, Blue if GPS
      
      const userIcon = window.L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 0 4px ${color}40;"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      const userMarker = window.L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(map)
        .bindPopup(isFallback ? "Lokasi Default (GPS Error)" : "Lokasi Anda");
      markersRef.current.push(userMarker);
      
      // Fly to user location if map exists
      map.setView([userLocation.lat, userLocation.lng], 14);
    }

    // Add Shop Markers
    filteredShops.forEach(shop => {
      const shopMarker = window.L.marker([shop.lat, shop.lng])
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif;">
            <strong>${shop.name}</strong><br/>
            <span style="color: #666; font-size: 12px;">${shop.type}</span><br/>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}" target="_blank" style="color: #059669; font-size: 12px; text-decoration: none; font-weight: bold;">
              Buka Maps (${shop.distance.toFixed(1)} km)
            </a>
          </div>
        `);
      markersRef.current.push(shopMarker);
    });
  };

  // Effect: Re-init map when switching to 'map' view
  useEffect(() => {
    if (viewMode === 'map') {
      setTimeout(initMap, 100);
    } else {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersRef.current = [];
      }
    }
  }, [viewMode]);

  // Effect: Update markers when data changes
  useEffect(() => {
    if (viewMode === 'map' && mapInstanceRef.current) {
      updateMarkers();
    }
  }, [filteredShops, userLocation, viewMode, locationStatus]);


  // Handlers
  const handleAddShop = (e) => {
    e.preventDefault();
    const shop = {
      id: Date.now(),
      ...newShop,
      lat: parseFloat(newShop.lat),
      lng: parseFloat(newShop.lng),
      verified: false
    };
    setShops([...shops, shop]);
    setShowAddModal(false);
    setNewShop({ name: '', type: 'Minimarket', lat: '', lng: '', notes: '' });
  };

  const handleBulkSave = () => {
    try {
      const parsed = JSON.parse(bulkData);
      if (Array.isArray(parsed)) {
        setShops(parsed);
        setShowBulkModal(false);
      } else {
        alert("Format harus berupa Array JSON.");
      }
    } catch (e) {
      alert("JSON Error: " + e.message);
    }
  };

  const handleSimulateGoogleImport = () => {
    alert("Simulasi: Mengambil data dari link Google Maps...");
    setTimeout(() => {
      setNewShop({
        ...newShop,
        name: "Simulasi Cafe (Imported)",
        lat: -6.200,
        lng: 106.816,
        notes: "Data diimpor dari Maps Business"
      });
    }, 500);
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
            className="bg-white text-emerald-700 px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1 hover:bg-emerald-50"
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
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
              <Navigation size={14} className="text-blue-500" />
              <span>Jarak Maks:</span>
              <select 
                value={maxDistance} 
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="bg-transparent font-semibold focus:outline-none"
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
                className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow text-emerald-600' : 'text-gray-500'}`}
              >
                <List size={18} />
              </button>
              <button 
                onClick={() => setViewMode('map')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'map' ? 'bg-white shadow text-emerald-600' : 'text-gray-500'}`}
              >
                <MapIcon size={18} />
              </button>
            </div>

            <button 
              onClick={() => {
                 setBulkData(JSON.stringify(shops, null, 2));
                 setShowBulkModal(true);
              }}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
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
               Lokasi Default (GPS Tidak Terdeteksi)
            </p>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative">
        
        {/* LIST VIEW */}
        {viewMode === 'list' && (
          <div className="h-full overflow-y-auto p-4 max-w-4xl mx-auto pb-20">
            {filteredShops.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <MapPin className="w-12 h-12 mx-auto mb-2 opacity-20" />
                <p>Tidak ada toko bebas parkir di radius ini.</p>
                <button 
                  onClick={() => setShowAddModal(true)} 
                  className="mt-4 text-emerald-600 font-semibold text-sm"
                >
                  Tambahkan Toko Baru
                </button>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredShops.map(shop => (
                  <div key={shop.id} className="bg-white p-4 rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-gray-900">{shop.name}</h3>
                        <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">{shop.type}</span>
                      </div>
                      <div className="text-right">
                        <span className="block text-lg font-bold text-emerald-600">
                          {shop.distance.toFixed(1)} <span className="text-xs font-normal">km</span>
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
                        className="flex-1 bg-blue-50 text-blue-600 py-1.5 rounded-lg text-xs font-bold text-center flex items-center justify-center gap-1 hover:bg-blue-100"
                      >
                        <Navigation size={12} /> Navigasi
                      </a>
                      <button className="flex-1 bg-red-50 text-red-600 py-1.5 rounded-lg text-xs font-bold text-center flex items-center justify-center gap-1 hover:bg-red-100">
                        <AlertTriangle size={12} /> Lapor Pungli
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MAP VIEW (Vanilla Leaflet Container) */}
        {viewMode === 'map' && (
          <div className="h-full w-full relative">
            <div 
              ref={mapRef} 
              id="map" 
              className="w-full h-full z-0"
              style={{ background: '#e5e7eb' }}
            >
               {/* Peta akan dirender di sini oleh Leaflet */}
            </div>
            
            <button 
              className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white px-4 py-2 rounded-full shadow-lg text-sm font-bold text-gray-700 z-[400] flex items-center gap-2"
              onClick={() => setViewMode('list')}
            >
              <List size={16} /> Lihat Daftar
            </button>
          </div>
        )}
      </div>

      {/* MODAL: Tambah Toko */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-lg">Tambah Lokasi Baru</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
            </div>
            
            <form onSubmit={handleAddShop} className="p-4 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Nama Toko</label>
                <div className="flex gap-2">
                   <input 
                    required
                    type="text" 
                    className="flex-1 border p-2 rounded focus:ring-2 ring-emerald-500 outline-none"
                    placeholder="Contoh: Alfamart Dipatiukur"
                    value={newShop.name}
                    onChange={e => setNewShop({...newShop, name: e.target.value})}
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
                    onChange={e => setNewShop({...newShop, lat: e.target.value})}
                  />
                </div>
                <div>
                   <label className="text-xs font-bold text-gray-500 uppercase">Longitude</label>
                   <input 
                    required
                    type="number" step="any"
                    className="w-full border p-2 rounded"
                    value={newShop.lng}
                    onChange={e => setNewShop({...newShop, lng: e.target.value})}
                  />
                </div>
              </div>
              <div className="text-xs text-blue-600 cursor-pointer" onClick={() => userLocation && setNewShop({...newShop, lat: userLocation.lat, lng: userLocation.lng})}>
                📍 Gunakan lokasi saya saat ini
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Catatan</label>
                <textarea 
                  className="w-full border p-2 rounded h-20 text-sm"
                  placeholder="Info tambahan: parkir di sebelah kiri, gratis jam 8-10, dsb."
                  value={newShop.notes}
                  onChange={e => setNewShop({...newShop, notes: e.target.value})}
                ></textarea>
              </div>

              <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition">
                Simpan Lokasi
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Bulk Edit */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg">Bulk Data Editor</h3>
                <p className="text-xs text-gray-500">Edit raw JSON data untuk mass update</p>
              </div>
              <button onClick={() => setShowBulkModal(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
            </div>
            
            <div className="flex-1 p-0">
              <textarea 
                className="w-full h-full p-4 font-mono text-xs bg-gray-900 text-green-400 focus:outline-none resize-none"
                value={bulkData}
                onChange={(e) => setBulkData(e.target.value)}
              ></textarea>
            </div>

            <div className="p-4 border-t flex justify-end gap-2 bg-gray-50">
              <button onClick={() => setBulkData(JSON.stringify(INITIAL_SHOPS, null, 2))} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded">
                Reset Default
              </button>
              <button onClick={handleBulkSave} className="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                Simpan JSON
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}