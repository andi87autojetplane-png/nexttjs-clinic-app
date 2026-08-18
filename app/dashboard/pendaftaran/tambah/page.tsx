'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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

// =========================================================================
// 1. AUTOCOMPLETE PEKERJAAN / INSTANSI (FIX Z-INDEX DROPDOWN)
// =========================================================================
function AutocompleteInput({
  label,
  value,
  onChange,
  endpoint,
  placeholder,
  required = false,
  zIndexClass = 'z-10', // <-- Tambahkan prop zIndexClass
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  endpoint: string;
  placeholder: string;
  required?: boolean;
  zIndexClass?: string;
}) {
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
    // Gunakan zIndexClass pada pembungkus luar
    <div className={`flex items-center space-x-2 relative ${zIndexClass} w-full`} ref={wrapperRef}>
      <span className="font-semibold text-gray-700 w-28 shrink-0">{label}</span>
      <div className="flex-1 min-w-0 relative">
        <input
          type="text"
          value={value}
          required={required}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (value) handleInputChange(value); }}
          placeholder={placeholder}
          className="w-full px-2 py-1 border border-green-600 rounded outline-none uppercase font-medium text-xs bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          autoComplete="off"
        />
        {isOpen && suggestions.length > 0 && (
          <ul className="absolute z-[9999] left-0 right-0 top-full mt-1 bg-white border-2 border-blue-600 rounded-md shadow-2xl max-h-48 overflow-y-auto text-xs divide-y divide-gray-100">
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
// 2. AUTOCOMPLETE WILAYAH BERJENJANG
// =========================================================================
// =========================================================================
// 2. AUTOCOMPLETE WILAYAH BERJENJANG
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

  // 1. PERBAIKAN DI SINI
  const handleInputChange = async (text: string) => {
    onChange(text);
    setSelectedIndex(-1);
    
    // Hapus batasan "if (text.trim().length >= 1)". 
    // Biarkan aplikasi memanggil API meskipun teks kosong, selama tidak disabled.
    try {
      const url = `${endpoint}?q=${encodeURIComponent(text)}${extraParams ? `&${extraParams}` : ''}`;
      const res = await api.get(url);
      
      let dataArray: RegionItem[] = [];
      if (Array.isArray(res.data)) {
        dataArray = res.data;
      } else if (Array.isArray(res.data?.data)) {
        dataArray = res.data.data;
      }

      setSuggestions(dataArray);
      setIsOpen(dataArray.length > 0);
    } catch (err) {
      setSuggestions([]);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // ... (kode tetap sama seperti sebelumnya)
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
    <div className={`flex items-center space-x-2 relative ${zIndexClass} w-full`} ref={wrapperRef}>
      <span className="font-semibold text-gray-700 w-28 shrink-0">{label}</span>
      <div className="flex-1 min-w-0 relative">
        <input
          type="text"
          value={value}
          disabled={disabled}
          required={required}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          
          // 2. PERBAIKAN DI SINI
          // Hilangkan syarat "if (value)". Sekarang, ketika user mengklik input
          // (walau kosong), ia akan langsung memanggil fungsi untuk fetch data.
          onFocus={() => { if (!disabled) handleInputChange(value); }}
          
          placeholder={placeholder}
          className="w-full px-2 py-1 border border-green-600 bg-white rounded outline-none uppercase font-medium text-xs disabled:bg-gray-100 disabled:border-gray-300 disabled:cursor-not-allowed focus:ring-1 focus:ring-blue-500 overflow-hidden text-ellipsis whitespace-nowrap"
          autoComplete="off"
        />
        
        {/* ... (render dropdown `ul` dan `li` tetap sama seperti kode Anda) */}
        {isOpen && suggestions.length > 0 && !disabled && (
          <ul className="absolute z-[9999] left-0 right-0 top-full mt-1 bg-white border-2 border-blue-600 rounded-md shadow-2xl max-h-56 overflow-y-auto text-xs divide-y divide-gray-100">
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
                  {item.jenis && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border shrink-0 ${isSelected ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {item.jenis}
                    </span>
                  )}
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
// 3. NOTIFIKASI BANNER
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
      className={`fixed top-5 right-5 z-[10000] max-w-md w-full shadow-2xl rounded-lg overflow-hidden border transition-all transform animate-bounce-once ${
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
          className="text-gray-400 hover:text-gray-700 font-bold text-sm px-1"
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
// MAIN COMPONENT
// =========================================================================
export default function FormPendaftaranPasienLengkap() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const isEditMode = Boolean(editId);

  const [loading, setLoading] = useState(false);
  const [generatingNik, setGeneratingNik] = useState(false);

  // State Banner Notifikasi
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
    redirectUrl?: string;
  } | null>(null);

  // ID Ref Wilayah untuk Cascading Filter
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  // State Hitung Usia
  const [age, setAge] = useState({ years: 0, months: 0, days: 0 });

  // Checkbox Alamat KTP Berbeda
  const [differentKtp, setDifferentKtp] = useState(false);

  // Form State Utama
  const [formData, setFormData] = useState({
    is_diverifikasi: true,
    data_pkm_lain: '',
    nama_asuransi: 'Umum',
    no_kk: '',
    nik: '',
    ihs_number: '',
    nama_lengkap: '',
    status_hubungan_keluarga: 'Kepala Keluarga',
    jenis_kelamin: 'L',
    tanggal_lahir: '',
    tempat_lahir: '',

    no_dokumen_rm: '',
    no_rm_lama: '',
    gol_darah: '',
    email: '',
    no_hp1: '',
    kode_provinsi: '',
    nama_provinsi: '',
    kode_kabupaten: '',
    nama_kabupaten: '',
    kode_kecamatan: '',
    nama_kecamatan: '',
    kode_desa: '',
    nama_desa: '',
    dusun: '',
    alamat: '',
    rt: '',
    rw: '',
    kode_pos: '', // <-- Tambahan state kode pos

    alamat_ktp_berbeda: false,
    alamat_ktp: '',
    rt_ktp: '',
    rw_ktp: '',

    pekerjaan: 'SWASTA',
    pekerjaan_suami: '',
    instansi: '',
    agama: 'ISLAM',
    pendidikan_terakhir: 'SLTA/SEDERAJAT',
    status_kawin: 'BELUM KAWIN',
    tanggal_menikah: '',
    warga_negara: 'WNI',
    no_paspor: '',
    negara_asal: '',
    nama_ayah: '',
    nama_ibu: '',
  });

  // 1. Load Data Mode Edit & Auto-Set ID/Kode Wilayah
useEffect(() => {
  const initEditData = async () => {
    if (isEditMode && editId) {
      try {
        const res = await api.get(`/penduduk/${editId}`);
        const d = res.data;

        // Ambil kode dan nama hasil query backend
        const provCode = String(d.kode_provinsi || '');
        const provName = d.nama_provinsi || '';

        const cityCode = String(d.kode_kabupaten || '');
        const cityName = d.nama_kabupaten || '';

        const distCode = String(d.kode_kecamatan || '');
        const distName = d.nama_kecamatan || '';

        const villCode = String(d.kode_desa || '');
        const villName = d.nama_desa || '';

        // 1. SET STATE KODE UNTUK MEMBUKA DROPDOWN (CASCADING UNLOCK)
        setSelectedProvince(provCode);
        setSelectedCity(cityCode);
        setSelectedDistrict(distCode);

        // 2. SET SELURUH DATA FORM LENGKAP
        setFormData((prev) => ({
          ...prev,
          is_diverifikasi: d.pasien?.is_diverifikasi ?? true,
          data_pkm_lain: d.pasien?.data_pkm_lain || '',
          nama_asuransi: d.pasien?.nama_asuransi || 'Umum',
          no_kk: d.no_kk || '',
          nik: d.nik || '',
          ihs_number: d.pasien?.ihs_number || '',
          nama_lengkap: d.nama_lengkap || '',
          status_hubungan_keluarga: d.status_hubungan_keluarga || 'Kepala Keluarga',
          jenis_kelamin: d.jenis_kelamin || 'L',
          tanggal_lahir: d.tanggal_lahir || '',
          tempat_lahir: d.tempat_lahir || '',
          no_dokumen_rm: d.pasien?.no_dokumen_rm || '',
          no_rm_lama: d.pasien?.no_rm_lama || '',
          gol_darah: d.gol_darah || '',
          email: d.email || '',
          no_hp1: d.no_hp1 || '',

          // WILAYAH
          kode_provinsi: provCode,
          nama_provinsi: d.nama_provinsi || '',
          kode_kabupaten: cityCode,
          nama_kabupaten: d.nama_kabupaten || '',
          kode_kecamatan: distCode,
          nama_kecamatan: d.nama_kecamatan || '',
          kode_desa: villCode,
          nama_desa: d.nama_desa || '',

          // Bersihkan teks 'NULL' dari database agar tampil bersih di input form
          dusun: d.dusun === 'NULL' ? '' : (d.dusun || ''),
          alamat: d.alamat || '',
          rt: d.rt || '',
          rw: d.rw || '',

          pekerjaan: d.pekerjaan || '',
          pekerjaan_suami: d.pekerjaan_suami || '',
          instansi: d.instansi || '',
          agama: d.agama || 'ISLAM',
          pendidikan_terakhir: d.pendidikan_terakhir || 'SLTA/SEDERAJAT',
          status_kawin: d.status_kawin || 'BELUM KAWIN',
          tanggal_menikah: d.tanggal_menikah || '',
          warga_negara: d.warga_negara || 'WNI',
          no_paspor: d.no_paspor || '',
          negara_asal: d.negara_asal || '',
          nama_ayah: d.nama_ayah || '',
          nama_ibu: d.nama_ibu || '',
        }));

        if (d.tanggal_lahir) {
          handleDateOfBirthChange(d.tanggal_lahir);
        }

      } catch (err: any) {
        setNotification({
          type: 'error',
          message: err.response?.data?.message || 'Gagal memuat data pasien.',
        });
      }
    }
  };

  initEditData();
}, [isEditMode, editId]);

  // 2. Load Default Region Mode Tambah
  useEffect(() => {
    if (!isEditMode) {
      const initDefaultRegion = async () => {
        try {
          const resDefault = await api.get('/regions/default').catch(() => ({ data: null }));
          if (resDefault.data) {
            const def = resDefault.data;
            setSelectedProvince(String(def.province_id));
            setSelectedCity(String(def.city_id));
            setSelectedDistrict(String(def.district_id));

            setFormData((prev) => ({
              ...prev,
              kode_provinsi: String(def.province_id),
              nama_provinsi: def.nama_provinsi,
              kode_kabupaten: String(def.city_id),
              nama_kabupaten: def.nama_kabupaten,
              kode_kecamatan: String(def.district_id),
              nama_kecamatan: def.nama_kecamatan,
            }));
          }
        } catch (err) {
          // Silent catch
        }
      };

      initDefaultRegion();
    }
  }, [isEditMode]);

  // Logika Hitung Usia
  const handleDateOfBirthChange = (dob: string) => {
    setFormData((prev) => ({ ...prev, tanggal_lahir: dob }));

    if (!dob) {
      setAge({ years: 0, months: 0, days: 0 });
      return;
    }

    const birthDate = new Date(dob);
    const today = new Date();

    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months -= 1;
      const lastMonthDate = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonthDate.getDate();
    }

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    setAge({
      years: years >= 0 ? years : 0,
      months: months >= 0 ? months : 0,
      days: days >= 0 ? days : 0,
    });
  };

  const handleAgeChange = (field: 'years' | 'months' | 'days', value: number) => {
    const updatedAge = { ...age, [field]: value < 0 ? 0 : value };
    setAge(updatedAge);

    const today = new Date();
    today.setFullYear(today.getFullYear() - updatedAge.years);
    today.setMonth(today.getMonth() - updatedAge.months);
    today.setDate(today.getDate() - updatedAge.days);

    const formattedDate = today.toISOString().split('T')[0];
    setFormData((prev) => ({ ...prev, tanggal_lahir: formattedDate }));
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // MANUALLY TRIGGER GENERATE NIK DUMMY VIA API
  const handleGenerateNikDummy = async () => {
    if (!formData.kode_kecamatan || !formData.tanggal_lahir || !formData.jenis_kelamin) {
      alert('Pilih Kecamatan, Tanggal Lahir, dan Jenis Kelamin terlebih dahulu untuk membuat NIK Dummy.');
      return;
    }

    setGeneratingNik(true);
    try {
      const res = await api.post('/pasien/generate-nik-dummy', {
        kode_kecamatan: formData.kode_kecamatan,
        tanggal_lahir: formData.tanggal_lahir,
        jenis_kelamin: formData.jenis_kelamin,
      });

      if (res.data?.data?.nik) {
        setFormData((prev) => ({ ...prev, nik: res.data.data.nik }));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal membuat NIK Dummy.');
    } finally {
      setGeneratingNik(false);
    }
  };

  // SUBMIT HANDLER -> REDIRECT LANGSUNG KE SHOW PASIEN
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // LOGIKA UNVERIFIED: Jika NIK kosong, paksa status diverifikasi menjadi false
      const finalIsDiverifikasi = formData.nik ? formData.is_diverifikasi : false;
      const payload = {
        ...formData,
        is_diverifikasi: finalIsDiverifikasi,
        alamat_ktp_berbeda: differentKtp,
      };

      let responseData: any;

      if (isEditMode) {
        const res = await api.put(`/penduduk/${editId}`, payload);
        responseData = res.data;
      } else {
        const res = await api.post('/penduduk', payload);
        responseData = res.data;
      }

      // Ambil ID Pasien dari Response
      const savedPasienId =
        responseData?.id ||
        responseData?.data?.id ||
        responseData?.penduduk?.id ||
        editId;

      // URL Halaman Show Pasien
      const viewUrl = savedPasienId
        ? `/dashboard/pendaftaran/${savedPasienId}`
        : '/dashboard/pendaftaran';

      setNotification({
        type: 'success',
        message: isEditMode
          ? 'Data perubahan pasien berhasil disimpan.'
          : 'Pendaftaran pasien baru berhasil disimpan.',
        redirectUrl: viewUrl,
      });

    } catch (err: any) {
      setNotification({
        type: 'error',
        message: err.response?.data?.message || 'Terjadi kesalahan sistem saat menyimpan data pasien.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans text-xs relative">
      
      {/* NOTIFIKASI BANNER REDIRECT */}
      {notification && (
        <NotificationBanner
          type={notification.type}
          message={notification.message}
          duration={2500}
          onClose={() => {
            const redirect = notification.redirectUrl;
            setNotification(null);
            if (redirect) {
              router.push(redirect);
            }
          }}
        />
      )}

      <form onSubmit={handleSubmit} className="max-w-7xl mx-auto bg-white p-6 rounded-md shadow-xs border border-gray-300">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* ================= KOLOM 1: IDENTITAS UTAMA ================= */}
          <div className="space-y-2.5">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Data Pasien</span>
              <label className="flex items-center space-x-1 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_diverifikasi"
                  checked={formData.is_diverifikasi}
                  onChange={handleInputChange}
                  className="rounded text-blue-600 focus:ring-0"
                />
                <span className="font-semibold text-blue-800">Diverifikasi (lengkap)</span>
              </label>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Data PKM Lain</span>
              <input
                type="text"
                name="data_pkm_lain"
                placeholder="🔍 No. eRM/NIK/No.Asuransi Pasien"
                value={formData.data_pkm_lain}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-green-600 rounded outline-none focus:ring-1 focus:ring-green-600"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">No. eRM *</span>
              <span className="text-gray-500 font-medium italic">- Otomatis -</span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Penjamin</span>
              <select
                name="nama_asuransi"
                value={formData.nama_asuransi}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              >
                <option value="Umum">Umum</option>
                <option value="BPJS Kesehatan">BPJS Kesehatan</option>
                <option value="Asuransi Swasta">Asuransi Swasta</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">No. KK</span>
              <input
                type="text"
                name="no_kk"
                placeholder="🔍 Nomor KK / NIK Anggota Keluarga"
                value={formData.no_kk}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-green-600 rounded outline-none"
              />
            </div>

            {/* INPUT NIK + AUTO GENERATE BUTTON */}
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">NIK</span>
              <div className="flex items-center space-x-1 flex-1">
                <input
                  type="text"
                  name="nik"
                  maxLength={16}
                  placeholder="Kosongkan jika auto-generate"
                  value={formData.nik}
                  onChange={handleInputChange}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none focus:border-blue-500 font-mono"
                />
                <button
                  type="button"
                  onClick={handleGenerateNikDummy}
                  disabled={generatingNik}
                  title="Generate NIK Otomatis"
                  className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded font-semibold text-[10px] shrink-0 transition"
                >
                  {generatingNik ? '...' : '⚡ Dummy'}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">IHS Number</span>
              <input
                type="text"
                name="ihs_number"
                placeholder="IHS Number"
                value={formData.ihs_number}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-200 bg-gray-50 rounded outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Nama *</span>
              <input
                type="text"
                name="nama_lengkap"
                required
                placeholder="NAMA LENGKAP"
                value={formData.nama_lengkap}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none focus:border-blue-500 uppercase"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Status di KK *</span>
              <select
                name="status_hubungan_keluarga"
                value={formData.status_hubungan_keluarga}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              >
                <option value="Kepala Keluarga">Kepala Keluarga</option>
                <option value="Suami">Suami</option>
                <option value="Istri">Istri</option>
                <option value="Anak">Anak</option>
                <option value="Famili Lain">Famili Lain</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Jenis Kelamin *</span>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-1 cursor-pointer">
                  <input
                    type="radio"
                    name="jenis_kelamin"
                    value="L"
                    checked={formData.jenis_kelamin === 'L'}
                    onChange={handleInputChange}
                  />
                  <span>Laki-laki</span>
                </label>
                <label className="flex items-center space-x-1 cursor-pointer">
                  <input
                    type="radio"
                    name="jenis_kelamin"
                    value="P"
                    checked={formData.jenis_kelamin === 'P'}
                    onChange={handleInputChange}
                  />
                  <span>Perempuan</span>
                </label>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Tanggal Lahir *</span>
              <input
                type="date"
                required
                value={formData.tanggal_lahir}
                onChange={(e) => handleDateOfBirthChange(e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Umur</span>
              <div className="flex items-center space-x-1 flex-1">
                <input
                  type="number"
                  value={age.years}
                  onChange={(e) => handleAgeChange('years', parseInt(e.target.value) || 0)}
                  className="w-12 px-1 py-0.5 border border-gray-300 rounded text-center"
                />
                <span>Thn</span>
                <input
                  type="number"
                  value={age.months}
                  onChange={(e) => handleAgeChange('months', parseInt(e.target.value) || 0)}
                  className="w-10 px-1 py-0.5 border border-gray-300 rounded text-center"
                />
                <span>Bln</span>
                <input
                  type="number"
                  value={age.days}
                  onChange={(e) => handleAgeChange('days', parseInt(e.target.value) || 0)}
                  className="w-10 px-1 py-0.5 border border-gray-300 rounded text-center"
                />
                <span>Hr</span>
              </div>
            </div>

            <RegionAutocompleteInput
              label="Tempat Lahir *"
              value={formData.tempat_lahir}
              onChange={(val) => setFormData((prev) => ({ ...prev, tempat_lahir: val }))}
              onSelect={(c) => {
                const cityName = c.nama_lengkap || c.name;
                setFormData((prev) => ({ ...prev, tempat_lahir: cityName }));
              }}
              endpoint="/regions/birth-cities-search"
              placeholder="🔍 KETIK KOTA / KABUPATEN LAHIR"
              required
            />
          </div>

          {/* ================= KOLOM 2: ALAMAT DOMISILI ================= */}
          <div className="space-y-2.5">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">No. Dokumen RM</span>
              <input
                type="text"
                name="no_dokumen_rm"
                placeholder="Nomor Dokumen Rekam Medis"
                value={formData.no_dokumen_rm}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">No. RM Lama</span>
              <input
                type="text"
                name="no_rm_lama"
                placeholder="Nomor Rekam Medis Lama"
                value={formData.no_rm_lama}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">Golongan Darah</span>
              <select
                name="gol_darah"
                value={formData.gol_darah}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              >
                <option value="">- Pilih -</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="AB">AB</option>
                <option value="O">O</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">E-mail</span>
              <input
                type="email"
                name="email"
                placeholder="emailpasien@email.com"
                value={formData.email}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28">No. HP *</span>
              <input
                type="text"
                name="no_hp1"
                required
                placeholder="Nomor Handphone/Telpon"
                value={formData.no_hp1}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              />
            </div>

            {/* WILAYAH CASCADING */}
            <div className="border border-gray-300 rounded p-3 bg-gray-50/50 space-y-2 mt-4 relative">
              <h4 className="font-semibold text-gray-800 text-xs mb-2">Alamat Tempat Tinggal / KTP sama</h4>

              {/* 1. PROVINSI */}
              <RegionAutocompleteInput
                label="Propinsi *"
                value={formData.nama_provinsi}
                zIndexClass="z-40"
                onChange={(val) => {
                  setFormData((prev) => ({
                    ...prev,
                    nama_provinsi: val,
                  }));
                }}
                onSelect={(p) => {
                  setSelectedProvince(String(p.id || p.province_code));
                  setSelectedCity('');
                  setSelectedDistrict('');
                  setFormData((prev) => ({
                    ...prev,
                    kode_provinsi: p.province_code || String(p.id),
                    nama_provinsi: p.name,
                    kode_kabupaten: '',
                    nama_kabupaten: '',
                    kode_kecamatan: '',
                    nama_kecamatan: '',
                    kode_desa: '',
                    nama_desa: '',
                  }));
                }}
                endpoint="/regions/provinces-search"
                placeholder="🔍 KETIK NAMA PROPINSI"
                required
              />

              {/* 2. KOTA / KABUPATEN */}
              <RegionAutocompleteInput
                label="Kota/Kab *"
                value={formData.nama_kabupaten}
                disabled={!selectedProvince}
                zIndexClass="z-30"
                onChange={(val) => {
                  setFormData((prev) => ({
                    ...prev,
                    nama_kabupaten: val,
                  }));
                }}
                onSelect={(c) => {
                  setSelectedCity(String(c.id || c.city_code));
                  setSelectedDistrict('');
                  setFormData((prev) => ({
                    ...prev,
                    kode_kabupaten: c.city_code || String(c.id),
                    nama_kabupaten: c.nama_lengkap || c.name,
                    kode_kecamatan: '',
                    nama_kecamatan: '',
                    kode_desa: '',
                    nama_desa: '',
                  }));
                }}
                endpoint="/regions/cities-search"
                extraParams={selectedProvince ? `province_id=${selectedProvince}` : ''}
                placeholder={selectedProvince ? "🔍 KETIK NAMA KOTA / KABUPATEN" : "⚠️ PILIH PROVINSI TERLEBIH DAHULU"}
                required
              />

              {/* 3. KECAMATAN */}
              <RegionAutocompleteInput
                label="Kecamatan *"
                value={formData.nama_kecamatan}
                disabled={!selectedCity}
                zIndexClass="z-20"
                onChange={(val) => {
                  setFormData((prev) => ({
                    ...prev,
                    nama_kecamatan: val,
                  }));
                }}
                onSelect={(d) => {
                  setSelectedDistrict(String(d.id || d.district_code));
                  setFormData((prev) => ({
                    ...prev,
                    kode_kecamatan: d.district_code || String(d.id),
                    nama_kecamatan: d.name,
                    kode_desa: '',
                    nama_desa: '',
                  }));
                }}
                endpoint="/regions/districts-search"
                extraParams={selectedCity ? `city_id=${selectedCity}` : ''}
                placeholder={selectedCity ? "🔍 KETIK NAMA KECAMATAN" : "⚠️ PILIH KOTA/KAB TERLEBIH DAHULU"}
                required
              />

              {/* 4. KELURAHAN / DESA */}
              <RegionAutocompleteInput
                label="Kelurahan/Desa *"
                value={formData.nama_desa}
                disabled={!selectedDistrict}
                zIndexClass="z-10"
                onChange={(val) => {
                  setFormData((prev) => ({
                    ...prev,
                    nama_desa: val,
                  }));
                }}
                onSelect={(v) => {
                  setFormData((prev) => ({
                    ...prev,
                    kode_desa: v.village_code || String(v.id),
                    nama_desa: v.name,
                  }));
                }}
                endpoint="/regions/villages-search"
                extraParams={selectedDistrict ? `district_id=${selectedDistrict}` : ''}
                placeholder={selectedDistrict ? "🔍 KETIK NAMA KELURAHAN / DESA" : "⚠️ PILIH KECAMATAN TERLEBIH DAHULU"}
                required
              />

              <div className="flex items-center space-x-2 relative z-0">
                <span className="font-semibold text-gray-700 w-28 shrink-0">Dusun</span>
                <input
                  type="text"
                  name="dusun"
                  placeholder="🔍 NAMA DUSUN"
                  value={formData.dusun}
                  onChange={handleInputChange}
                  className="flex-1 px-2 py-1 border border-green-600 bg-white rounded outline-none uppercase"
                />
              </div>

              <div className="flex items-start space-x-2 relative z-0">
                <span className="font-semibold text-gray-700 w-28 shrink-0 pt-1">Alamat *</span>
                <textarea
                  name="alamat"
                  required
                  rows={2}
                  placeholder="Jalan / Gang / Nomor Rumah / Nama Gedung / Komplek / Kampung"
                  value={formData.alamat}
                  onChange={handleInputChange}
                  className="flex-1 px-2 py-1 border border-gray-300 bg-white rounded outline-none"
                ></textarea>
              </div>

              <div className="flex items-center space-x-2 relative z-0">
                <span className="font-semibold text-gray-700 w-28 shrink-0">RT/RW / Pos</span>
                <div className="flex items-center space-x-1.5 flex-1">
                  <input
                    type="text"
                    name="rt"
                    required
                    placeholder="000"
                    value={formData.rt}
                    onChange={handleInputChange}
                    className="w-16 px-2 py-1 border border-gray-300 bg-white rounded text-center outline-none"
                  />
                  <span>/</span>
                  <input
                    type="text"
                    name="rw"
                    required
                    placeholder="000"
                    value={formData.rw}
                    onChange={handleInputChange}
                    className="w-16 px-2 py-1 border border-gray-300 bg-white rounded text-center outline-none"
                  />
                  <input
                    type="text"
                    name="kode_pos"
                    maxLength={5}
                    placeholder="Kode Pos"
                    value={formData.kode_pos || ''}
                    onChange={handleInputChange}
                    className="w-20 px-2 py-1 border border-gray-300 bg-white rounded text-center outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ================= KOLOM 3: ALAMAT KTP & SOSIAL ================= */}
          <div className="space-y-2.5">
            <div className="flex items-center space-x-2 border-b pb-2">
              <label className="flex items-center space-x-2 cursor-pointer font-semibold text-gray-800">
                <input
                  type="checkbox"
                  checked={differentKtp}
                  onChange={(e) => setDifferentKtp(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-0"
                />
                <span>Alamat KTP Jika Berbeda</span>
              </label>
            </div>

            {differentKtp && (
              <div className="p-3 bg-amber-50/60 border border-amber-200 rounded space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-gray-700 w-24 shrink-0">Alamat KTP</span>
                  <input
                    type="text"
                    name="alamat_ktp"
                    placeholder="Alamat Sesuai KTP"
                    value={formData.alamat_ktp}
                    onChange={handleInputChange}
                    className="flex-1 px-2 py-1 border border-gray-300 bg-white rounded outline-none"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-gray-700 w-24 shrink-0">RT/RW KTP</span>
                  <div className="flex items-center space-x-1 flex-1">
                    <input
                      type="text"
                      name="rt_ktp"
                      placeholder="000"
                      value={formData.rt_ktp}
                      onChange={handleInputChange}
                      className="w-16 px-1 py-1 border border-gray-300 bg-white rounded text-center"
                    />
                    <span>/</span>
                    <input
                      type="text"
                      name="rw_ktp"
                      placeholder="000"
                      value={formData.rw_ktp}
                      onChange={handleInputChange}
                      className="w-16 px-1 py-1 border border-gray-300 bg-white rounded text-center"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 1. PEKERJAAN (z-30) */}
            <AutocompleteInput
              label="Pekerjaan *"
              value={formData.pekerjaan}
              zIndexClass="z-50"
              onChange={(val) => setFormData((prev) => ({ ...prev, pekerjaan: val }))}
              endpoint="/master/pekerjaan"
              placeholder="🔍 KETIK PEKERJAAN"
              required
            />

            {/* 2. PEKERJAAN SUAMI (z-20) */}
            <AutocompleteInput
              label="Pekerjaan Suami"
              value={formData.pekerjaan_suami}
              zIndexClass="z-40"
              onChange={(val) => setFormData((prev) => ({ ...prev, pekerjaan_suami: val }))}
              endpoint="/master/pekerjaan" // Bisa pakai endpoint yang sama dengan pekerjaan
              placeholder="🔍 KETIK PEKERJAAN SUAMI"
            />

            <AutocompleteInput
              label="Instansi"
              value={formData.instansi}
              zIndexClass="z-30"
              onChange={(val) => setFormData((prev) => ({ ...prev, instansi: val }))}
              endpoint="/master/instansi"
              placeholder="🔍 KETIK INSTANSI"
            />

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">Agama *</span>
              <select
                name="agama"
                value={formData.agama}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              >
                <option value="ISLAM">ISLAM</option>
                <option value="KRISTEN">KRISTEN</option>
                <option value="KATOLIK">KATOLIK</option>
                <option value="HINDU">HINDU</option>
                <option value="BUDDHA">BUDDHA</option>
                <option value="KHONGHUCU">KHONGHUCU</option>
                <option value="LAINNYA">LAINNYA</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">Pendidikan *</span>
              <select
                name="pendidikan_terakhir"
                value={formData.pendidikan_terakhir}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              >
                <option value="TIDAK/BELUM SEKOLAH">TIDAK/BELUM SEKOLAH</option>
                <option value="BELUM TAMAT SD/SEDERAJAT">BELUM TAMAT SD/SEDERAJAT</option>
                <option value="TAMAT SD/SEDERAJAT">TAMAT SD/SEDERAJAT</option>
                <option value="SLTP/SEDERAJAT">SLTP/SEDERAJAT</option>
                <option value="SLTA/SEDERAJAT">SLTA/SEDERAJAT</option>
                <option value="DIPLOMA I">DIPLOMA I</option>
                <option value="DIPLOMA II">DIPLOMA II</option>
                <option value="AKADEMI/DIPLOMA III/SARJANA MUDA">AKADEMI/DIPLOMA III/SARJANA MUDA</option>
                <option value="DIPLOMA IV/STRATA I">DIPLOMA IV/STRATA I</option>
                <option value="STRATA II">STRATA II</option>
                <option value="STRATA III">STRATA III</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">Status Perkawinan *</span>
              <select
                name="status_kawin"
                value={formData.status_kawin}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              >
                <option value="BELUM KAWIN">BELUM KAWIN</option>
                <option value="KAWIN">KAWIN</option>
                <option value="CERAI HIDUP">CERAI HIDUP</option>
                <option value="CERAI MATI">CERAI MATI</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">Tanggal Menikah</span>
              <input
                type="date"
                name="tanggal_menikah"
                value={formData.tanggal_menikah}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">Warga Negara *</span>
              <select
                name="warga_negara"
                value={formData.warga_negara}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
              >
                <option value="WNI">WNI (Warga Negara Indonesia)</option>
                <option value="WNA">WNA (Warga Negara Asing)</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">No. Paspor</span>
              <div className="flex items-center space-x-1 flex-1">
                <input
                  type="text"
                  name="no_paspor"
                  placeholder="No Paspor"
                  value={formData.no_paspor}
                  onChange={handleInputChange}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none"
                />
                <input
                  type="text"
                  name="negara_asal"
                  placeholder="NEGARA ASAL"
                  value={formData.negara_asal}
                  onChange={handleInputChange}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none uppercase"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">Nama Ayah/KK</span>
              <input
                type="text"
                name="nama_ayah"
                placeholder="NAMA AYAH"
                value={formData.nama_ayah}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none uppercase"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="font-semibold text-gray-700 w-28 shrink-0">Nama Ibu</span>
              <input
                type="text"
                name="nama_ibu"
                placeholder="NAMA GADIS IBU"
                value={formData.nama_ibu}
                onChange={handleInputChange}
                className="flex-1 px-2 py-1 border border-gray-300 rounded outline-none uppercase"
              />
            </div>
          </div>

        </div>

        {/* TOMBOL AKSI SUBMIT */}
        <div className="mt-8 border-t pt-4 flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded text-xs transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs shadow transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Memproses...' : isEditMode ? 'Simpan Perubahan Data' : 'Simpan Pendaftaran Pasien'}
          </button>
        </div>

      </form>
    </div>
  );
}