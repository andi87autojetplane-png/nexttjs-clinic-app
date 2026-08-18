'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

interface PasienItem {
  id: number;
  nama_lengkap: string;
  nik: string;
  jenis_kelamin: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  nama_desa: string;
  village?: { name: string };
  alamat: string;
  rt: string;
  rw: string;
  pasien?: {
    no_rm: string;
    no_rm_lama: string;
    no_dokumen_rm: string;
    nomor_asuransi: string;
    status_pasien: string;
    status_hidup: string;
    is_diverifikasi: number;
  };
}

export default function DaftarPasienPage() {
  const router = useRouter();
  const [pasienList, setPasienList] = useState<PasienItem[]>([]);
  const [loading, setLoading] = useState(false);

  // --- States Filter Pencarian ---
  const [nama, setNama] = useState('');
  const [searchType, setSearchType] = useState('nik');
  const [searchValue, setSearchValue] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [statusHidup, setStatusHidup] = useState('Aktif');
  const [statusPasien, setStatusPasien] = useState('Semua Status');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // --- States Pagination ---
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [totalData, setTotalData] = useState(0);
  const [lastPage, setLastPage] = useState(1);

  // --- States Import & Modal ---
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importType, setImportType] = useState<'puskesmas' | 'penduduk'>('puskesmas');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatusText, setImportStatusText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Fetch Data Pasien ---
  const fetchPasien = async (page = currentPage, limit = perPage) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: limit.toString(),
        nama,
        search_type: searchType,
        search_value: searchValue,
        tanggal_lahir: tanggalLahir,
        status_hidup: statusHidup === 'Aktif' ? 'HIDUP' : statusHidup,
        status_pasien: statusPasien,
      });

      const response = await api.get(`/penduduk?${params.toString()}`);
      
      const resData = response.data;
      if (resData.data) {
        setPasienList(resData.data);
        setTotalData(resData.total || resData.data.length);
        setLastPage(resData.last_page || 1);
      } else {
        setPasienList(resData);
        setTotalData(resData.length);
        setLastPage(1);
      }
    } catch (error) {
      console.error('Gagal memuat data pasien:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasien(currentPage, perPage);
  }, [currentPage, perPage]);

  const handleSearchSubmit = () => {
    setCurrentPage(1);
    fetchPasien(1, perPage);
  };

  const handleReset = () => {
    setNama('');
    setSearchType('nik');
    setSearchValue('');
    setTanggalLahir('');
    setStatusHidup('Aktif');
    setStatusPasien('Semua Status');
    setCurrentPage(1);
    fetchPasien(1, perPage);
  };

  const handlePerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newPerPage = Number(e.target.value);
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  // --- Checkbox Selection ---
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(pasienList.map((item) => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${date.getDate()}-${months[date.getMonth()]}-${date.getFullYear()}`;
  };

  // --- Handlers Import File ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return alert('Silakan pilih file Excel terlebih dahulu.');

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('import_type', importType);

    setIsImporting(true);
    setUploadProgress(0);
    setImportStatusText('Mengunggah file ke server...');

    try {
      await api.post('/pasien/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
            if (percentCompleted === 100) {
              setImportStatusText('File berhasil diunggah. Memproses & menyimpan data ke database...');
            }
          }
        },
      });

      setImportStatusText('Import selesai!');
      alert('Data pasien berhasil di-import!');
      
      // Reset Modal & Refresh
      setIsImportModalOpen(false);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      fetchPasien(1, perPage);
    } catch (error: any) {
      console.error('Gagal melakukan import:', error);
      if (error.response?.status === 413) {
        alert('Ukuran file terlalu besar! Silakan tingkatkan batas upload server (php.ini/Nginx).');
      } else {
        alert(error.response?.data?.message || 'Terjadi kesalahan saat memproses import.');
      }
    } finally {
      setIsImporting(false);
      setUploadProgress(0);
      setImportStatusText('');
    }
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen text-xs font-sans">
      
      {/* ================= PANEL FILTER PENCARIAN & TOMBOL IMPORT ================= */}
      <div className="bg-white p-3 rounded border border-gray-300 mb-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 border-b border-gray-100 pb-2">
          <div className="font-bold text-gray-700 text-sm">Data Pasien</div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded transition flex items-center gap-1 shadow-xs"
            >
              📥 Import Excel
            </button>
            <Link
              href="/dashboard/pendaftaran/tambah"
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded transition shadow-xs"
            >
              + Pasien Baru
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <input
            type="text"
            placeholder="Cari Nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="px-2.5 py-1.5 border border-gray-300 rounded text-xs outline-none w-44"
          />

          <div className="flex items-center">
            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
              className="px-2 py-1.5 border border-r-0 border-gray-300 rounded-l text-xs bg-gray-50 outline-none"
            >
              <option value="nik">NIK / No Asuransi</option>
              <option value="asuransi">No. Penjamin/BPJS</option>
            </select>
            <input
              type="text"
              placeholder="Cari NIK / No Asuransi"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="px-2.5 py-1.5 border border-gray-300 rounded-r text-xs outline-none w-44"
            />
          </div>

          <input
            type="date"
            value={tanggalLahir}
            onChange={(e) => setTanggalLahir(e.target.value)}
            className="px-2 py-1.5 border border-gray-300 rounded text-xs outline-none"
          />

          <select
            value={statusHidup}
            onChange={(e) => setStatusHidup(e.target.value)}
            className="px-2 py-1.5 border border-gray-300 rounded text-xs bg-white outline-none"
          >
            <option value="Aktif">Aktif (Hidup)</option>
            <option value="MENINGGAL">Meninggal</option>
            <option value="Semua">Semua Status Hidup</option>
          </select>

          <select
            value={statusPasien}
            onChange={(e) => setStatusPasien(e.target.value)}
            className="px-2 py-1.5 border border-gray-300 rounded text-xs bg-white outline-none"
          >
            <option value="Semua Status">Semua Status Pasien</option>
            <option value="AKTIF">AKTIF</option>
            <option value="NONAKTIF">NONAKTIF</option>
            <option value="POTENSIAL">POTENSIAL</option>
          </select>

          <button
            onClick={handleSearchSubmit}
            className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded transition"
          >
            Cari
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* ================= TABEL DAFTAR PASIEN ================= */}
      <div className="bg-white rounded border border-gray-300 overflow-x-auto shadow-xs">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead className="bg-gray-100 border-b border-gray-300 font-bold text-gray-700 text-center">
            <tr>
              <th className="p-2 border-r w-10">No.</th>
              <th className="p-2 border-r">No. eRM</th>
              <th className="p-2 border-r">No. RM Lama</th>
              <th className="p-2 border-r">No. Dok. RM</th>
              <th className="p-2 border-r">Nama</th>
              <th className="p-2 border-r">NIK</th>
              <th className="p-2 border-r">No. Penjamin</th>
              <th className="p-2 border-r">Jenis Kelamin</th>
              <th className="p-2 border-r">Tempat & Tgl.Lahir</th>
              <th className="p-2 border-r">Kelurahan</th>
              <th className="p-2 border-r">Alamat</th>
              <th className="p-2 border-r w-16">Cetak</th>
              <th className="p-2 w-8">
                <input
                  type="checkbox"
                  onChange={handleSelectAll}
                  checked={selectedIds.length === pasienList.length && pasienList.length > 0}
                />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={13} className="p-6 text-center text-gray-500">
                  Memuat data pasien...
                </td>
              </tr>
            ) : pasienList.length > 0 ? (
              pasienList.map((item, index) => {
                // Tentukan status verifikasi (0 atau false = unverified, 1 atau true = verified)
                const isUnverified = item.pasien?.is_diverifikasi === 0 || item.pasien?.is_diverifikasi === false;
                
                // Tentukan warna latar belakang baris berdasarkan status verifikasi
                const rowColorClass = isUnverified
                  ? 'bg-pink-100 hover:bg-pink-200/80' // Warna Merah Muda untuk Unverified
                  : 'bg-emerald-50/60 hover:bg-emerald-100/70'; // Warna Hijau Muda untuk Verified

                return (
                  <tr
                    key={item.id}
                    onDoubleClick={() => router.push(`/dashboard/pendaftaran/${item.id}`)}
                    className={`transition cursor-pointer ${rowColorClass}`}
                    title="Klik dua kali untuk melihat detail / update data"
                  >
                    <td className="p-2 text-center border-r font-medium">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="p-2 border-r text-center font-mono font-semibold text-blue-700">
                      {item.pasien?.no_rm || '-'}
                    </td>
                    <td className="p-2 border-r text-center">{item.pasien?.no_rm_lama || ''}</td>
                    <td className="p-2 border-r text-center">{item.pasien?.no_dokumen_rm || ''}</td>
                    <td className="p-2 border-r font-semibold uppercase">{item.nama_lengkap}</td>
                    
                    {/* KOLOM NIK DENGAN PENANDA STATUS */}
                    <td className="p-2 border-r font-mono text-center">
                      <div>{item.nik}</div>
                      {isUnverified ? (
                        <span className="mt-0.5 inline-block px-1.5 py-0.2 bg-pink-500 text-white text-[9px] rounded font-sans font-bold shadow-2xs">
                          Unverified
                        </span>
                      ) : (
                        <span className="mt-0.5 inline-block px-1.5 py-0.2 bg-emerald-600 text-white text-[9px] rounded font-sans font-bold shadow-2xs">
                          Verified
                        </span>
                      )}
                    </td>

                    <td className="p-2 border-r text-center">{item.pasien?.nomor_asuransi || ''}</td>
                    <td className="p-2 border-r text-center">
                      {item.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                    </td>
                    <td className="p-2 border-r text-center uppercase">
                      {item.tempat_lahir}, {formatDate(item.tanggal_lahir)}
                    </td>
                    <td className="p-2 border-r font-semibold uppercase">{item.village?.name || item.nama_desa || '-'}</td>
                    <td className="p-2 border-r uppercase">
                      {item.alamat} RT {item.rt} RW {item.rw}
                    </td>
                    <td className="p-2 border-r text-center">
                      <div className="inline-flex rounded shadow-2xs">
                        <button className="px-2 py-0.5 bg-blue-500 text-white font-medium rounded-l hover:bg-blue-600">
                          Label
                        </button>
                        <button className="px-1 py-0.5 bg-amber-500 text-white rounded-r hover:bg-amber-600">
                          ▼
                        </button>
                      </div>
                    </td>
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={() => handleSelectOne(item.id)}
                      />
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={13} className="p-6 text-center text-gray-500">
                  Data pasien tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* ================= BARIS PAGINASI INTERAKTIF ================= */}
        <div className="p-3 bg-gray-50 border-t border-gray-300 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-gray-600">
            <span>Tampilkan</span>
            <select
              value={perPage}
              onChange={handlePerPageChange}
              className="px-2 py-1 border border-gray-300 rounded bg-white font-semibold text-gray-700 outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={500}>500</option>
            </select>
            <span>data dari total <strong>{totalData}</strong> data</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-40"
            >
              &laquo; Prev
            </button>
            
            <span className="px-3 py-1 font-semibold text-gray-700">
              Halaman {currentPage} dari {lastPage}
            </span>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, lastPage))}
              disabled={currentPage >= lastPage}
              className="px-2.5 py-1 bg-white border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-40"
            >
              Next &raquo;
            </button>
          </div>
        </div>
      </div>

      {/* FOOTER TOMBOL HAPUS */}
      <div className="flex justify-end mt-3">
        <button
          disabled={selectedIds.length === 0}
          className="px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white font-semibold rounded disabled:opacity-40 transition"
        >
          Hapus ({selectedIds.length})
        </button>
      </div>

      {/* ================= MODAL IMPORT FILE EXCEL & PROGRESS BAR ================= */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-5 border border-gray-200">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="text-sm font-bold text-gray-800">Import Data Pasien (Excel/CSV)</h3>
              {!isImporting && (
                <button
                  onClick={() => setIsImportModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                >
                  &times;
                </button>
              )}
            </div>

            <form onSubmit={handleImportSubmit} className="space-y-3">
              
              {/* 1. Pilih Jenis Import File */}
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">
                  Jenis File Import
                </label>
                <select
                  value={importType}
                  onChange={(e) => setImportType(e.target.value as 'puskesmas' | 'penduduk')}
                  disabled={isImporting}
                  className="w-full p-2 border border-gray-300 rounded bg-white text-xs outline-none"
                >
                  <option value="puskesmas">
                    Laporan Kunjungan Puskesmas (Header Baris 11 - Auto NIK Dummy)
                  </option>
                  <option value="penduduk">
                    Master Data Penduduk (Header Baris 1 - Format Standar)
                  </option>
                </select>
              </div>

              {/* 2. Upload Input File */}
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">
                  Pilih File Excel (.xlsx / .csv)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileChange}
                  disabled={isImporting}
                  className="w-full p-2 border border-gray-300 rounded bg-gray-50 text-xs"
                />
              </div>

              {/* PROGRESS BAR */}
              {isImporting && (
                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded">
                  <div className="flex justify-between text-[11px] mb-1 font-semibold text-blue-800">
                    <span>{importStatusText}</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden border border-gray-300">
                    <div
                      className="bg-emerald-500 h-full transition-all duration-200 ease-out"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* TOMBOL MODAL */}
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  disabled={isImporting}
                  className="px-3.5 py-1.5 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded font-semibold transition disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isImporting || !selectedFile}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold transition disabled:opacity-50 flex items-center gap-1 shadow-xs"
                >
                  {isImporting ? 'Memproses...' : 'Mulai Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}