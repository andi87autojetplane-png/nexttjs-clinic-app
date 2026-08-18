'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Topbar from './Topbar'; 

export default function Sidebar({ children }: { children: React.ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const pathname = usePathname();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  
  // State baru untuk menghandle multi-dropdown (Akordion style)
  const [openDropdown, setOpenDropdown] = useState<string | null>('Pendaftaran');

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUserRoles(JSON.parse(userStr).roles.map((r: string) => r.toLowerCase()));
    }
  }, []);

  const toggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsMobileOpen(!isMobileOpen); 
    } else {
      setIsCollapsed(!isCollapsed); 
    }
  };

  const hasRole = (allowedRoles: string[]) => {
    if (userRoles.includes('admin')) return true;
    return allowedRoles.some(role => userRoles.includes(role));
  };

  // =========================================================================
  // KONFIGURASI MENU NAVIGASI
  // =========================================================================
  const menuItems = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊', roles: ['all'] },
    { 
      name: 'Pendaftaran', 
      icon: '📝', 
      roles: ['all'],
      type: 'dropdown',
      children: [
        { name: 'Data Master Pasien', href: '/dashboard/pendaftaran' },
        { name: 'Tambah Data Keluarga', href: '/dashboard/pendaftaran/tambah-keluarga' },
        { name: 'Antrean Kunjungan', href: '/dashboard/pendaftaran/kunjungan' },
      ]
    },
    { name: 'Pemeriksaan (Poli)', href: '/dashboard/pemeriksaan', icon: '🩺', roles: ['dokter', 'perawat', 'bidan', 'admin'] },
    
    // =======================================================================
    // MENU BARU: PERSALINAN (VK / BERSALIN)
    // =======================================================================
    { 
      name: 'Persalinan (VK)', 
      icon: '🤰', 
      roles: ['bidan', 'dokter', 'admin'],
      type: 'dropdown',
      children: [
        { name: 'Dashboard Persalinan', href: '/dashboard/persalinan' },
        { name: 'Pendaftaran & Antrean', href: '/dashboard/persalinan/pendaftaran' },
        { name: 'Pemeriksaan Inpartu', href: '/dashboard/persalinan/pemeriksaan' },
        { name: 'Laporan & Partograf', href: '/dashboard/persalinan/laporan' },
      ]
    },
    // =======================================================================

    { name: 'Apotek & Obat', href: '/dashboard/obat', icon: '💊', roles: ['apoteker', 'asisten apoteker'] },
    { name: 'Kasir & Pembayaran', href: '/dashboard/kasir', icon: '💳', roles: ['dokter', 'keuangan', 'kasir'] },
    { name: 'Laporan Keuangan', href: '/dashboard/keuangan', icon: '📈', roles: ['dokter', 'keuangan', 'kasir'] },
    { name: 'Master Wilayah', href: '/dashboard/pengaturan/wilayah', icon: '🗺️', roles: ['admin'] },
  ];

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Overlay Gelap untuk Mobile */}
      {isMobileOpen && (
        <div onClick={() => setIsMobileOpen(false)} className="fixed inset-0 bg-black/50 z-[40] md:hidden" />
      )}

      {/* ================= SIDEBAR ================= */}
      <aside 
        className={`fixed md:relative top-0 left-0 bottom-0 z-[50] bg-slate-900 text-white flex flex-col justify-between transition-all duration-300 ease-in-out shrink-0
          ${isMobileOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64'} 
          md:translate-x-0 ${isCollapsed ? 'md:w-20' : 'md:w-64'}
        `}
      >
        {/* Tombol Panah Mengambang (Floating Toggle) untuk Desktop */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex absolute -right-3.5 top-8 w-7 h-7 bg-slate-900 border-2 border-gray-50 rounded-full text-slate-300 hover:text-white items-center justify-center shadow-md hover:bg-slate-700 z-[60] cursor-pointer"
          title={isCollapsed ? "Perlebar Layar" : "Perkecil Menu"}
        >
          <svg 
            className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} 
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col">
          {/* Header Logo Klinik */}
          <div className="flex items-center px-5 py-6 border-b border-slate-800">
            <span className="text-3xl shrink-0 w-8 flex justify-center">🏥</span>
            <div className={`transition-all duration-300 overflow-hidden whitespace-nowrap ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[200px] opacity-100 ml-3'}`}>
              <h1 className="font-bold text-lg leading-tight">Klinik Alinea</h1>
              <span className="text-xs text-slate-400">Sistem Informasi</span>
            </div>
          </div>

          {/* Navigasi Menu */}
          <nav className="p-3 space-y-1.5 mt-2 mb-4">
            {!isCollapsed && (
              <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Modul Utama</p>
            )}
            
            {menuItems.map((item) => {
              // Validasi Role
              if (item.roles[0] !== 'all' && !hasRole(item.roles)) return null;

              // Render Tipe Dropdown
              if (item.type === 'dropdown') {
                const isOpen = openDropdown === item.name;
                
                return (
                  <div key={item.name} className="space-y-1">
                    <button
                      onClick={() => {
                        if (isCollapsed) {
                          setIsCollapsed(false);
                          setOpenDropdown(item.name);
                        } else {
                          // Toggle: tutup jika sudah terbuka, buka jika tertutup
                          setOpenDropdown(isOpen ? null : item.name);
                        }
                      }}
                      title={isCollapsed ? item.name : ''}
                      className="w-full flex items-center justify-between px-3 py-2.5 text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg text-sm font-medium transition-colors cursor-pointer"
                    >
                      <div className="flex items-center">
                        <span className="text-xl shrink-0 w-8 flex justify-center">{item.icon}</span>
                        <span className={`transition-all duration-300 overflow-hidden whitespace-nowrap ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[200px] opacity-100 ml-3'}`}>
                          {item.name}
                        </span>
                      </div>
                      {!isCollapsed && <span className="text-xs text-slate-500">{isOpen ? '▼' : '▶'}</span>}
                    </button>

                    {/* Sub-menu untuk Dropdown Aktif */}
                    {isOpen && !isCollapsed && (
                      <div className="pl-11 space-y-1 py-1 animate-fadeIn">
                        {item.children?.map(child => {
                          const isChildActive = pathname === child.href;
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={() => setIsMobileOpen(false)}
                              className={`block px-3 py-2 rounded-lg text-[11px] font-medium transition-colors ${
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

              // Render Menu Tipe Normal (Single Link)
              const isActive = pathname === item.href || (pathname.startsWith(item.href + '/') && item.href !== '/dashboard');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={isCollapsed ? item.name : ''}
                  onClick={() => setIsMobileOpen(false)}
                  className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="text-xl shrink-0 w-8 flex justify-center">{item.icon}</span>
                  <span className={`transition-all duration-300 overflow-hidden whitespace-nowrap ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[200px] opacity-100 ml-3'}`}>
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* ================= AREA KONTEN UTAMA ================= */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative bg-[#f4f6f9]">
        <Topbar onToggleSidebar={toggleSidebar} />
        
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
      
      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .animate-fadeIn { animation: fadeIn 0.2s ease-in-out; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}