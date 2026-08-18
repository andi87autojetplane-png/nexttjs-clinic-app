'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface RegionItem {
  id: number | string;
  name: string;
  nama_lengkap?: string;
  province_code?: string;
  city_code?: string;
  district_code?: string;
  village_code?: string;
}

export default function MasterWilayahSettingPage() {
  const [isAdmin, setIsAdmin] = useState(false);

  // States Cascading Setting Default
  const [provinces, setProvinces] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);

  const [selProv, setSelProv] = useState('');
  const [selCity, setSelCity] = useState('');
  const [selDist, setSelDist] = useState('');

  // States Form Input Manual Wilayah Baru
  const [newVillage, setNewVillage] = useState({
    district_id: '',
    village_code: '',
    name: '',
  });

  useEffect(() => {
    // 1. Cek User Role dari LocalStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user?.roles?.includes('admin')) {
      setIsAdmin(true);
    }

    // 2. Fetch Master Provinsi
    api.get('/regions/provinces').then((res) => setProvinces(res.data));
  }, []);

  const handleProvChange = async (e: any) => {
    const id = e.target.value;
    setSelProv(id);
    setSelCity('');
    setSelDist('');
    setCities([]);
    setDistricts([]);
    if (id) {
      const res = await api.get(`/regions/cities/${id}`);
      setCities(res.data);
    }
  };

  const handleCityChange = async (e: any) => {
    const id = e.target.value;
    setSelCity(id);
    setSelDist('');
    setDistricts([]);
    if (id) {
      const res = await api.get(`/regions/districts/${id}`);
      setDistricts(res.data);
    }
  };

  // Simpan Default Wilayah Klinik
  const handleSaveDefault = async () => {
  try {
    const payload = {
      province_id: selProv,
      city_id: selCity,
      district_id: selDist,
    };
    
    // Periksa konsol browser jika payload-nya ternyata kosong
    console.log("Mengirim payload:", payload);

    await api.post('/admin/regions/default', payload);
    alert('Setting Default Wilayah Klinik Berhasil Disimpan!');
    
  } catch (err: any) {
    // Log detail error ke konsol
    console.error("Detail Error:", err.response?.data);
    
    // Tampilkan pesan error yang lebih jelas di Alert
    const errorMessage = err.response?.data?.error || err.response?.data?.message || 'Gagal menyimpan.';
    alert(`Error: ${errorMessage}`);
  }
};

  // Simpan Desa Baru secara Manual
  const handleSaveVillage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/regions/villages', {
        ...newVillage,
        district_id: selDist,
      });
      alert('Desa Baru Berhasil Ditambahkan!');
      setNewVillage({ district_id: '', village_code: '', name: '' });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menambahkan desa.');
    }
  };

  if (!isAdmin) {
    return (
      <div className="p-8 text-center text-red-600 font-semibold bg-red-50 rounded-xl">
        ⛔ Akses Ditolak: Halaman ini hanya untuk Administrator.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* SECTION 1: SETTING DEFAULT WILAYAH KLINIK */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-bold text-gray-800 mb-2">📌 Setting Default Wilayah Klinik</h2>
        <p className="text-xs text-gray-500 mb-6">
          Wilayah yang dipilih di bawah ini akan otomatis terisi saat petugas membuka form pendaftaran pasien baru.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm mb-4">
          <div>
            <label className="block font-medium mb-1">Provinsi Default</label>
            <select
              value={selProv}
              onChange={handleProvChange}
              className="w-full border rounded-lg p-2"
            >
              <option value="">-- Pilih Provinsi --</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1">Kabupaten/Kota Default</label>
            <select
              value={selCity}
              onChange={handleCityChange}
              disabled={!selProv}
              className="w-full border rounded-lg p-2 disabled:bg-gray-100"
            >
              <option value="">-- Pilih Kabupaten/Kota --</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>{c.nama_lengkap || c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1">Kecamatan Default</label>
            <select
              value={selDist}
              onChange={(e) => setSelDist(e.target.value)}
              disabled={!selCity}
              className="w-full border rounded-lg p-2 disabled:bg-gray-100"
            >
              <option value="">-- Pilih Kecamatan --</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleSaveDefault}
          disabled={!selDist}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
        >
          Simpan Default Wilayah
        </button>
      </div>

      {/* SECTION 2: INPUT MANUAL DESA BARU */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-bold text-gray-800 mb-2">➕ Input Manual Master Desa/Kelurahan Baru</h2>
        <p className="text-xs text-gray-500 mb-6">
          Tambahkan Desa/Kelurahan baru jika belum terdaftar pada Kecamatan yang dipilih di atas.
        </p>

        <form onSubmit={handleSaveVillage} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block font-medium mb-1">Kode Desa (Unik)*</label>
            <input
              type="text"
              required
              placeholder="Contoh: 1101010025"
              value={newVillage.village_code}
              onChange={(e) => setNewVillage({ ...newVillage, village_code: e.target.value })}
              className="w-full border rounded-lg p-2"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Nama Desa/Kelurahan*</label>
            <input
              type="text"
              required
              placeholder="Contoh: DESA MAJU JAYA"
              value={newVillage.name}
              onChange={(e) => setNewVillage({ ...newVillage, name: e.target.value })}
              className="w-full border rounded-lg p-2"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={!selDist}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
            >
              Tambah Desa Ke Kecamatan Terpilih
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}