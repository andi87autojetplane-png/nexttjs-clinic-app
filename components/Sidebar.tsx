'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Topbar from './Topbar';

interface UserData {
  name: string;
  roles: string[];
}

export default function Sidebar({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  
  // State untuk Toggle Sub-menu Pendaftaran
  const [isPendaftaranOpen, setIsPendaftaranOpen] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUserRoles(JSON.parse(userStr).roles.map((r: string) => r.toLowerCase()));
    }
  }, []);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const hasRole = (allowedRoles: string[]) => {
    if (userRoles.includes('admin')) return true;
    return allowedRoles.some(role => userRoles.includes(role));
  };

  const menuItems = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊', roles: ['all'] },
    // Menu Pendaftaran dengan tambahan sub-menu "Tambah Data Keluarga"
    { 
      name: 'Pendaftaran', 
      icon: '📝', 
      roles: ['all'],
      type: 'dropdown',
      children: [
        { name: 'Data Master Pasien', href: '/dashboard/pendaftaran' },
        { name: 'Tambah Data Keluarga', href: '/dashboard/pendaftaran/tambah-keluarga' }, // <-- MENU BARU
        { name: 'Antrean Kunjungan', href: '/dashboard/pendaftaran/kunjungan' },
      ]
    },
    { name: 'Pemeriksaan (Poli)', href: '/dashboard/pemeriksaan', icon: '🩺', roles: ['dokter', 'perawat'] },
    { name: 'Apotek & Obat', href: '/dashboard/obat', icon: '💊', roles: ['apoteker', 'asisten apoteker'] },
    { name: 'Kasir & Pembayaran', href: '/dashboard/kasir', icon: '💳', roles: ['dokter', 'keuangan', 'kasir'] },
    { name: 'Laporan Keuangan', href: '/dashboard/keuangan', icon: '📈', roles: ['dokter', 'keuangan', 'kasir'] },
    { name: 'Master Wilayah', href: '/dashboard/pengaturan/wilayah', icon: '🗺️', roles: ['admin'] },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {isOpen && <div onClick={toggleSidebar} className="fixed inset-0 bg-black/50 z-40 md:hidden" />}

      <aside className={`fixed md:static top-0 left-0 bottom-0 z-50 w-64 bg-slate-900 text-white flex flex-col justify-between transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div>
          <div className="flex items-center space-x-3 p-6 border-b border-slate-800">
            <span className="text-3xl">🏥</span>
            <div>
              <h1 className="font-bold text-lg leading-tight">Klinik Alinea</h1>
              <span className="text-xs text-slate-400">Sistem Informasi</span>
            </div>
          </div>

          <nav className="p-4 space-y-1.5 overflow-y-auto max-h-[calc(100vh-100px)]">
            <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 mt-2">Modul Utama</p>
            
            {menuItems.map((item) => {
              if (item.roles[0] !== 'all' && !hasRole(item.roles)) return null;

              // Render jika bertipe Dropdown (Sub-menu)
              if (item.type === 'dropdown') {
                return (
                  <div key={item.name} className="space-y-1">
                    <button
                      onClick={() => setIsPendaftaranOpen(!isPendaftaranOpen)}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg text-sm font-medium transition-colors cursor-pointer"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">{item.icon}</span>
                        <span>{item.name}</span>
                      </div>
                      <span className="text-xs">{isPendaftaranOpen ? '▼' : '▶'}</span>
                    </button>

                    {isPendaftaranOpen && (
                      <div className="pl-10 space-y-1">
                        {item.children?.map(child => {
                          const isChildActive = pathname === child.href;
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={() => setIsOpen(false)}
                              className={`block px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
                                isChildActive ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                              }`}
                            >
                              {child.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              // Render Menu Biasa
              const isActive = pathname === item.href || (pathname.startsWith(item.href + '/') && item.href !== '/dashboard');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-hidden">
        <Topbar onToggleSidebar={toggleSidebar} />
        <main className="flex-1 p-4 md:p-6 overflow-y-auto bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  );
}