import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { runSupabaseQuery } from './lib/supabaseClient';
import { FALLBACK_KOSTS } from './data/fallbackKosts';

import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import AdvantagesSection from './components/AdvantagesSection';
import CatalogSection from './components/CatalogSection';
import KostDetailModal from './components/KostDetailModal';
import BookingModal from './components/BookingModal';
import AuthModal from './components/AuthModal';
import AdminDashboard from './components/AdminDashboard';
import AddKostModal from './components/AddKostModal';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

const ADMIN_SESSION_KEY = 'kostify_admin_session';

const parseFacilities = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export default function App() {
  const [isPreloading, setIsPreloading] = useState(true);
  const [activeView, setActiveView] = useState('home'); // 'home' | 'admin'
  const [activeSection, setActiveSection] = useState('eksplorasi');

  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem(ADMIN_SESSION_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      return parsed && parsed.role === 'admin' ? parsed : null;
    } catch {
      return null;
    }
  });

  const [filters, setFilters] = useState({
    search: '',
    type: 'All',
    maxPrice: 5500000,
  });

  const [allKosts, setAllKosts] = useState([]);
  const [filteredKosts, setFilteredKosts] = useState([]);
  const [isLoadingKosts, setIsLoadingKosts] = useState(true);

  const [selectedKostDetail, setSelectedKostDetail] = useState(null);
  const [bookingKost, setBookingKost] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAddKostOpen, setIsAddKostOpen] = useState(false);
  const [adminRefreshTick, setAdminRefreshTick] = useState(0);

  const lenisRef = useRef(null);

  // 1. Inisialisasi Lenis Smooth Scroll & sinkronisasi GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    // Tahan scroll selama preloader aktif
    lenis.stop();

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setIsPreloading(false);
    if (lenisRef.current) {
      lenisRef.current.start();
    }
    setTimeout(() => {
      ScrollTrigger.refresh();
    }, 100);
  }, []);

  // 2. Akses Login Tersembunyi Khusus Pemilik Kost / Admin (/?admin=true atau Ctrl + Shift + L)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      if (adminUser) {
        setActiveView('admin');
      } else {
        setIsAuthModalOpen(true);
      }
    }

    const handleKeyDown = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        String(e.key || '').toLowerCase() === 'l'
      ) {
        e.preventDefault();
        if (adminUser) {
          setActiveView('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          setIsAuthModalOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [adminUser]);

  // 3. Ambil Data Katalog Properti dari Supabase
  const fetchKostsFromSupabase = useCallback(async () => {
    setIsLoadingKosts(true);
    try {
      const { data, error } = await runSupabaseQuery((db) =>
        db
          .from('kosts')
          .select('*, users(name, phone)')
          .order('id', { ascending: false })
      );

      if (error) throw error;

      if (Array.isArray(data) && data.length > 0) {
        const normalized = data.map((k) => ({
          ...k,
          facilities: parseFacilities(k.facilities),
          owner_name: k.users?.name || 'Admin Kostify',
          owner_phone: k.users?.phone || '-',
        }));
        setAllKosts(normalized);
      } else {
        setAllKosts(FALLBACK_KOSTS);
      }
    } catch (err) {
      console.warn(
        'Menggunakan katalog fallback sementara karena Supabase belum mengembalikan data:',
        err?.message
      );
      setAllKosts(FALLBACK_KOSTS);
    } finally {
      setIsLoadingKosts(false);
    }
  }, []);

  useEffect(() => {
    fetchKostsFromSupabase();
  }, [fetchKostsFromSupabase]);

  // 4. Filter lokal reaktif agar instan (Lokasi/Nama, Tipe Penghuni, Harga Maksimal)
  const applyFilterLogic = useCallback((sourceList, activeFilters) => {
    const keyword = activeFilters.search.trim().toLowerCase();
    const selectedType = activeFilters.type;
    const maxPrice = Number(activeFilters.maxPrice) || 6000000;

    const result = sourceList.filter((item) => {
      const matchSearch =
        !keyword ||
        String(item.name || '')
          .toLowerCase()
          .includes(keyword) ||
        String(item.city || '')
          .toLowerCase()
          .includes(keyword) ||
        String(item.address || '')
          .toLowerCase()
          .includes(keyword);

      const matchType =
        selectedType === 'All' || item.type === selectedType;

      const matchPrice = Number(item.price_monthly) <= maxPrice;

      return matchSearch && matchType && matchPrice;
    });

    setFilteredKosts(result);
  }, []);

  useEffect(() => {
    applyFilterLogic(allKosts, filters);
  }, [allKosts, filters, applyFilterLogic]);

  // 5. Pelacak section aktif saat pengguna men-scroll halaman utama
  useEffect(() => {
    if (activeView !== 'home') return;

    const handleScrollSpy = () => {
      const aboutEl = document.getElementById('about');
      const keunggulanEl = document.getElementById('keunggulan');
      const catalogEl = document.getElementById('catalogSection');
      const y = window.scrollY + 220;

      if (catalogEl && y >= catalogEl.offsetTop) {
        setActiveSection('eksplorasi');
      } else if (keunggulanEl && y >= keunggulanEl.offsetTop) {
        setActiveSection('keunggulan');
      } else if (aboutEl && y >= aboutEl.offsetTop) {
        setActiveSection('about');
      } else {
        setActiveSection('eksplorasi');
      }
    };

    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [activeView]);

  // 6. Navigasi halus dengan Lenis
  const scrollToSelector = useCallback((selector) => {
    if (selector === '#top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const el = document.querySelector(selector);
    if (!el) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -85, duration: 1.15 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleNavigateSection = useCallback(
    (selector, sectionId) => {
      setActiveSection(sectionId);
      if (activeView !== 'home') {
        setActiveView('home');
        setTimeout(() => {
          ScrollTrigger.refresh();
          scrollToSelector(selector);
        }, 80);
      } else {
        scrollToSelector(selector);
      }
    },
    [activeView, scrollToSelector]
  );

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyHeroFilter = () => {
    applyFilterLogic(allKosts, filters);
    handleNavigateSection('#catalogSection', 'eksplorasi');
  };

  const handleResetFilters = () => {
    setFilters({ search: '', type: 'All', maxPrice: 6000000 });
  };

  const handleAdminLoginSuccess = (sessionUser) => {
    setAdminUser(sessionUser);
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sessionUser));
    setIsAuthModalOpen(false);
    setActiveView('admin');

    // Bersihkan query ?admin=true dari URL tanpa reload halaman
    if (window.location.search.includes('admin=true')) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLogout = () => {
    if (!window.confirm('Keluar dari sesi Dashboard Admin?')) return;
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setAdminUser(null);
    setActiveView('home');
    setTimeout(() => ScrollTrigger.refresh(), 100);
  };

  return (
    <div className="w-full max-w-none min-h-screen flex flex-col bg-[#f7f9f8] text-slate-800 overflow-x-hidden pb-24 md:pb-0">
      {/* MULTI-LANGUAGE CURTAIN PRELOADER */}
      {isPreloading && <Preloader onComplete={handlePreloaderComplete} />}

      {/* FLOATING PILL NAVBAR (DESKTOP) & BOTTOM TAB BAR (MOBILE) */}
      <Navbar
        activeView={activeView}
        activeSection={activeSection}
        adminUser={adminUser}
        onNavigateSection={handleNavigateSection}
        onOpenAdminDashboard={() => {
          setActiveView('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleAdminLogout}
      />

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full max-w-none">
        {activeView === 'admin' && adminUser ? (
          <AdminDashboard
            adminUser={adminUser}
            onOpenAddKost={() => setIsAddKostOpen(true)}
            onBackToHome={() => {
              setActiveView('home');
              setTimeout(() => ScrollTrigger.refresh(), 100);
            }}
            onLogout={handleAdminLogout}
            refreshTrigger={adminRefreshTick}
            onDataChanged={fetchKostsFromSupabase}
          />
        ) : (
          <>
            <HeroSection
              filters={filters}
              onFilterChange={handleFilterChange}
              onApplyFilter={handleApplyHeroFilter}
            />

            <AboutSection />

            <AdvantagesSection
              onExploreClick={() =>
                handleNavigateSection('#catalogSection', 'eksplorasi')
              }
            />

            <CatalogSection
              kosts={filteredKosts}
              isLoading={isLoadingKosts}
              activeType={filters.type}
              onQuickFilter={(typeVal) => handleFilterChange('type', typeVal)}
              onResetFilters={handleResetFilters}
              onSelectKost={(kost) => setSelectedKostDetail(kost)}
              onQuickBookKost={(kost) => setBookingKost(kost)}
            />
          </>
        )}
      </main>

      {/* FOOTER */}
      <Footer onNavigateSection={handleNavigateSection} />

      {/* MODALS */}
      <KostDetailModal
        kost={selectedKostDetail}
        onClose={() => setSelectedKostDetail(null)}
        onBookNow={(kost) => {
          setSelectedKostDetail(null);
          setBookingKost(kost);
        }}
      />

      <BookingModal
        kost={bookingKost}
        onClose={() => setBookingKost(null)}
        onBookingSuccess={() => {
          fetchKostsFromSupabase();
          setAdminRefreshTick((t) => t + 1);
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      <AddKostModal
        isOpen={isAddKostOpen}
        adminUser={adminUser}
        onClose={() => setIsAddKostOpen(false)}
        onKostAdded={() => {
          fetchKostsFromSupabase();
          setAdminRefreshTick((t) => t + 1);
        }}
      />
    </div>
  );
}
