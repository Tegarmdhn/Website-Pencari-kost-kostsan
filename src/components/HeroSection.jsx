import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Maximize2,
  ShieldCheck,
  BedDouble,
  Car,
  Search,
  Users,
  Tag,
  SlidersHorizontal,
  Leaf,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const HERO_METRICS = [
  { value: '3665 sft', label: 'Luas Area Hijau', icon: Maximize2 },
  { value: '8+', label: 'Fitur Keamanan', icon: ShieldCheck },
  { value: '4+', label: 'Pilihan Tipe Kamar', icon: BedDouble },
  { value: '2+', label: 'Area Parkir Luas', icon: Car },
];

export default function HeroSection({
  filters,
  onFilterChange,
  onApplyFilter,
}) {
  const heroRef = useRef(null);
  const bgLayerRef = useRef(null);
  const decorLayerRef = useRef(null);
  const titleLayerRef = useRef(null);
  const metricsLayerRef = useRef(null);
  const searchLayerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Layer 1: Background image bergerak lebih lambat ke bawah (efek kedalaman)
      gsap.to(bgLayerRef.current, {
        yPercent: 22,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Layer 2: Elemen dekoratif cahaya & badge atas bergerak berlawanan
      gsap.to(decorLayerRef.current, {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Layer 3: Judul utama & subjudul
      gsap.to(titleLayerRef.current, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Layer 4: Kartu statistik glassmorphism bergerak lebih cepat ke atas
      gsap.to(metricsLayerRef.current, {
        yPercent: -24,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Layer 5: Floating search bar parallax halus
      gsap.to(searchLayerRef.current, {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onApplyFilter();
  };

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative min-h-[96vh] flex items-center justify-center overflow-hidden pt-24 md:pt-44 pb-24 md:pb-32 text-white"
    >
      {/* LAYER 1: PARALLAX BACKGROUND IMAGE */}
      <div
        ref={bgLayerRef}
        className="absolute -inset-y-14 inset-x-0 z-0 will-change-transform"
      >
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=85"
          alt="Hunian Asri Kostify"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#093728]/80 via-[#105b42]/75 to-[#07291e]/95" />
      </div>

      {/* LAYER 2: PARALLAX DECORATIVE AMBIENT ORBS */}
      <div
        ref={decorLayerRef}
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden will-change-transform"
      >
        <div className="absolute -top-20 -left-20 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-amber-300/10 blur-3xl" />
      </div>

      {/* KONTEN UTAMA HERO */}
      <div className="relative z-10 w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-6 md:px-12 lg:px-16 text-center">
        {/* Identitas Brand Ringkas khusus layar Mobile */}
        <div className="md:hidden mb-6 flex justify-center">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-5 py-2 shadow-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
              <Leaf className="w-4 h-4" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-white">
              Kostify
            </span>
          </div>
        </div>

        {/* LAYER 3: HEADLINE & TAGLINE */}
        <div ref={titleLayerRef} className="will-change-transform">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-5 py-2 text-xs md:text-sm font-bold uppercase tracking-[0.18em] text-emerald-100 mb-6">
            <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Bandung • Jakarta • Jogja Premium Living</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[5rem] font-extrabold tracking-tight leading-[1.08] mb-6">
            Kostify
          </h1>

          <p className="text-lg md:text-xl lg:text-2xl text-emerald-50/90 max-w-3xl mx-auto mb-12 leading-relaxed font-normal">
            Experience nature&apos;s luxury. Temukan kost eksklusif bernuansa asri
            dan modern dengan fasilitas lengkap serta proses sewa instan tanpa
            perlu membuat akun.
          </p>
        </div>

        {/* LAYER 4: QUICK STATS GLASSMORPHISM CARDS */}
        <div
          ref={metricsLayerRef}
          className="w-full max-w-6xl 2xl:max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-7 mb-12 will-change-transform"
        >
          {HERO_METRICS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.label}
                className="group rounded-3xl bg-white/14 backdrop-blur-xl border border-white/25 p-5 sm:p-6 md:p-7 text-center transition-all duration-300 hover:bg-white/22 hover:-translate-y-1 shadow-glass"
              >
                <h3 className="text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">
                  {item.value}
                </h3>
                <p className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm md:text-[15px] text-emerald-100/95 font-semibold">
                  <IconComponent className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{item.label}</span>
                </p>
              </div>
            );
          })}
        </div>

        {/* LAYER 5: FLOATING QUICK FILTER BAR */}
        <form
          ref={searchLayerRef}
          onSubmit={handleSubmit}
          className="w-full bg-white/95 backdrop-blur-2xl text-slate-800 p-6 sm:p-8 lg:px-10 rounded-3xl shadow-2xl border border-white/70 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 lg:gap-8 items-end text-left will-change-transform"
        >
          {/* Input Lokasi / Nama */}
          <div className="md:col-span-4 flex flex-col gap-2">
            <label
              htmlFor="heroSearchInput"
              className="inline-flex items-center gap-2 text-xs md:text-[13px] font-extrabold uppercase tracking-wider text-slate-500"
            >
              <Search className="w-4 h-4 text-[#105b42]" />
              <span>Lokasi / Nama Kost</span>
            </label>
            <input
              id="heroSearchInput"
              type="text"
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              placeholder="Contoh: Bandung, Tebet, Ciburial..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-base font-medium text-slate-800 placeholder:text-slate-400 focus:border-[#105b42] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#105b42]/15 transition"
            />
          </div>

          {/* Select Tipe Penghuni */}
          <div className="md:col-span-3 flex flex-col gap-2">
            <label
              htmlFor="heroTypeSelect"
              className="inline-flex items-center gap-2 text-xs md:text-[13px] font-extrabold uppercase tracking-wider text-slate-500"
            >
              <Users className="w-4 h-4 text-[#105b42]" />
              <span>Tipe Penghuni</span>
            </label>
            <select
              id="heroTypeSelect"
              value={filters.type}
              onChange={(e) => onFilterChange('type', e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-base font-semibold text-slate-800 focus:border-[#105b42] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#105b42]/15 transition"
            >
              <option value="All">Semua Tipe</option>
              <option value="Putra">Kost Putra</option>
              <option value="Putri">Kost Putri</option>
              <option value="Campur">Campur</option>
            </select>
          </div>

          {/* Slider Harga Maksimal */}
          <div className="md:col-span-3 flex flex-col gap-2">
            <label
              htmlFor="heroPriceRange"
              className="inline-flex items-center gap-2 text-xs md:text-[13px] font-extrabold uppercase tracking-wider text-slate-500"
            >
              <Tag className="w-4 h-4 text-[#105b42]" />
              <span>Harga Maksimal</span>
            </label>
            <div className="flex flex-col gap-2.5 pt-1 pb-1.5">
              <span className="text-base md:text-lg font-extrabold text-[#105b42]">
                Rp {Number(filters.maxPrice).toLocaleString('id-ID')} / bln
              </span>
              <input
                id="heroPriceRange"
                type="range"
                min="500000"
                max="6000000"
                step="250000"
                value={filters.maxPrice}
                onChange={(e) =>
                  onFilterChange('maxPrice', Number(e.target.value))
                }
                className="kostify-range w-full"
              />
            </div>
          </div>

          {/* Tombol Terapkan Filter */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full h-[54px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#105b42] hover:bg-[#167a59] active:scale-[0.99] text-white font-bold text-base px-5 shadow-lg shadow-emerald-900/20 transition-all"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span>Cari Kost</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
