'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

interface KunjunganItem {
  id: number;
  no_antrean: string;
  tanggal_kunjungan: string;
  poli_tujuan: string;
  status: string; // MENUNGGU_POLI, DIPERIKSA, MENUNGGU_OBAT, SELESAI
  created_at: string;
  dokter?: { name: string };
  pasien: {
    no_rm: string;
    nama_asuransi: string;
    penduduk: {
      nama_lengkap: string;
      nik: string;
      jenis_kelamin: string;
      tanggal_lahir: string;
      alamat: string;
      nama_desa: string;
    }
  }
}

export default function DaftarKunjunganPage() {
  const [kunjunganList, setKunjunganList] = useState<KunjunganItem[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Filter States
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchKunjungan();
  }, [tanggal]); // Akan fetch ulang setiap kali tanggal berubah

  const fetchKunjungan = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/kunjungan?tanggal=${tanggal}&search=${search}`);
      setKunjunganList(response.data.data);
    } catch (error) {
      console.error('Gagal memuat data kunjungan:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (dob: string) => {
    if (!dob) return '-';
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} Tahun`;
  };

  // FUNGSI PEWARNAAN BARIS BERDASARKAN STATUS
  const getRowColorClass = (status: string) => {
    switch (status) {
      case 'SELESAI': 
        return 'bg-green-100 hover:bg-green-200'; // Hijau
      case 'DIPERIKSA':
        return 'bg-pink-100 hover:bg-pink-200'; // Merah Muda
      case 'MENUNGGU_OBAT':
        return 'bg-yellow-100 hover:bg-yellow-200'; // Kuning Muda
      default:
        return 'bg-white hover:bg-gray-50'; // Putih (Menunggu)
    }
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen text-[11px] font-sans">
      
      {/* HEADER & FILTER (Sesuai Gambar) */}
      <div className="bg-white p-4 rounded border border-gray-300 mb-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-bold text-gray-700">Data Pendaftaran Kunjungan</h2>
          <div className="flex space-x-2">
            <button className="px-3 py-1.5 border border-green-500 text-green-600 font-semibold rounded hover:bg-green-50">Daftar Rencana Kontrol</button>
            <button className="px-3 py-1.5 border border-green-500 text-green-600 font-semibold rounded hover:bg-green-50">Print</button>
            <button className="px-3 py-1.5 border border-green-500 text-green-600 font-semibold rounded hover:bg-green-50">Export Excel</button>
          </div>
        </div>

        {/* Baris Filter Form */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
          <input 
            type="date" 
            value={tanggal} 
            onChange={(e) => setTanggal(e.target.value)} 
            className="px-2 py-1.5 border rounded outline-none" 
          />
          <select className="px-2 py-1.5 border rounded outline-none"><option>- Asuransi -</option></select>
          <select className="px-2 py-1.5 border rounded outline-none"><option>- Semua Ruangan -</option></select>
          <select className="px-2 py-1.5 border rounded outline-none"><option>- Semua Dokter -</option></select>
          <select className="px-2 py-1.5 border rounded outline-none"><option>- Semua Pemeriksaan -</option></select>
        </div>

        <div className="flex items-center space-x-2">
          <input 
            type="text" 
            placeholder="Pencarian Nama / NIK..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64 px-2 py-1.5 border rounded outline-none" 
          />
          <button onClick={fetchKunjungan} className="px-4 py-1.5 bg-green-500 text-white font-semibold rounded hover:bg-green-600">Cari</button>
          <button onClick={() => { setSearch(''); setTanggal(new Date().toISOString().split('T')[0]); fetchKunjungan(); }} className="px-4 py-1.5 border font-semibold rounded hover:bg-gray-50 ml-auto">Reset</button>
        </div>
      </div>

      {/* TABEL DATA KUNJUNGAN */}
      <div className="bg-white rounded border border-gray-300 overflow-x-auto shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100 border-b border-gray-300 font-bold text-gray-700 text-center">
            <tr>
              <th className="p-2 border-r">No.</th>
              <th className="p-2 border-r">Waktu Pendaftaran</th>
              <th className="p-2 border-r">Data Pasien</th>
              <th className="p-2 border-r">Poli Tujuan</th>
              <th className="p-2 border-r">Dokter</th>
              <th className="p-2 border-r">Asuransi</th>
              <th className="p-2 border-r">Status BPJS</th>
              <th className="p-2 border-r">Status Pelayanan</th>
              <th className="p-2">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan={9} className="p-6 text-center text-gray-500">Memuat data...</td></tr>
            ) : kunjunganList.length > 0 ? (
              kunjunganList.map((item, index) => (
                <tr key={item.id} className={`transition ${getRowColorClass(item.status)}`}>
                  <td className="p-2 border-r text-center font-bold">{item.no_antrean || index + 1}</td>
                  <td className="p-2 border-r text-center">
                    {new Date(item.created_at).toLocaleDateString('id-ID')}<br />
                    <span className="text-gray-500 font-mono">{new Date(item.created_at).toLocaleTimeString('id-ID')}</span>
                  </td>
                  <td className="p-2 border-r">
                    <div className="font-bold uppercase text-blue-700 underline">{item.pasien.penduduk.nama_lengkap}</div>
                    <ul className="list-disc pl-4 mt-1 text-gray-700">
                      <li>eRM: <strong>{item.pasien.no_rm}</strong></li>
                      <li>NIK: {item.pasien.penduduk.nik}</li>
                      <li>Umur: {calculateAge(item.pasien.penduduk.tanggal_lahir)}</li>
                      <li>Alamat: {item.pasien.penduduk.alamat}</li>
                    </ul>
                    <div className="mt-2 inline-block bg-teal-500 text-white px-2 py-0.5 rounded text-[9px] font-bold">KONDISI STABIL</div>
                  </td>
                  <td className="p-2 border-r text-center font-semibold underline">{item.poli_tujuan}</td>
                  <td className="p-2 border-r text-center">{item.dokter?.name || '-'}</td>
                  <td className="p-2 border-r">
                    <div className="font-semibold">{item.pasien.nama_asuransi}</div>
                    <div className="text-gray-500">- Status: AKTIF</div>
                  </td>
                  <td className="p-2 border-r text-center">
                    <input type="checkbox" checked readOnly className="mr-1" /> BPJS Valid
                  </td>
                  <td className="p-2 border-r text-center font-bold">
                    {item.status.replace('_', ' ')}
                  </td>
                  <td className="p-2 text-center space-y-1">
                    <button className="w-full px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded shadow-sm">Cetak</button>
                    <button className="w-full px-2 py-1 bg-green-500 hover:bg-green-600 text-white rounded shadow-sm">General Consent</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={9} className="p-6 text-center text-gray-500">Tidak ada pendaftaran kunjungan pada tanggal tersebut.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      
    </div>
  );
}