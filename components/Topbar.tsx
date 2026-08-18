'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';

interface UserData {
  name: string;
  email: string;
  roles: string[];
}

export default function Topbar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);

  // State Posisinya Topbar: 'fixed' atau 'scroll'
  const [topbarPosition, setTopbarPosition] = useState<'fixed' | 'scroll'>('fixed');

  // State Dropdown
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Ref Click Outside
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Ambil data user
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    // 2. Ambil preferensi posisi Topbar dari localStorage
    const savedPosition = localStorage.getItem('topbar_position') as 'fixed' | 'scroll';
    if (savedPosition) {
      setTopbarPosition(savedPosition);
    }

    // 3. Listener click outside
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handler Ganti Mode Posisi Topbar
  const toggleTopbarPosition = (mode: 'fixed' | 'scroll') => {
    setTopbarPosition(mode);
    localStorage.setItem('topbar_position', mode);
  };

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch (e) {
      // Abaikan error jaringan
    } finally {
      Cookies.remove('token');
      localStorage.removeItem('user');
      router.replace('/login');
    }
  };

  return (
    <header
      className={`bg-white border-b border-gray-200 top-0 z-30 px-4 md:px-8 py-3 flex items-center justify-between shadow-xs transition-all duration-200 ${
        topbarPosition === 'fixed' ? 'sticky' : 'relative'
      }`}
    >
      {/* KIRI: Tombol Hamburger & Search Bar */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleSidebar}
          className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none"
          aria-label="Open Sidebar"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden sm:flex items-center bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200 text-sm w-64">
          <span className="text-gray-400 mr-2">🔍</span>
          <input
            type="text"
            placeholder="Cari pasien, RM, atau obat..."
            className="bg-transparent border-none outline-none text-gray-700 w-full text-xs"
          />
        </div>
      </div>

      {/* KANAN: Notifikasi, Pesan, & User Profile Dropdown */}
      <div className="flex items-center space-x-3 md:space-x-4">
        
        {/* NOTIFIKASI DARURAT */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              setIsProfileOpen(false);
            }}
            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full relative transition"
            title="Notifikasi Darurat"
          >
            <span className="text-xl">🔔</span>
            <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center">
                <h4 className="font-semibold text-gray-800 text-sm">Notifikasi Klinik</h4>
                <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                  2 Darurat
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-gray-50 text-xs">
                <div className="p-3 hover:bg-red-50/50 transition cursor-pointer">
                  <div className="flex items-center space-x-2 text-red-600 font-semibold mb-1">
                    <span>🚨 Pasien IGD Darurat</span>
                  </div>
                  <p className="text-gray-600">Pasien rujukan butuh penanganan Poli Umum segera.</p>
                  <span className="text-[10px] text-gray-400 mt-1 block">2 menit yang lalu</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* PESAN INTERNAL */}
        <button
          className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-full relative transition"
          title="Pesan Internal"
        >
          <span className="text-xl">💬</span>
          <span className="absolute top-1.5 right-1.5 bg-indigo-600 text-white text-[9px] font-bold px-1 rounded-full">
            3
          </span>
        </button>

        <div className="h-6 w-px bg-gray-200"></div>

        {/* USER PROFILE DROPDOWN */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotifOpen(false);
            }}
            className="flex items-center space-x-3 p-1.5 rounded-lg hover:bg-gray-100 transition focus:outline-none"
          >
            <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-semibold flex items-center justify-center text-sm overflow-hidden border-2 border-indigo-200">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>

            <div className="hidden lg:flex flex-col text-left">
              <span className="text-sm font-semibold text-gray-800 leading-tight">
                {user?.name || 'Pengguna'}
              </span>
              <span className="text-[11px] text-indigo-600 font-medium capitalize">
                {user?.roles?.[0] || 'Staff'}
              </span>
            </div>

            <svg
              className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                isProfileOpen ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* DROPDOWN MENU */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
              <div className="px-4 py-3 border-b border-gray-100 lg:hidden">
                <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>

              {/* FITUR PENGATURAN POSISI TOPBAR */}
              <div className="px-4 py-2 border-b border-gray-100 bg-gray-50/70">
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                  Posisi Header
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-gray-200/80 rounded-lg text-xs font-medium">
                  <button
                    onClick={() => toggleTopbarPosition('fixed')}
                    className={`py-1.5 rounded-md transition ${
                      topbarPosition === 'fixed'
                        ? 'bg-white text-indigo-600 shadow-xs font-bold'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    📌 Fixed
                  </button>
                  <button
                    onClick={() => toggleTopbarPosition('scroll')}
                    className={`py-1.5 rounded-md transition ${
                      topbarPosition === 'scroll'
                        ? 'bg-white text-indigo-600 shadow-xs font-bold'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    📜 Scroll
                  </button>
                </div>
              </div>

              {/* LIST MENU SETTING */}
              <div className="py-1 text-sm text-gray-700">
                <Link
                  href="/dashboard/profile"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center space-x-2 px-4 py-2 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  <span>👤</span>
                  <span>Profil Saya</span>
                </Link>

                <Link
                  href="/dashboard/pesan"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center justify-between px-4 py-2 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  <div className="flex items-center space-x-2">
                    <span>✉️</span>
                    <span>Pesan Dokter/Staff</span>
                  </div>
                  <span className="bg-indigo-100 text-indigo-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    3
                  </span>
                </Link>

                <Link
                  href="/dashboard/pengaturan"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center space-x-2 px-4 py-2 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  <span>⚙️</span>
                  <span>Pengaturan Sistem</span>
                </Link>
              </div>

              <div className="border-t border-gray-100 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition text-left"
                >
                  <span>🚪</span>
                  <span>Keluar Akun</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}