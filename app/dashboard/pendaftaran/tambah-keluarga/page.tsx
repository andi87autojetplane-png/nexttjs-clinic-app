'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface RegionItem {
  id: number | string;
  name: string;
  nama_lengkap?: string;
  province_code?: string;
  city_code?: string;
  district_code?: string;
  village_code?: string;
  jenis?: string;
}

interface AnggotaKeluarga {
  nama_lengkap: string;
  nik: string;
  jenis_kelamin: 'L' | 'P';
  tempat_lahir: string;
  tanggal_lahir: string;
  agama: string;
  gol_darah: string;
  pendidikan_terakhir: string;
  pekerjaan: string;
  status_kawin: string;
  tanggal_kawin: string; // <-- Tambahan field Tanggal Kawin
  status_hubungan_keluarga: string;
  nama_ayah: string;
  nama_ibu: string;
}

// =========================================================================
// 1. KOMPONEN NOTIFIKASI BANNER DENGAN TIMER & LOADING BAR
// =========================================================================
function NotificationBanner({
  type,
  message,
  onClose,
  duration = 2500,
}: {
  type: 'success' | 'error';
  message: string;
  onClose: () => void;
  duration?: number;
}) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (elapsed >= duration) {
        clearInterval(interval);
        onClose();
      }
    }, 30);

    return () => clearInterval(interval);
  }, [duration, onClose]);

  const isSuccess = type === 'success';

  return (
    <div
      className={`fixed top-5 right-5 z-[10000] max-w-md w-full shadow-2xl rounded-lg overflow-hidden border transition-all ${
        isSuccess ? 'bg-green-50 border-green-500 text-green-900' : 'bg-red-50 border-red-500 text-red-900'
      }`}
    >
      <div className="p-4 flex items-start space-x-3">
        <div className="text-xl">{isSuccess ? '✅' : '❌'}</div>
        <div className="flex-1">
          <h4 className="font-bold text-sm">
            {isSuccess ? 'Berhasil Disimpan!' : 'Gagal Menyimpan Data!'}
          </h4>
          <p className="text-xs mt-0.5 whitespace-pre-line">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-700 font-bold text-sm px-1 cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="w-full bg-gray-200 h-1.5">
        <div
          className={`h-full transition-all duration-75 ${
            isSuccess ? 'bg-green-600' : 'bg-red-600'
          }`}
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
}

// =========================================================================
// 2. AUTOCOMPLETE PENDIDIKAN (BERBASIS DATA LOKAL / TANPA ERROR 404)
// =========================================================================
function PendidikanAutocompleteInput({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  zIndexClass = 'z-10',
}: {
  label?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  required?: boolean;
  zIndexClass?: string;
}) {
  const daftarPendidikan = [
    'TIDAK/BELUM SEKOLAH',
    'BELUM TAMAT SD/SEDERAJAT',
    'TAMAT SD/SEDERAJAT',
    'SLTP/SEDERAJAT',
    'SLTA/SEDERAJAT',
    'DIPLOMA I',
    'DIPLOMA II',
    'AKADEMI/DIPLOMA III/SARJANA MUDA',
    'DIPLOMA IV/STRATA I',
    'STRATA II',
    'STRATA III',
  ];

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (text: string) => {
    onChange(text);
    setSelectedIndex(-1);
    const filtered = daftarPendidikan.filter((item) =>
      item.toLowerCase().includes(text.toLowerCase())
    );
    setSuggestions(filtered);
    setIsOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        e.preventDefault();
        onChange(suggestions[selectedIndex]);
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  };

  return (
    <div className={`flex flex-col space-y-1 relative ${zIndexClass} w-full`} ref={wrapperRef}>
      {label && <label className="font-bold text-gray-700">{label}</label>}
      <div className="relative">
        <input
          type="text"
          value={value}
          required={required}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setSuggestions(daftarPendidikan);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full p-2 border border-gray-300 rounded bg-white outline-none uppercase font-medium text-xs focus:border-blue-500"
          autoComplete="off"
        />
        {isOpen && suggestions.length > 0 && (
          <ul className="absolute z-[9999] left-0 right-0 top-full mt-1 bg-white border-2 border-blue-600 rounded-md shadow-2xl max-h-40 overflow-y-auto text-xs divide-y divide-gray-100">
            {suggestions.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <li
                  key={idx}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(item);
                    setIsOpen(false);
                  }}
                  className={`p-2 uppercase font-medium cursor-pointer transition-colors ${
                    isSelected ? 'bg-blue-600 text-white font-bold' : 'hover:bg-blue-100 text-gray-800'
                  }`}
                >
                  {item}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// 3. AUTOCOMPLETER UMUM (DENGAN NAVIGASI KEYBOARD PANAH & ENTER)
// =========================================================================
function GeneralAutocompleteInput({
  label,
  value,
  onChange,
  endpoint,
  placeholder,
  required = false,
  zIndexClass = 'z-10',
}: {
  label?: string;
  value: string;
  onChange: (val: string) => void;
  endpoint: string;
  placeholder: string;
  required?: boolean;
  zIndexClass?: string;
}) {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = async (text: string) => {
    onChange(text);
    setSelectedIndex(-1);
    if (text.trim().length > 0) {
      try {
        const res = await api.get(`${endpoint}?q=${encodeURIComponent(text)}`);
        const dataArray = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setSuggestions(dataArray);
        setIsOpen(dataArray.length > 0);
      } catch (err) {
        setSuggestions([]);
        setIsOpen(false);
      }
    } else {
      setSuggestions([]);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        e.preventDefault();
        const selectedItem = suggestions[selectedIndex];
        const displayText = typeof selectedItem === 'object' && selectedItem !== null
          ? (selectedItem.nama_lengkap || selectedItem.name || String(selectedItem))
          : String(selectedItem);
        onChange(displayText);
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  };

  return (
    <div className={`flex flex-col space-y-1 relative ${zIndexClass} w-full`} ref={wrapperRef}>
      {label && <label className="font-bold text-gray-700">{label}</label>}
      <div className="relative">
        <input
          type="text"
          value={value}
          required={required}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (value) handleInputChange(value); }}
          placeholder={placeholder}
          className="w-full p-2 border border-gray-300 rounded bg-white outline-none uppercase font-medium text-xs focus:border-blue-500"
          autoComplete="off"
        />
        {isOpen && suggestions.length > 0 && (
          <ul className="absolute z-[9999] left-0 right-0 top-full mt-1 bg-white border-2 border-blue-600 rounded-md shadow-2xl max-h-40 overflow-y-auto text-xs divide-y divide-gray-100">
            {suggestions.map((item, idx) => {
              const displayText = typeof item === 'object' && item !== null 
                ? (item.nama_lengkap || item.name || String(item)) 
                : String(item);

              const isSelected = idx === selectedIndex;

              return (
                <li
                  key={idx}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(displayText);
                    setIsOpen(false);
                  }}
                  className={`p-2 uppercase font-medium cursor-pointer transition-colors ${
                    isSelected ? 'bg-blue-600 text-white font-bold' : 'hover:bg-blue-100 text-gray-800'
                  }`}
                >
                  {displayText}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// 4. KOMPONEN AUTOCOMPLETE WILAYAH CASCADING (DENGAN NAVIGASI KEYBOARD)
// =========================================================================
function RegionAutocompleteInput({
  label,
  value,
  onChange,
  onSelect,
  endpoint,
  placeholder,
  extraParams = '',
  required = false,
  disabled = false,
  zIndexClass = 'z-10',
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onSelect: (item: RegionItem) => void;
  endpoint: string;
  placeholder: string;
  extraParams?: string;
  required?: boolean;
  disabled?: boolean;
  zIndexClass?: string;
}) {
  const [suggestions, setSuggestions] = useState<RegionItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = async (text: string) => {
    onChange(text);
    setSelectedIndex(-1);
    try {
      const url = `${endpoint}?q=${encodeURIComponent(text)}${extraParams ? `&${extraParams}` : ''}`;
      const res = await api.get(url);
      let dataArray: RegionItem[] = [];
      if (Array.isArray(res.data)) dataArray = res.data;
      else if (Array.isArray(res.data?.data)) dataArray = res.data.data;
      setSuggestions(dataArray);
      setIsOpen(dataArray.length > 0);
    } catch (err) {
      setSuggestions([]);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0 || disabled) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        e.preventDefault();
        onSelect(suggestions[selectedIndex]);
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  };

  return (
    <div className={`flex flex-col space-y-1 relative ${zIndexClass} w-full`} ref={wrapperRef}>
      <label className="font-bold text-gray-700">{label}</label>
      <div className="relative">
        <input
          type="text"
          value={value}
          disabled={disabled}
          required={required}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (!disabled) handleInputChange(value); }}
          placeholder={placeholder}
          className="w-full p-2 border border-emerald-400 bg-white rounded outline-none uppercase font-medium text-xs disabled:bg-gray-100 disabled:border-gray-300"
          autoComplete="off"
        />
        {isOpen && suggestions.length > 0 && !disabled && (
          <ul className="absolute z-[9999] left-0 right-0 top-full mt-1 bg-white border-2 border-blue-600 rounded-md shadow-2xl max-h-48 overflow-y-auto text-xs divide-y divide-gray-100">
            {suggestions.map((item, idx) => {
              const displayName = item.nama_lengkap || item.name || String(item);
              const isSelected = idx === selectedIndex;
              return (
                <li
                  key={item.id || idx}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelect(item);
                    setIsOpen(false);
                  }}
                  className={`p-2 uppercase flex justify-between items-center transition-colors cursor-pointer ${
                    isSelected ? 'bg-blue-600 text-white font-bold' : 'hover:bg-blue-100 text-gray-800 font-semibold'
                  }`}
                >
                  <span className="truncate pr-2">{displayName}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function InputKeluargaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
    redirectUrl?: string;
  } | null>(null);

  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  const [kkData, setKkData] = useState({
    no_kk: '',
    kode_desa: '',
    nama_provinsi: '',
    nama_kabupaten: '',
    nama_kecamatan: '',
    nama_desa: '',
    alamat: '',
    rt: '',
    rw: '',
    kode_pos: '', // <-- Tambahan state kode pos
    dusun: '',
  });

  const [anggotaList, setAnggotaList] = useState<AnggotaKeluarga[]>([
    {
      nama_lengkap: '',
      nik: '',
      jenis_kelamin: 'L',
      tempat_lahir: '',
      tanggal_lahir: '',
      agama: '',
      gol_darah: '',
      pendidikan_terakhir: '',
      pekerjaan: '',
      status_kawin: 'KAWIN',
      tanggal_kawin: '', // <-- Tambahan default kosong
      status_hubungan_keluarga: 'KEPALA KELUARGA',
      nama_ayah: '',
      nama_ibu: '',
    }
  ]);

  const handleKkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setKkData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAnggotaChange = (index: number, field: keyof AnggotaKeluarga, value: string) => {
    const updated = [...anggotaList];
    updated[index] = { ...updated[index], [field]: value };
    setAnggotaList(updated);
  };

  const tambahBarisAnggota = () => {
    setAnggotaList([
      ...anggotaList,
      {
        nama_lengkap: '',
        nik: '',
        jenis_kelamin: 'P',
        tempat_lahir: '',
        tanggal_lahir: '',
        agama: '',
        gol_darah: '',
        pendidikan_terakhir: '',
        pekerjaan: '',
        status_kawin: 'BELUM KAWIN',
        tanggal_kawin: '', // <-- Tambahan default kosong
        status_hubungan_keluarga: 'ANAK',
        nama_ayah: '',
        nama_ibu: '',
      }
    ]);
  };

  const hapusBarisAnggota = (index: number) => {
    if (anggotaList.length === 1) {
      alert('Minimal harus ada 1 anggota keluarga (Kepala Keluarga).');
      return;
    }
    setAnggotaList(anggotaList.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kkData.no_kk || !kkData.kode_desa || !kkData.alamat) {
      alert('Nomor KK, Wilayah Desa, dan Alamat wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const payload = { ...kkData, anggota: anggotaList };
      const res = await api.post('/keluarga/store-bulk', payload);
      
      const firstInsertedId = res.data?.first_penduduk_id || res.data?.id;
      const redirectUrl = firstInsertedId 
        ? `/dashboard/pendaftaran/${firstInsertedId}` 
        : '/dashboard/pendaftaran';

      setNotification({
        type: 'success',
        message: 'Data seluruh anggota keluarga berhasil disimpan!',
        redirectUrl: redirectUrl,
      });

    } catch (error: any) {
      setNotification({
        type: 'error',
        message: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans text-xs relative">
      {notification && (
        <NotificationBanner
          type={notification.type}
          message={notification.message}
          duration={2500}
          onClose={() => {
            const redirect = notification.redirectUrl;
            setNotification(null);
            if (redirect) router.push(redirect);
          }}
        />
      )}

      <div className="max-w-5xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex justify-between items-center border-b pb-4 mb-6">
          <div>
            <h1 className="text-base font-bold text-gray-800">Form Input Data Keluarga Massal (Berdasarkan KK)</h1>
            <p className="text-gray-500 text-[11px]">Pengisian data berbentuk kartu vertikal agar lebih leluasa dan lengkap.</p>
          </div>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded cursor-pointer"
          >
            &larr; Kembali
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* BAGIAN INFORMASI KK */}
          <div className="bg-emerald-50/50 p-4 rounded-md border border-emerald-200 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Nomor Kartu Keluarga (KK) *</label>
              <input
                type="text"
                name="no_kk"
                required
                maxLength={16}
                placeholder="Contoh: 3205211903180012"
                value={kkData.no_kk}
                onChange={handleKkChange}
                className="w-full p-2 border border-emerald-400 rounded bg-white font-mono text-xs font-bold"
              />
            </div>

            <RegionAutocompleteInput
              label="Provinsi *"
              value={kkData.nama_provinsi}
              zIndexClass="z-40"
              onChange={(val) => setKkData((prev) => ({ ...prev, nama_provinsi: val }))}
              onSelect={(p) => {
                setSelectedProvince(String(p.id || p.province_code));
                setSelectedCity('');
                setSelectedDistrict('');
                setKkData((prev) => ({ ...prev, nama_provinsi: p.name, nama_kabupaten: '', nama_kecamatan: '', nama_desa: '', kode_desa: '' }));
              }}
              endpoint="/regions/provinces-search"
              placeholder="🔍 KETIK PROVINSI"
              required
            />

            <RegionAutocompleteInput
              label="Kota / Kabupaten *"
              value={kkData.nama_kabupaten}
              disabled={!selectedProvince}
              zIndexClass="z-30"
              onChange={(val) => setKkData((prev) => ({ ...prev, nama_kabupaten: val }))}
              onSelect={(c) => {
                setSelectedCity(String(c.id || c.city_code));
                setSelectedDistrict('');
                setKkData((prev) => ({ ...prev, nama_kabupaten: c.nama_lengkap || c.name, nama_kecamatan: '', nama_desa: '', kode_desa: '' }));
              }}
              endpoint="/regions/cities-search"
              extraParams={selectedProvince ? `province_id=${selectedProvince}` : ''}
              placeholder={selectedProvince ? "🔍 KETIK KOTA/KABUPATEN" : "⚠️ PILIH PROVINSI DULU"}
              required
            />

            <RegionAutocompleteInput
              label="Kecamatan *"
              value={kkData.nama_kecamatan}
              disabled={!selectedCity}
              zIndexClass="z-20"
              onChange={(val) => setKkData((prev) => ({ ...prev, nama_kecamatan: val }))}
              onSelect={(d) => {
                setSelectedDistrict(String(d.id || d.district_code));
                setKkData((prev) => ({ ...prev, nama_kecamatan: d.name, nama_desa: '', kode_desa: '' }));
              }}
              endpoint="/regions/districts-search"
              extraParams={selectedCity ? `city_id=${selectedCity}` : ''}
              placeholder={selectedCity ? "🔍 KETIK KECAMATAN" : "⚠️ PILIH KOTA/KAB DULU"}
              required
            />

            <RegionAutocompleteInput
              label="Kelurahan / Desa *"
              value={kkData.nama_desa}
              disabled={!selectedDistrict}
              zIndexClass="z-10"
              onChange={(val) => setKkData((prev) => ({ ...prev, nama_desa: val }))}
              onSelect={(v) => {
                setKkData((prev) => ({ ...prev, nama_desa: v.name, kode_desa: v.village_code || String(v.id) }));
              }}
              endpoint="/regions/villages-search"
              extraParams={selectedDistrict ? `district_id=${selectedDistrict}` : ''}
              placeholder={selectedDistrict ? "🔍 KETIK KELURAHAN/DESA" : "⚠️ PILIH KECAMATAN DULU"}
              required
            />

            <div>
              <label className="block font-bold text-gray-700 mb-1">Dusun</label>
              <input
                type="text"
                name="dusun"
                placeholder="Contoh: Kp. Sukahurip"
                value={kkData.dusun}
                onChange={handleKkChange}
                className="w-full p-2 border border-emerald-400 rounded bg-white text-xs uppercase"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Alamat / Jalan *</label>
              <input
                type="text"
                name="alamat"
                required
                placeholder="Contoh: Kp. Sukahurip No. 12"
                value={kkData.alamat}
                onChange={handleKkChange}
                className="w-full p-2 border border-emerald-400 rounded bg-white text-xs uppercase"
              />
            </div>

            <div className="flex gap-2 md:col-span-2">
              <div className="w-20">
                <label className="block font-bold text-gray-700 mb-1">RT *</label>
                <input
                  type="text"
                  name="rt"
                  required
                  placeholder="001"
                  value={kkData.rt}
                  onChange={handleKkChange}
                  className="w-full p-2 border border-emerald-400 rounded bg-white text-center text-xs"
                />
              </div>
              <div className="w-20">
                <label className="block font-bold text-gray-700 mb-1">RW *</label>
                <input
                  type="text"
                  name="rw"
                  required
                  placeholder="006"
                  value={kkData.rw}
                  onChange={handleKkChange}
                  className="w-full p-2 border border-emerald-400 rounded bg-white text-center text-xs"
                />
              </div>
              <div className="flex-1">
                <label className="block font-bold text-gray-700 mb-1">Kode Pos</label>
                <input
                  type="text"
                  name="kode_pos"
                  maxLength={5}
                  placeholder="Contoh: 44151"
                  value={kkData.kode_pos || ''}
                  onChange={handleKkChange}
                  className="w-full p-2 border border-emerald-400 rounded bg-white font-mono text-xs"
                />
              </div>
            </div>
          </div>

          {/* BAGIAN KARTU ANGGOTA KELUARGA (BERJEJER KE BAWAH) */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-gray-800 text-sm">Daftar Anggota Keluarga</h2>
              <button
                type="button"
                onClick={tambahBarisAnggota}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded shadow-xs cursor-pointer"
              >
                + Tambah Anggota Keluarga
              </button>
            </div>

            {anggotaList.map((item, index) => (
              <div key={index} className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-xs relative space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="font-bold text-indigo-700">Anggota Keluarga #{index + 1}</span>
                  {anggotaList.length > 1 && (
                    <button
                      type="button"
                      onClick={() => hapusBarisAnggota(index)}
                      className="px-2 py-0.5 bg-red-100 text-red-600 hover:bg-red-200 rounded font-bold text-[11px] cursor-pointer"
                    >
                      Hapus Anggota ✕
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      placeholder="NAMA LENGKAP"
                      value={item.nama_lengkap}
                      onChange={(e) => handleAnggotaChange(index, 'nama_lengkap', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded uppercase text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">NIK (Opsional/Dummy)</label>
                    <input
                      type="text"
                      maxLength={16}
                      placeholder="16 Digit NIK"
                      value={item.nik}
                      onChange={(e) => handleAnggotaChange(index, 'nik', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Status Hubungan KK *</label>
                    <select
                      value={item.status_hubungan_keluarga}
                      onChange={(e) => handleAnggotaChange(index, 'status_hubungan_keluarga', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded text-xs uppercase bg-white"
                    >
                      <option value="KEPALA KELUARGA">KEPALA KELUARGA</option>
                      <option value="SUAMI">SUAMI</option>
                      <option value="ISTRI">ISTRI</option>
                      <option value="ANAK">ANAK</option>
                      <option value="FAMILI LAIN">FAMILI LAIN</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Jenis Kelamin *</label>
                    <select
                      value={item.jenis_kelamin}
                      onChange={(e) => handleAnggotaChange(index, 'jenis_kelamin', e.target.value as 'L' | 'P')}
                      className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
                    >
                      <option value="L">LAKI-LAKI</option>
                      <option value="P">PEREMPUAN</option>
                    </select>
                  </div>

                  {/* Autocomplete Tempat Lahir */}
                  <GeneralAutocompleteInput
                    label="Tempat Lahir"
                    value={item.tempat_lahir}
                    onChange={(val) => handleAnggotaChange(index, 'tempat_lahir', val)}
                    endpoint="/regions/birth-cities-search"
                    placeholder="KETIK KOTA LAHIR"
                  />

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Tanggal Lahir</label>
                    <input
                      type="date"
                      value={item.tanggal_lahir}
                      onChange={(e) => handleAnggotaChange(index, 'tanggal_lahir', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
                    />
                  </div>

                  {/* Agama (Bisa Null / Pilih) */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Agama</label>
                    <select
                      value={item.agama}
                      onChange={(e) => handleAnggotaChange(index, 'agama', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded text-xs bg-white uppercase"
                    >
                      <option value="">- PILIH AGAMA -</option>
                      <option value="ISLAM">ISLAM</option>
                      <option value="KRISTEN">KRISTEN</option>
                      <option value="KATOLIK">KATOLIK</option>
                      <option value="HINDU">HINDU</option>
                      <option value="BUDDHA">BUDDHA</option>
                      <option value="KHONGHUCU">KHONGHUCU</option>
                    </select>
                  </div>

                  {/* Golongan Darah (Bisa Null / Pilih) */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Golongan Darah</label>
                    <select
                      value={item.gol_darah}
                      onChange={(e) => handleAnggotaChange(index, 'gol_darah', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded text-xs bg-white uppercase"
                    >
                      <option value="">- TIDAK TAHU / NULL -</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="AB">AB</option>
                      <option value="O">O</option>
                    </select>
                  </div>

                  {/* Autocomplete Pendidikan Terakhir */}
                  <PendidikanAutocompleteInput
                    label="Pendidikan Terakhir"
                    value={item.pendidikan_terakhir}
                    onChange={(val) => handleAnggotaChange(index, 'pendidikan_terakhir', val)}
                    placeholder="KETIK / PILIH PENDIDIKAN"
                  />

                  {/* Autocomplete Pekerjaan */}
                  <GeneralAutocompleteInput
                    label="Pekerjaan"
                    value={item.pekerjaan}
                    onChange={(val) => handleAnggotaChange(index, 'pekerjaan', val)}
                    endpoint="/master/pekerjaan"
                    placeholder="KETIK PEKERJAAN"
                  />

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Status Perkawinan</label>
                    <select
                      value={item.status_kawin}
                      onChange={(e) => handleAnggotaChange(index, 'status_kawin', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded text-xs bg-white uppercase"
                    >
                      <option value="BELUM KAWIN">BELUM KAWIN</option>
                      <option value="KAWIN">KAWIN</option>
                      <option value="CERAI HIDUP">CERAI HIDUP</option>
                      <option value="CERAI MATI">CERAI MATI</option>
                    </select>
                  </div>

                  {/* INPUT TANGGAL KAWIN */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Tanggal Kawin</label>
                    <input
                      type="date"
                      value={item.tanggal_kawin}
                      onChange={(e) => handleAnggotaChange(index, 'tanggal_kawin', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Nama Ayah</label>
                    <input
                      type="text"
                      placeholder="NAMA AYAH"
                      value={item.nama_ayah}
                      onChange={(e) => handleAnggotaChange(index, 'nama_ayah', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded uppercase text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Nama Ibu</label>
                    <input
                      type="text"
                      placeholder="NAMA GADIS IBU"
                      value={item.nama_ibu}
                      onChange={(e) => handleAnggotaChange(index, 'nama_ibu', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded uppercase text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* TOMBOL SUBMIT AKHIR */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => router.push('/dashboard/pendaftaran')}
              className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold shadow-md disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Menyimpan Data Keluarga...' : 'Simpan Seluruh Anggota Keluarga'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}