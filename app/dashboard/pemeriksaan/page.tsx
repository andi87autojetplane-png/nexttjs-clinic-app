'use client';

import React, { useState } from 'react';

// =========================================================================
// MOCK DATA: DAFTAR PASIEN (Sesuai dengan kolom pada gambar)
// =========================================================================
const mockQueueList = [
  {
    id: 1,
    no_antrean: 'HA-0001',
    poli: 'Layanan Gigi & Mulut',
    kamar: 'Usia Produktif',
    dokter: 'KHUMAEROH NISA',
    tgl_daftar: '06-08-2026\n08:38:40',
    no_erm: '0000000002119948',
    no_rm_lama: '',
    nik: '',
    nama: 'MUHAMAD ROUP',
    skrining: 'kondisi stabil',
    jk: 'Laki-laki',
    ttl: 'GARUT,\n20-04-1999',
    u_tahun: 27,
    u_bulan: 3,
    u_hari: 17,
    asuransi: 'BPJS Kesehatan-\nPENDAFTARAN',
    status_bpjs: 'aktif', // flag untuk icon
    faskes_asal: 'SUKAMULYA',
    prb: 'Tidak',
    prolanis: 'Tidak',
    kelainan: '',
    askep: 'Tidak',
  },
  {
    id: 2,
    no_antrean: 'IA-0004',
    poli: 'Ibu Hamil & Nifas',
    kamar: '',
    dokter: 'ARUM WULAN DINI',
    tgl_daftar: '06-08-2026\n09:10:37',
    no_erm: '0000000001714390',
    no_rm_lama: '',
    nik: '3205087108950001',
    nama: 'VINA AGUSTINA SYAMSIAH',
    skrining: 'kondisi stabil',
    jk: 'Perempuan',
    ttl: 'GARUT,\n31-08-1995',
    u_tahun: 30,
    u_bulan: 11,
    u_hari: 6,
    asuransi: 'BPJS Kesehatan-',
    status_bpjs: 'aktif',
    faskes_asal: 'SUKAMULYA',
    prb: 'Tidak',
    prolanis: 'Tidak',
    kelainan: '',
    askep: 'Tidak',
  },
  {
    id: 3,
    no_antrean: 'JA-0007',
    poli: 'Balita & Anak Pra-Sekolah',
    kamar: '',
    dokter: 'ARUM WULAN DINI',
    tgl_daftar: '06-08-2026\n09:24:49',
    no_erm: '0000000002120204',
    no_rm_lama: '',
    nik: '',
    nama: 'GISA',
    skrining: 'kondisi stabil',
    jk: 'Perempuan',
    ttl: 'GARUT,\n06-11-2025',
    u_tahun: 0,
    u_bulan: 9,
    u_hari: 0,
    asuransi: 'Umum-',
    status_bpjs: 'non-aktif',
    faskes_asal: '',
    prb: '',
    prolanis: '',
    kelainan: '',
    askep: 'Tidak',
  },
];

// Daftar menu pemeriksaan standar
const examinationMenus = [
  { id: 'anamnesa', label: 'Anamnesa', icon: '📝' },
  { id: 'diagnosa', label: 'Diagnosa', icon: '🩺' },
  { id: 'resep', label: 'Resep', icon: '💊' },
  { id: 'tindakan', label: 'Tindakan', icon: '⚕️' },
];

export default function PemeriksaanPasienPage() {
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [activeMenu, setActiveMenu] = useState('anamnesa');

  const handleDoubleClickRow = (patient: any) => {
    setSelectedPatient(patient);
    setActiveMenu('anamnesa');
    setViewMode('form');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedPatient(null);
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] p-4 text-[13px] font-sans text-gray-700">
      
      {/* ===================================================================== */}
      {/* TAMPILAN 1: DAFTAR PASIEN ANTREAN (LIST MODE) */}
      {/* ===================================================================== */}
      {viewMode === 'list' && (
        <div className="bg-white border border-gray-300 rounded shadow-sm animate-fadeIn">
          
          {/* HEADER SECTION */}
          <div className="flex justify-between items-center p-3 border-b border-gray-200">
            <h1 className="font-semibold text-[15px] text-gray-800">Data Pelayanan Medis</h1>
            <div className="flex items-center gap-3">
              <span className="text-red-500 text-xs font-semibold">Fitur tunda aktif : Tanggal : 06-08-2026</span>
              <button className="border border-green-500 text-green-600 px-3 py-1 rounded text-xs hover:bg-green-50 transition">
                Daftar Tunggu
              </button>
            </div>
          </div>

          {/* FILTERS SECTION */}
          <div className="p-3 space-y-3 bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
              <div className="flex bg-white border border-gray-300 rounded overflow-hidden col-span-1">
                <input type="text" defaultValue="06-08-2026" className="w-full px-2 py-1 outline-none text-xs" />
                <button className="bg-gray-100 px-2 border-l border-gray-300">📅</button>
              </div>
              <select className="border border-gray-300 rounded px-2 py-1 text-xs bg-white outline-none col-span-1">
                <option>- Semua Ruangan -</option>
              </select>
              <select className="border border-gray-300 rounded px-2 py-1 text-xs bg-white outline-none col-span-1">
                <option>- Semua Dokter -</option>
              </select>
              <select className="border border-green-600 rounded px-2 py-1 text-xs bg-white outline-none col-span-1">
                <option>Belum Diperiksa</option>
                <option>- Semua Pemeriksaan -</option>
                <option>Sedang Diperiksa</option>
                <option>Sudah Diperiksa</option>
                <option>Batal Berobat</option>
              </select>
              <select className="border border-green-600 rounded px-2 py-1 text-xs bg-white outline-none col-span-1">
                <option>- Semua Skrining Visual -</option>
                <option>Belum Skrining</option>
                <option>Merah</option>
                <option>Oranye</option>
                <option>Kuning</option>
                <option>Hijau</option>
              </select>
              <select className="border border-green-600 rounded px-2 py-1 text-xs bg-white outline-none col-span-1">
                <option>- Pilih Hasil Kritis -</option>
                <option>Kritis</option>
                <option>Tidak Kritis</option>
              </select>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
              <select className="border border-green-600 rounded px-2 py-1 text-xs bg-white outline-none col-span-1">
                <option>- Semua Klaster -</option>
                <option>Klaster 2</option>
                <option>Klaster 3</option>
                <option>Klaster 4</option>
              </select>
              <select className="border border-gray-300 rounded px-2 py-1 text-xs bg-white outline-none col-span-1">
                <option>- Semua Siklus Hidup -</option>
              </select>
            </div>

            <div className="flex justify-between items-center pt-2">
              <div className="flex gap-2 w-full md:w-1/3">
                <input type="text" placeholder="Pencarian" className="border border-gray-300 rounded px-3 py-1.5 text-xs w-full outline-none" />
                <button className="bg-green-600 text-white px-4 py-1.5 rounded text-xs hover:bg-green-700">Cari</button>
              </div>
              <button className="border border-gray-300 text-green-600 bg-white px-4 py-1.5 rounded text-xs hover:bg-gray-50">Reset</button>
            </div>
          </div>

          {/* TABLE SECTION */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-max">
              <thead className="bg-[#f2f2f2] text-[11px] font-bold text-gray-700 text-center border-b-2 border-gray-300">
                <tr>
                  <th className="p-2 border-r border-gray-300">No.</th>
                  <th className="p-2 border-r border-gray-300">No.<br/>Antrean</th>
                  <th className="p-2 border-r border-gray-300">Poli/Ruangan</th>
                  <th className="p-2 border-r border-gray-300">Kamar</th>
                  <th className="p-2 border-r border-gray-300">Dokter</th>
                  <th className="p-2 border-r border-gray-300">Tanggal<br/>Daftar</th>
                  <th className="p-2 border-r border-gray-300">No. eRM</th>
                  <th className="p-2 border-r border-gray-300">No RM<br/>Lama</th>
                  <th className="p-2 border-r border-gray-300">NIK</th>
                  <th className="p-2 border-r border-gray-300">Nama Pasien</th>
                  <th className="p-2 border-r border-gray-300">Jenis<br/>Kelamin</th>
                  <th className="p-2 border-r border-gray-300">Tempat &<br/>Tgl.Lahir</th>
                  <th className="p-2 border-r border-gray-300">Umur<br/>Tahun</th>
                  <th className="p-2 border-r border-gray-300">Umur<br/>Bulan</th>
                  <th className="p-2 border-r border-gray-300">Umur<br/>Hari</th>
                  <th className="p-2 border-r border-gray-300">Asuransi</th>
                  <th className="p-2 border-r border-gray-300">Status<br/>BPJS</th>
                  <th className="p-2 border-r border-gray-300">Faskes Asal</th>
                  <th className="p-2 border-r border-gray-300">Status<br/>PRB</th>
                  <th className="p-2 border-r border-gray-300">Status<br/>Prolanis</th>
                  <th className="p-2 border-r border-gray-300">Keadaan/<br/>Kelainan<br/>Pasien</th>
                  <th className="p-2 border-gray-300">Status<br/>Askep</th>
                </tr>
              </thead>
              <tbody className="text-[11px] divide-y divide-gray-200">
                {mockQueueList.map((patient, index) => (
                  <tr 
                    key={patient.id} 
                    onDoubleClick={() => handleDoubleClickRow(patient)}
                    className="hover:bg-[#e8f4f8] transition-colors cursor-pointer group"
                    title="Klik 2x untuk memeriksa"
                  >
                    <td className="p-2 border-r border-gray-200 text-center">{index + 1}</td>
                    <td className="p-2 border-r border-gray-200 text-center">{patient.no_antrean}</td>
                    <td className="p-2 border-r border-gray-200">{patient.poli}</td>
                    <td className="p-2 border-r border-gray-200">{patient.kamar}</td>
                    <td className="p-2 border-r border-gray-200 uppercase">{patient.dokter}</td>
                    <td className="p-2 border-r border-gray-200 text-center whitespace-pre-line">{patient.tgl_daftar}</td>
                    <td className="p-2 border-r border-gray-200 font-mono">{patient.no_erm}</td>
                    <td className="p-2 border-r border-gray-200">{patient.no_rm_lama}</td>
                    <td className="p-2 border-r border-gray-200">{patient.nik}</td>
                    <td className="p-2 border-r border-gray-200">
                      <div className="font-semibold">{patient.nama}</div>
                      <div className="mt-1 flex items-center gap-1">
                        <span className="text-[10px]">Skrining Visual :</span>
                        <br/>
                      </div>
                      <div className="inline-block bg-[#00a65a] text-white text-[10px] px-1.5 py-0.5 rounded mt-0.5">
                        • {patient.skrining}
                      </div>
                    </td>
                    <td className="p-2 border-r border-gray-200">{patient.jk}</td>
                    <td className="p-2 border-r border-gray-200 whitespace-pre-line">{patient.ttl}</td>
                    <td className="p-2 border-r border-gray-200 text-center">{patient.u_tahun} Tahun</td>
                    <td className="p-2 border-r border-gray-200 text-center">{patient.u_bulan} Bulan</td>
                    <td className="p-2 border-r border-gray-200 text-center">{patient.u_hari} Hari</td>
                    <td className="p-2 border-r border-gray-200 whitespace-pre-line">{patient.asuransi}</td>
                    <td className="p-2 border-r border-gray-200 text-center text-lg">
                      {patient.status_bpjs === 'aktif' ? '⚙️¹' : '🧿'}
                    </td>
                    <td className="p-2 border-r border-gray-200">{patient.faskes_asal}</td>
                    <td className="p-2 border-r border-gray-200 text-center">{patient.prb}</td>
                    <td className="p-2 border-r border-gray-200 text-center">{patient.prolanis}</td>
                    <td className="p-2 border-r border-gray-200">{patient.kelainan}</td>
                    <td className="p-2 text-center">{patient.askep}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


      {/* ===================================================================== */}
      {/* TAMPILAN 2: FORMULIR PELAYANAN MEDIS (FORM MODE) */}
      {/* ===================================================================== */}
      {viewMode === 'form' && selectedPatient && (
        <div className="animate-fadeIn">
          {/* HEADER INFO PASIEN (Tetap Sama Seperti Sebelumnya) */}
          <div className="bg-white p-4 shadow-sm border border-gray-200 rounded mb-3 flex flex-col md:flex-row justify-between md:items-center gap-4 border-l-4 border-l-blue-600">
            <div>
              <h1 className="font-bold text-lg text-gray-800">Pelayanan Medis Pasien</h1>
              <div className="flex gap-4 text-xs mt-1.5">
                <p className="text-gray-600">No. Antrean: <span className="font-bold text-orange-600">{selectedPatient.no_antrean}</span></p>
                <p className="text-gray-600">No. eRM: <span className="font-mono font-bold text-blue-600">{selectedPatient.no_erm}</span></p>
                <p className="text-gray-600">Nama: <span className="font-bold uppercase">{selectedPatient.nama}</span></p>
                <p className="text-gray-600">Poli: <span className="font-bold">{selectedPatient.poli}</span></p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleBackToList}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-xs font-semibold hover:bg-gray-300 transition shadow-sm cursor-pointer"
              >
                &larr; Kembali ke Daftar
              </button>
            </div>
          </div>

          {/* NAVIGASI MENU HORIZONTAL */}
          <div className="bg-white shadow-sm border border-gray-200 rounded mb-3 overflow-hidden">
            <div className="p-2 flex overflow-x-auto hide-scrollbar gap-1 items-center bg-gray-50 border-b border-gray-200">
              {examinationMenus.map((menu) => {
                const isActive = activeMenu === menu.id;
                return (
                  <button
                    key={menu.id}
                    onClick={() => setActiveMenu(menu.id)}
                    className={`whitespace-nowrap px-4 py-2 rounded text-xs font-semibold transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-[#00a65a] text-white shadow-md' 
                        : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-1.5">{menu.icon}</span>
                    {menu.label}
                  </button>
                );
              })}
            </div>

            {/* AREA KONTEN DINAMIS FORM */}
            <div className="p-5 min-h-[400px]">
              <h2 className="font-bold text-gray-800 uppercase text-sm border-b-2 border-[#00a65a] inline-block mb-4 pb-1">
                Form {examinationMenus.find(m => m.id === activeMenu)?.label}
              </h2>
              
              {activeMenu === 'anamnesa' ? (
                <div className="text-xs text-gray-600">
                  {/* Contoh isi form - disederhanakan */}
                  <p>Halaman formulir anamnesa untuk <strong>{selectedPatient.nama}</strong>.</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                  <span className="text-3xl mb-2">🛠️</span>
                  <p className="text-xs">Formulir sedang dalam pengembangan.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .animate-fadeIn { animation: fadeIn 0.2s ease-in-out; }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}