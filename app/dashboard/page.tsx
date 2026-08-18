'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';

interface UserData {
  name: string;
  username: string;
  email: string;
  roles: string[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  
  // State untuk menyimpan data dari Backend Laravel
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    const token = Cookies.get('token');
    if (!token) {
      router.replace('/login');
      return;
    }
    
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));

    // Fetch API Dashboard Stats
    const fetchDashboardStats = async () => {
      try {
        const response = await api.get('/dashboard-stats');
        setDashboardData(response.data);
      } catch (error) {
        console.error("Gagal memuat data statistik", error);
      }
    };

    fetchDashboardStats();
  }, [router]);

  // Tampilkan loading jika data API belum siap
  if (!user || !dashboardData) {
    return <div className="p-8 text-center text-gray-500">Memuat Dashboard...</div>;
  }

  // Hak Akses (RBAC) Keuangan
  const userRoles = user.roles.map(r => r.toLowerCase());
  const isAdmin = userRoles.includes('admin');
  const hasFinanceAccess = isAdmin || userRoles.includes('dokter') || userRoles.includes('keuangan') || userRoles.includes('kasir');

  // Menghitung Total Keuangan Hari Ini dari Array terakhir
  const currentFinance = dashboardData.keuangan_mingguan[6]; 

  return (
    <div className="space-y-6">
      {/* HEADER WELCOME */}
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Selamat Datang, {user.name}</h2>
          <p className="text-gray-500 text-sm mt-1">Pantau aktivitas dan statistik klinik hari ini secara real-time.</p>
        </div>
        <div className="hidden sm:block text-right">
          <p className="text-xs text-gray-400 font-semibold uppercase">Role Anda</p>
          <p className="text-sm font-bold text-indigo-600 capitalize">{user.roles.join(', ')}</p>
        </div>
      </div>

      {/* SECTION 1: STATISTIK KLINIK HARI INI (Data dari Backend) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard title="Total Pasien/RM" value={dashboardData.stats.total_pasien.toLocaleString()} icon="👥" color="bg-blue-50 text-blue-600" />
        <StatCard title="Pasien Hari Ini" value={dashboardData.stats.pasien_hari_ini} icon="📅" color="bg-indigo-50 text-indigo-600" />
        <StatCard title="Menunggu Poli" value={dashboardData.stats.menunggu_poli} icon="⏳" color="bg-amber-50 text-amber-600" />
        <StatCard title="Sedang Diperiksa" value={dashboardData.stats.diperiksa} icon="🩺" color="bg-cyan-50 text-cyan-600" />
        <StatCard title="Menunggu Obat" value={dashboardData.stats.menunggu_obat} icon="💊" color="bg-purple-50 text-purple-600" />
        <StatCard title="Selesai (Kasir)" value={dashboardData.stats.selesai} icon="✅" color="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SECTION 2: GRAFIK KUNJUNGAN PASIEN */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-800">Trend Kunjungan Pasien (7 Hari)</h3>
          </div>
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboardData.kunjungan_mingguan}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <RechartsTooltip />
                <Line type="monotone" dataKey="pasien" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SECTION 3: RINGKASAN DATA APOTEK & POLI */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-4">
          <h3 className="font-bold text-gray-800 mb-2">Informasi Operasional</h3>
          {/* Box Operasional... (sama seperti kode sebelumnya) */}
        </div>
      </div>

      {/* SECTION 4: GRAFIK KEUANGAN */}
      {hasFinanceAccess && (
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-gray-800">Laporan Keuangan & Kasir</h3>
              <p className="text-xs text-gray-500">Pendapatan vs Pengeluaran (7 Hari Terakhir)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="space-y-3">
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                <p className="text-xs text-emerald-600 font-bold uppercase">Pendapatan Hari Ini</p>
                <p className="text-xl font-black text-emerald-700 mt-1">
                  Rp {currentFinance.pendapatan.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl">
                <p className="text-xs text-rose-600 font-bold uppercase">Pengeluaran Hari Ini</p>
                <p className="text-xl font-black text-rose-700 mt-1">
                  Rp {currentFinance.pengeluaran.toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-3 h-64 text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData.keuangan_mingguan} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `Rp ${value / 1000}k`} />
                  <RechartsTooltip formatter={(value: number) => `Rp ${value.toLocaleString('id-ID')}`} />
                  <Bar dataKey="pendapatan" fill="#10b981" radius={[4, 4, 0, 0]} name="Pendapatan" />
                  <Bar dataKey="pengeluaran" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Pengeluaran" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string | number; icon: string; color: string }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
      <div className={`w-12 h-12 flex flex-shrink-0 items-center justify-center rounded-full text-2xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</p>
        <p className="text-lg sm:text-xl font-black text-gray-800">{value}</p>
      </div>
    </div>
  );
}