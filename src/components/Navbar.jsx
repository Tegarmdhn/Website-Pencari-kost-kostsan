import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Leaf,
  Search,
  Info,
  Sparkles,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';

export default function Navbar({
  activeView,
  activeSection,
  adminUser,
  onNavigateSection,
  onOpenAdminDashboard,
  onLogout,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const pillRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 50;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Animasi GSAP Scroll Shrink proporsional (besar & tegas di atas, ringkas elegan saat scroll)
  useEffect(() => {
    if (!pillRef.current) return;

    gsap.to(pillRef.current, {
      paddingTop: isScrolled ? '0.65rem' : '0.95rem',
      paddingBottom: isScrolled ? '0.65rem' : '0.95rem',
      paddingLeft: isScrolled ? '1.65rem' : '2.25rem',
      paddingRight: isScrolled ? '1.65rem' : '2.25rem',
      scale: isScrolled ? 0.97 : 1,
      y: isScrolled ? -4 : 0,
      backgroundColor: isScrolled
        ? 'rgba(255, 255, 255, 0.9)'
        : 'rgba(255, 255, 255, 0.78)',
      boxShadow: isScrolled
        ? '0 22px 46px -10px rgba(9, 55, 40, 0.25), 0 6px 16px -4px rgba(9, 55, 40, 0.1)'
        : '0 14px 32px -6px rgba(9, 55, 40, 0.15), 0 4px 12px -4px rgba(9, 55, 40, 0.06)',
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [isScrolled]);

  const navItems = [
    { id: 'eksplorasi', label: 'Eksplorasi Kost', target: '#catalogSection' },
    { id: 'about', label: 'Tentang Kami', target: '#about' },
    { id: 'keunggulan', label: 'Keunggulan', target: '#keunggulan' },
  ];

  const isNavActive = (itemId) => {
    if (activeView !== 'home') return false;
    return activeSection === itemId;
  };

  return (
    <>
      {/* ==================== 1. DESKTOP FLOATING PILL NAVBAR (md:flex) ==================== */}
      <header className="fixed top-6 left-1/2 -translate-x-1/2 z-50 hidden md:flex justify-center w-full max-w-[1440px] 2xl:max-w-[1680px] px-6 md:px-12 lg:px-16 pointer-events-none">
        <nav
          ref={pillRef}
          aria-label="Navigasi Utama"
          className={`pointer-events-auto flex items-center justify-between gap-8 lg:gap-10 rounded-full bg-white/78 backdrop-blur-xl border border-white/50 shadow-lg px-9 py-3.5 w-full ${
            adminUser ? 'max-w-5xl' : 'max-w-4xl'
          }`}
        >
          {/* Logo Brand */}
          <button
            type="button"
            onClick={() => onNavigateSection('#top', 'eksplorasi')}
            className="flex items-center gap-3 text-left group focus:outline-none shrink-0"
          >
            <span
              className={`flex items-center justify-center rounded-full bg-gradient-to-br from-[#105b42] to-emerald-600 text-white shadow-md transition-all duration-300 group-hover:scale-105 ${
                isScrolled ? 'h-10 w-10' : 'h-11 w-11'
              }`}
            >
              <Leaf className="w-5 h-5" />
            </span>
            <span
              className={`font-extrabold tracking-tight text-[#093728] transition-all duration-300 ${
                isScrolled ? 'text-lg' : 'text-xl'
              }`}
            >
              Kostify
            </span>
          </button>

          {/* Divider tipis */}
          <span className="h-6 w-px bg-emerald-950/12 shrink-0" />

          {/* Menu Utama (Tanpa Tombol Login Publik) */}
          <div
            className={`flex items-center justify-center flex-1 transition-all duration-300 ${
              isScrolled ? 'gap-1.5' : 'gap-2.5'
            }`}
          >
            {navItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigateSection(item.target, item.id)}
                  className={`rounded-full px-5 py-2 font-bold whitespace-nowrap transition-all duration-200 ${
                    isScrolled ? 'text-[15px]' : 'text-base'
                  } ${
                    active
                      ? 'bg-[#105b42] text-white shadow-md shadow-emerald-900/15'
                      : 'text-slate-700 hover:text-[#105b42] hover:bg-emerald-50/90'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Menu Khusus Admin (Hanya muncul saat Pemilik Kost / Admin login) */}
          {adminUser && (
            <>
              <span className="h-6 w-px bg-emerald-950/12 shrink-0" />
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onOpenAdminDashboard}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-bold whitespace-nowrap transition-all duration-200 ${
                    isScrolled ? 'text-[14.5px]' : 'text-[15px]'
                  } ${
                    activeView === 'admin'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-emerald-900/10 text-[#093728] hover:bg-[#105b42] hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard Admin</span>
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  title="Keluar dari sesi Admin"
                  className={`inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/90 px-4 py-2 font-bold text-rose-700 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all duration-200 ${
                    isScrolled ? 'text-xs' : 'text-sm'
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar</span>
                </button>
              </div>
            </>
          )}
        </nav>
      </header>

      {/* ==================== 2. MOBILE BOTTOM TAB BAR (md:hidden) ==================== */}
      <nav
        aria-label="Navigasi Mobile"
        className="fixed bottom-4 left-4 right-4 z-50 md:hidden rounded-2xl bg-white/85 backdrop-blur-xl border border-emerald-900/10 shadow-2xl px-2.5 py-2.5"
      >
        <div
          className={`grid items-center gap-1.5 ${
            adminUser ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigateSection('#catalogSection', 'eksplorasi')}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1 transition-all duration-200 ${
              isNavActive('eksplorasi')
                ? 'bg-[#105b42] text-white shadow-md'
                : 'text-slate-600 hover:bg-emerald-50/70 hover:text-[#105b42]'
            }`}
          >
            <Search className="w-4 h-4" />
            <span className="text-xs font-bold leading-none">Eksplorasi</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('#about', 'about')}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1 transition-all duration-200 ${
              isNavActive('about')
                ? 'bg-[#105b42] text-white shadow-md'
                : 'text-slate-600 hover:bg-emerald-50/70 hover:text-[#105b42]'
            }`}
          >
            <Info className="w-4 h-4" />
            <span className="text-xs font-bold leading-none">Tentang</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('#keunggulan', 'keunggulan')}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1 transition-all duration-200 ${
              isNavActive('keunggulan')
                ? 'bg-[#105b42] text-white shadow-md'
                : 'text-slate-600 hover:bg-emerald-50/70 hover:text-[#105b42]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-bold leading-none">Keunggulan</span>
          </button>

          {adminUser && (
            <button
              type="button"
              onClick={onOpenAdminDashboard}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1 transition-all duration-200 ${
                activeView === 'admin'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-emerald-900 bg-emerald-50/80 hover:bg-emerald-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="text-xs font-bold leading-none">Admin</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}
