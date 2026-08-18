'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';

export default function LihatDataPasienPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalDaftar, setModalDaftar] = useState(false); // State untuk popup pendaftaran hari ini
  const [poliTujuan, setPoliTujuan] = useState('Poli Umum');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      api.get(`/penduduk/${id}`)
        .then((res) => {
          setData(res.data);
          setLoading(false);
        })
        .catch((err) => {
          console.error('Gagal memuat data pasien:', err);
          setLoading(false);
        });
    }
  }, [id]);

  // Fungsi untuk mendaftarkan kunjungan hari ini
  const handleDaftarPoli = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/kunjungan', {
        pasien_id: data.pasien?.id,
        poli_tujuan: poliTujuan,
        tanggal_kunjungan: new Date().toISOString().split('T')[0],
        status: 'MENUNGGU_POLI'
      });
      alert('Pasien berhasil didaftarkan untuk pemeriksaan hari ini!');
      setModalDaftar(false);
      router.push('/dashboard/pendaftaran/kunjungan');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mendaftarkan kunjungan.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Memuat data pasien...</div>;
  if (!data) return <div className="p-8 text-center text-red-500">Data pasien tidak ditemukan.</div>;

  return (
    <div className="p-4 bg-gray-50 min-h-screen text-[11px] font-sans">
      
      {/* HEADER & TOMBOL AKSI ATAS (Persis Gambar) */}
      <div className="bg-white p-3 rounded border border-gray-300 mb-4 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <h2 className="text-sm font-bold text-gray-700">Lihat Data Pasien</h2>
        <div className="flex flex-wrap gap-1.5">
          <button className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded shadow-xs">Koreksi Umur</button>
          <button onClick={() => router.push('/dashboard/pendaftaran/tambah')} className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded shadow-xs">Buat Baru</button>
          <button onClick={() => router.push('/dashboard/pendaftaran')} className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded shadow-xs">Lihat Semua</button>
          <button className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded shadow-xs">Lihat Riwayat</button>
          
          {/* TOMBOL PENDAFTARAN UNTUK PERIKSA HARI INI */}
          <button 
            onClick={() => setModalDaftar(true)} 
            className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded shadow-xs"
          >
            Pendaftaran
          </button>
          
          <button className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded shadow-xs">Pendaftaran Laboratorium</button>
          <button onClick={() => router.push(`/dashboard/pendaftaran/tambah?edit=${data.id}`)} className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded shadow-xs">Update Data</button>
        </div>
      </div>

      {/* KONTEN UTAMA: 2 KOLOM (Kiri: Biodata Lengkap, Kanan: Riwayat & Keluarga) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* KOLOM KIRI & TENGAH (2 Grid Data Pasien) */}
        <div className="lg:col-span-2 bg-white border border-gray-300 rounded overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">
            
            {/* Sisi Kiri Data */}
            <div className="divide-y divide-gray-200">
              <Row label="Puskesmas" value="SUKAMULYA" />
              <Row label="No. eRM" value={data.pasien?.no_rm} bold />
              <Row label="Penjamin" value={data.pasien?.nama_asuransi || 'Umum'} />
              <Row label="No. Penjamin" value={data.pasien?.nomor_asuransi || '-'} />
              <Row label="No. KK" value={data.no_kk} />
              <Row label="NIK" value={data.nik} bold />
              <Row label="IHS Number" value={data.pasien?.ihs_number || '-'} />
              <Row label="Nama" value={data.nama_lengkap} bold uppercase />
              <Row label="Jenis Kelamin" value={data.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} />
              <Row label="Tempat/Tgl Lahir" value={`${data.tempat_lahir || '-'}, ${data.tanggal_lahir || '-'}`} />
              <Row label="Berat Badan Lahir" value="-" />
              <Row label="Tinggi Badan Lahir" value="-" />
              <Row label="IMD" value="-" />
              <Row label="No. Dokumen RM" value={data.pasien?.no_dokumen_rm || '-'} />
              <Row label="No. RM Lama" value={data.pasien?.no_rm_lama || '-'} />
              <Row label="Golongan Darah" value={data.gol_darah || '-'} />
              <Row label="E-mail" value={data.email || '-'} />
              <Row label="No. HP" value={data.no_hp1 || '-'} />
              <Row label="Propinsi" value={data.nama_provinsi || 'JAWA BARAT'} />
              <Row label="Kota" value={data.nama_kabupaten || 'KABUPATEN GARUT'} />
            </div>

            {/* Sisi Kanan Data */}
            <div className="divide-y divide-gray-200">
              <Row label="Kecamatan" value={data.nama_kecamatan || '-'} />
              <Row label="Kelurahan" value={data.village?.name || data.nama_desa || '-'} />
              <Row label="Dusun" value={data.dusun || '-'} />
              <Row label="Alamat" value={`${data.alamat || '-'}, RT ${data.rt || '-'}/RW ${data.rw || '-'}`} />
              <Row label="RT/RW" value={`${data.rt || '000'}/${data.rw || '000'}`} />
              <Row label="Pekerjaan" value={data.pekerjaan || '-'} />
              <Row label="Pekerjaan Suami" value={data.pekerjaan_suami || '-'} />
              <Row label="Instansi" value={data.instansi || '-'} />
              <Row label="Agama" value={data.agama || 'ISLAM'} />
              <Row label="Pendidikan" value={data.pendidikan_terakhir || '-'} />
              <Row label="Status Perkawinan" value={data.status_kawin || '-'} />
              <Row label="Tanggal Menikah" value={data.tanggal_menikah || '-'} />
              <Row label="Status Keluarga" value={data.status_hubungan_keluarga || 'ANAK'} />
              <Row label="Warga Negara" value={data.warga_negara || 'INDONESIA'} />
              <Row label="Nama Ayah/KK" value={data.nama_ayah || '-'} />
              <Row label="Nama Ibu" value={data.nama_ibu || '-'} />
              <Row label="Diverifikasi pada / oleh" value={data.pasien?.is_diverifikasi ? '1 / sistem' : '-'} />
              <Row label="Dibuat pada / oleh" value={data.created_at ? `${data.created_at} / admin` : '-'} />
              <Row label="Diubah pada / oleh" value={data.updated_at ? `${data.updated_at} / admin` : '-'} />
              <Row label="Dihapus pada / oleh" value="-" />
            </div>

          </div>
        </div>

        {/* KOLOM KANAN (Riwayat Pendaftaran & Anggota Keluarga) */}
        <div className="space-y-4">
          
          {/* Tabel Pendaftaran Terakhir */}
          <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-xs">
            <div className="bg-gray-100 p-2 font-bold text-gray-700 border-b border-gray-300">
              10 Pendaftaran Terakhir
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b text-gray-600">
                <tr>
                  <th className="p-1.5 border-r">No.</th>
                  <th className="p-1.5 border-r">Tanggal Daftar</th>
                  <th className="p-1.5 border-r">Instalasi</th>
                  <th className="p-1.5 border-r">Poli / Ruangan</th>
                  <th className="p-1.5 border-r">Puskesmas</th>
                  <th className="p-1.5">Skrining</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="p-1.5 border-r text-center">1</td>
                  <td className="p-1.5 border-r">11-08-2026<br/>07:48:16</td>
                  <td className="p-1.5 border-r">Klaster 3 - Dewasa & Lansia</td>
                  <td className="p-1.5 border-r">Lansia</td>
                  <td className="p-1.5 border-r">SUKAMULYA</td>
                  <td className="p-1.5"></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Tabel Anggota Keluarga */}
            <div className="bg-white border border-gray-300 rounded overflow-hidden shadow-xs">
            <div className="bg-gray-100 p-2 font-bold text-gray-700 border-b border-gray-300">
                Data Anggota Keluarga
            </div>
            <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b text-gray-600">
                <tr>
                    <th className="p-1.5 border-r">Nama</th>
                    <th className="p-1.5">Status Keluarga</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                {data.anggota_keluarga && data.anggota_keluarga.length > 0 ? (
                    data.anggota_keluarga.map((keluarga: any) => (
                    <tr 
                        key={keluarga.id}
                        onDoubleClick={() => router.push(`/dashboard/pendaftaran/${keluarga.id}`)}
                        className="hover:bg-blue-50/50 transition cursor-pointer"
                        title="Klik dua kali untuk melihat detail anggota keluarga ini"
                    >
                        <td className="p-1.5 border-r font-semibold text-blue-600 underline uppercase">
                        {keluarga.nama_lengkap}
                        </td>
                        <td className="p-1.5 uppercase font-medium text-gray-700">
                        {keluarga.status_hubungan_keluarga || 'Anggota Keluarga'}
                        </td>
                    </tr>
                    ))
                ) : (
                    <tr>
                    <td colSpan={2} className="p-3 text-center text-gray-500">
                        Tidak ada data keluarga.
                    </td>
                    </tr>
                )}
                </tbody>
            </table>
            </div>

        </div>

      </div>

      {/* MODAL / POPUP DAFTAR PERIKSA HARI INI */}
      {modalDaftar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96 shadow-lg space-y-4 text-xs">
            <h3 className="text-sm font-bold text-gray-800 border-b pb-2">Daftar Pemeriksaan Hari Ini</h3>
            <div>
              <label className="block text-gray-600 font-medium mb-1">Nama Pasien</label>
              <input type="text" disabled value={data.nama_lengkap} className="w-full p-2 border bg-gray-100 rounded font-bold" />
            </div>
            <div>
              <label className="block text-gray-600 font-medium mb-1">Pilih Poli / Ruangan Tujuan *</label>
              <select 
                value={poliTujuan} 
                onChange={(e) => setPoliTujuan(e.target.value)}
                className="w-full p-2 border rounded outline-none"
              >
                <option value="Poli Umum">Poli Umum</option>
                <option value="Poli Gigi">Poli Gigi</option>
                <option value="KIA / Ibu & Anak">KIA / Ibu & Anak</option>
                <option value="Lansia">Lansia</option>
                <option value="UGD">UGD</option>
              </select>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button 
                type="button" 
                onClick={() => setModalDaftar(false)} 
                className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded font-semibold"
              >
                Batal
              </button>
              <button 
                type="button" 
                onClick={handleDaftarPoli}
                disabled={submitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold"
              >
                {submitting ? 'Memproses...' : 'Konfirmasi Daftar'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Komponen kecil pembantu baris tabel detail agar rapi
function Row({ label, value, bold = false, uppercase = false }: { label: string; value: any; bold?: boolean; uppercase?: boolean }) {
  return (
    <div className="grid grid-cols-2 p-2 border-b border-gray-100 items-center">
      <span className="text-gray-500 font-medium">{label}</span>
      <span className={`text-gray-800 ${bold ? 'font-bold' : ''} ${uppercase ? 'uppercase' : ''}`}>{value || '-'}</span>
    </div>
  );
}