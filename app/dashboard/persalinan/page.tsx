'use client';

import React, { useState } from 'react';

// =========================================================================
// MOCK DATA
// =========================================================================
const recentReferrals = [
  { id: 1, nama: 'Ny. Siti Rohmah', umur: 28, uk: '38 Minggu', tujuan: 'RSUD Garut', alasan: 'Preeklampsia Berat (PEB)', status: 'Dirawat di RS' },
  { id: 2, nama: 'Ny. Anisa', umur: 32, uk: '40 Minggu', tujuan: 'RS Jasa Kartini', alasan: 'Partus Lama / Kala II Memanjang', status: 'Selesai' },
  { id: 3, nama: 'Ny. Dewi Lestari', umur: 24, uk: '39 Minggu', tujuan: 'RSUD Garut', alasan: 'Ketuban Pecah Dini (KPD) > 12 Jam', status: 'Dirawat di RS' },
  { id: 4, nama: 'Ny. Rina', umur: 35, uk: '37 Minggu', tujuan: 'RSIA dr. Hj. Karmini', alasan: 'Fetal Distress (Gawat Janin)', status: 'Selesai' },
];

const activeAmbulance = [
  { id: 1, nama: 'Ny. Wati', kondisi: 'Perdarahan Postpartum (HPP)', tujuan: 'RSUD Garut', berangkat: '14:15 WIB', estimasi: '14:45 WIB', driver: 'Bpk. Herman' }
];

const chartDataBulan = [
  { label: 'Jan', value: 45 }, { label: 'Feb', value: 38 }, { label: 'Mar', value: 52 },
  { label: 'Apr', value: 48 }, { label: 'Mei', value: 60 }, { label: 'Jun', value: 55 },
  { label: 'Jul', value: 40 }, { label: 'Ags', value: 25 }, { label: 'Sep', value: 0 },
  { label: 'Okt', value: 0 }, { label: 'Nov', value: 0 }, { label: 'Des', value: 0 },
];

export default function DashboardPersalinanPage() {
  const [grafikFilter, setGrafikFilter] = useState<'hari' | 'minggu' | 'bulan' | 'tahun'>('bulan');
  const [selectedYear, setSelectedYear] = useState('2026');

  // Menghitung tinggi maksimum untuk grafik batang manual
  const maxChartValue = Math.max(...chartDataBulan.map(d => d.value)) || 100;

  return (
    <div className="min-h-screen bg-[#f4f6f9] p-4 text-[13px] font-sans text-gray-700">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Dashboard Persalinan & KIA</h1>
          <p className="text-gray-500 mt-1">Pemantauan pasien bersalin, nifas, dan rujukan secara real-time.</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 shadow-sm flex items-center gap-2">
            <span>📥</span> Unduh Laporan
          </button>
          <button className="bg-pink-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-pink-700 shadow-sm flex items-center gap-2">
            <span>➕</span> Pasien Masuk VK
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 1: KEY PERFORMANCE INDICATORS (KPI CARDS) */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        
        {/* Card ANC */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 border-l-4 border-l-blue-500">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-2xl">🤰</div>
          <div>
            <p className="text-gray-500 text-xs font-semibold uppercase">Pasien ANC Aktif</p>
            <h3 className="text-2xl font-bold text-gray-800">142</h3>
            <p className="text-[10px] text-emerald-600 font-medium">↑ 12 dari bulan lalu</p>
          </div>
        </div>

        {/* Card Persalinan */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 border-l-4 border-l-emerald-500">
          <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-2xl">👶</div>
          <div>
            <p className="text-gray-500 text-xs font-semibold uppercase">Lahir di Klinik</p>
            <h3 className="text-2xl font-bold text-gray-800">363</h3>
            <p className="text-[10px] text-gray-500 font-medium">Tahun {selectedYear}</p>
          </div>
        </div>

        {/* Card Nifas */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 border-l-4 border-l-purple-500">
          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-2xl">🛏️</div>
          <div>
            <p className="text-gray-500 text-xs font-semibold uppercase">Pasien Nifas</p>
            <h3 className="text-2xl font-bold text-gray-800">14</h3>
            <p className="text-[10px] text-gray-500 font-medium">Sedang dirawat / Observasi</p>
          </div>
        </div>

        {/* Card Rujukan Total */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 border-l-4 border-l-orange-500">
          <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-2xl">🏥</div>
          <div>
            <p className="text-gray-500 text-xs font-semibold uppercase">Total Dirujuk</p>
            <h3 className="text-2xl font-bold text-gray-800">45</h3>
            <p className="text-[10px] text-red-500 font-medium">11.0% dari total ANC</p>
          </div>
        </div>

        {/* Card Ambulans (LIVE) */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-red-200 flex items-center gap-4 bg-gradient-to-br from-white to-red-50 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-red-100 rounded-full animate-ping opacity-50"></div>
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-2xl z-10 animate-bounce">🚑</div>
          <div className="z-10">
            <p className="text-red-600 text-xs font-bold uppercase tracking-wider">Ambulans Berjalan</p>
            <h3 className="text-2xl font-bold text-red-700">{activeAmbulance.length} <span className="text-sm font-normal">Pasien</span></h3>
            <p className="text-[10px] font-bold text-red-600 bg-red-100 inline-block px-1.5 py-0.5 rounded mt-1">Status: EMERGENCY</p>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 2: GRAFIK & LIVE TRACKING */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* KIRI: GRAFIK PERSALINAN (Makan 2 Kolom) */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 lg:col-span-2 flex flex-col">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
            <div>
              <h2 className="font-bold text-gray-800 text-base">Grafik Persalinan</h2>
              <p className="text-xs text-gray-500">Statistik jumlah ibu bersalin di Klinik Alinea.</p>
            </div>
            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              <select 
                value={selectedYear} 
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-white border border-gray-200 text-xs rounded-md px-2 py-1 outline-none font-semibold text-gray-700"
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>
              <div className="flex gap-1">
                {['hari', 'minggu', 'bulan', 'tahun'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setGrafikFilter(filter as any)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md capitalize transition ${
                      grafikFilter === filter ? 'bg-pink-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Area Grafik Batang Custom CSS */}
          <div className="flex-1 min-h-[250px] flex items-end gap-2 mt-4 pt-4 border-b border-gray-200 relative pb-2">
            {/* Garis Horizontal Bantuan */}
            <div className="absolute top-0 left-0 w-full border-t border-dashed border-gray-200 z-0"></div>
            <div className="absolute top-1/2 left-0 w-full border-t border-dashed border-gray-200 z-0"></div>
            
            {/* Bar Grafik */}
            {chartDataBulan.map((data, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 z-10 group">
                <div className="w-full flex justify-center relative">
                  {/* Tooltip Hover */}
                  <div className="absolute -top-8 bg-gray-800 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                    {data.value} Pasien
                  </div>
                  {/* Tiang Bar */}
                  <div 
                    className={`w-8 md:w-12 rounded-t-md transition-all duration-500 ${data.value > 0 ? 'bg-gradient-to-t from-pink-400 to-pink-500 group-hover:from-pink-500 group-hover:to-pink-600' : 'bg-gray-100'}`}
                    style={{ height: `${(data.value / maxChartValue) * 200}px` }}
                  ></div>
                </div>
                <span className="text-[10px] font-semibold text-gray-500">{data.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* KANAN: STATUS RUANGAN & AMBULANS LIVE */}
        <div className="flex flex-col gap-6">
          
          {/* Status Ruangan (Bed Occupancy Rate) */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex-1">
            <h2 className="font-bold text-gray-800 text-base mb-4 border-b border-gray-100 pb-2">Ketersediaan Bed (BOR)</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-700">Ruang Bersalin (VK)</span>
                  <span className="text-pink-600">3 / 4 Terisi</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div className="bg-pink-500 h-2.5 rounded-full w-[75%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-700">Ruang Nifas / Pemulihan</span>
                  <span className="text-purple-600">14 / 20 Terisi</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div className="bg-purple-500 h-2.5 rounded-full w-[70%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-700">Ruang Isolasi / IGD Kebidanan</span>
                  <span className="text-emerald-600">0 / 2 Terisi (Kosong)</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div className="bg-emerald-500 h-2.5 rounded-full w-[0%]"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Ambulans Live Tracking */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 p-5 rounded-xl shadow-md text-white relative overflow-hidden flex-1">
            <div className="absolute right-[-20px] top-[-20px] opacity-10 text-8xl">🚑</div>
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold text-base flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></span>
                Pasien Sedang Dirujuk
              </h2>
            </div>
            
            {activeAmbulance.map(amb => (
              <div key={amb.id} className="bg-black/20 rounded-lg p-3 backdrop-blur-sm border border-white/10">
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-lg">{amb.nama}</span>
                  <span className="bg-red-800 text-[10px] px-2 py-0.5 rounded font-bold">{amb.tujuan}</span>
                </div>
                <p className="text-xs text-red-100 mb-3 font-medium">Pemberat: {amb.kondisi}</p>
                
                <div className="flex items-center gap-2 text-[10px]">
                  <div className="flex-1 bg-white/20 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-white h-full w-[60%] relative">
                      <span className="absolute right-0 -top-1">🚑</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between text-[10px] mt-2 text-red-100">
                  <span>Berangkat: {amb.berangkat}</span>
                  <span>Est. Tiba: {amb.estimasi}</span>
                </div>
                <div className="mt-2 text-[10px] border-t border-white/20 pt-2 text-red-200">
                  Driver / Nakes: {amb.driver}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 3: TABEL PASIEN RUJUKAN & PENYAKIT PEMBERAT */}
      {/* ===================================================================== */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="font-bold text-gray-800 text-base">Riwayat Pasien Dirujuk & Penyakit Pemberat</h2>
            <p className="text-xs text-gray-500 mt-0.5">Daftar pasien maternal yang memerlukan tindakan faskes rujukan.</p>
          </div>
          <button className="text-pink-600 text-xs font-semibold hover:underline">Lihat Semua Data →</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-max">
            <thead className="bg-[#f8f9fa] text-[11px] font-bold text-gray-600 uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="p-3">Nama Pasien</th>
                <th className="p-3 text-center">Umur</th>
                <th className="p-3 text-center">Usia Kehamilan</th>
                <th className="p-3">Diagnosis / Penyakit Pemberat</th>
                <th className="p-3">Faskes Tujuan</th>
                <th className="p-3 text-center">Status Rujukan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {recentReferrals.map((rujukan) => (
                <tr key={rujukan.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 font-semibold text-gray-800">{rujukan.nama}</td>
                  <td className="p-3 text-center">{rujukan.umur} Thn</td>
                  <td className="p-3 text-center">{rujukan.uk}</td>
                  <td className="p-3">
                    <span className="bg-red-50 text-red-700 border border-red-100 px-2 py-1 rounded font-medium block w-max">
                      {rujukan.alasan}
                    </span>
                  </td>
                  <td className="p-3 font-medium text-gray-600">{rujukan.tujuan}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      rujukan.status === 'Dirawat di RS' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {rujukan.status}
                    </span>
                  </td>
                </tr>
              ))}
              {recentReferrals.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-gray-400">Belum ada data rujukan bulan ini.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}