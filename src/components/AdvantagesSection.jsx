import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Sparkles,
  Sprout,
  ShieldCheck,
  Sofa,
  Smartphone,
  MapPin,
  CheckCircle2,
  Wifi,
  Wind,
  Lock,
  Bath,
  CalendarCheck,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const ADVANTAGE_CARDS = [
  {
    icon: Sprout,
    title: 'Lingkungan Asri & Tenang',
    desc: 'Udara sejuk dan area hijau luas yang meredam kebisingan kota, sangat kondusif untuk istirahat maupun kerja dari rumah (WFH).',
  },
  {
    icon: ShieldCheck,
    title: 'Keamanan 24 Jam & Smart Access',
    desc: 'Dilengkapi pantauan CCTV 24 jam di setiap sudut strategis serta akses gerbang pintar (Smart Lock) demi privasi penghuni.',
  },
  {
    icon: Sofa,
    title: 'Fasilitas Lengkap Siap Huni',
    desc: 'Kamar fully-furnished dengan AC dingin, Wi-Fi berkecepatan tinggi, kamar mandi dalam, water heater, dan perabotan lengkap.',
  },
  {
    icon: Smartphone,
    title: 'Booking Mudah & Transparan',
    desc: 'Cek ketersediaan kamar secara real-time dan ajukan sewa langsung melalui platform online tanpa biaya tambahan tersembunyi.',
  },
];

const DEMO_STAGES = [
  {
    step: '01',
    badge: 'Tahap 1 • Eksplorasi Cerdas',
    title: 'Filter Lokasi & Tipe Kamar dalam Hitungan Detik',
    desc: 'Pilih kota tujuan, tipe penghuni (Putra, Putri, atau Campur), dan sesuaikan rentang anggaran bulanan secara real-time.',
  },
  {
    step: '02',
    badge: 'Tahap 2 • Kurasi Transparan',
    title: 'Cek Fasilitas Lengkap & Rincian Harga Jujur',
    desc: 'Setiap unit menampilkan foto asli, ketersediaan sisa kamar akurat, serta jaminan Rp 0 biaya admin tersembunyi.',
  },
  {
    step: '03',
    badge: 'Tahap 3 • Tanpa Perlu Akun',
    title: 'Ajukan Sewa Instan Cukup dengan Nama & WhatsApp',
    desc: 'Tidak perlu repot registrasi akun. Isi formulir singkat, pilih jadwal masuk, dan pengajuan Anda langsung diterima Admin Kost.',
  },
];

export default function AdvantagesSection({ onExploreClick }) {
  const wrapperRef = useRef(null);
  const pinContainerRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Stagger reveal untuk 4 kartu keunggulan
      gsap.fromTo(
        '.keunggulan-card-item',
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.keunggulan-cards-grid',
            start: 'top 84%',
          },
        }
      );

      // Scroll-Triggered Pinning Interactive Demo Showcase
      const st = ScrollTrigger.create({
        trigger: pinContainerRef.current,
        start: 'top top',
        end: '+=210%',
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(Math.round(p * 100));
          if (p < 0.34) {
            setActiveStage(0);
          } else if (p < 0.68) {
            setActiveStage(1);
          } else {
            setActiveStage(2);
          }
        },
      });

      scrollTriggerRef.current = st;
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const handleJumpToStage = (stageIndex) => {
    const st = scrollTriggerRef.current;
    if (!st) {
      setActiveStage(stageIndex);
      return;
    }
    const targetRatio = stageIndex === 0 ? 0.08 : stageIndex === 1 ? 0.5 : 0.9;
    const targetScroll = st.start + (st.end - st.start) * targetRatio;
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  return (
    <section
      id="keunggulan"
      ref={wrapperRef}
      className="bg-white border-b border-slate-200/80 scroll-mt-24"
    >
      {/* ==================== BAGIAN A: 4 KARTU KEUNGGULAN ==================== */}
      <div className="w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-6 md:px-12 lg:px-16 pt-24 pb-20 lg:pt-32 lg:pb-28">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100/80 border border-emerald-800/15 px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider text-[#0f5132] mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Keunggulan Utama</span>
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1b4332] leading-tight mb-4">
            Mengapa Memilih Kostify?
          </h2>
          <p className="text-slate-500 text-base lg:text-lg leading-relaxed">
            Kami merancang setiap detail hunian untuk memberikan pengalaman
            tinggal terbaik yang aman, praktis, dan menenangkan.
          </p>
        </div>

        <div className="keunggulan-cards-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {ADVANTAGE_CARDS.map((card) => {
            const IconComponent = card.icon;
            return (
              <article
                key={card.title}
                className="keunggulan-card-item group relative overflow-hidden rounded-3xl bg-slate-50/90 p-8 lg:p-9 border border-slate-200/90 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:bg-white hover:border-emerald-700/30 hover:shadow-xl hover:shadow-emerald-950/10"
              >
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0f5132] via-emerald-600 to-amber-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100/80 text-[#0f5132] mb-6 transition-all duration-300 group-hover:bg-[#0f5132] group-hover:text-white group-hover:scale-105">
                  <IconComponent className="w-7 h-7" />
                </div>

                <h3 className="text-xl font-extrabold text-[#1b4332] mb-3 leading-snug">
                  {card.title}
                </h3>
                <p className="text-base text-slate-500 leading-relaxed">
                  {card.desc}
                </p>
              </article>
            );
          })}
        </div>
      </div>

      {/* ==================== BAGIAN B: SCROLL-TRIGGERED INTERACTIVE SHOWCASE (PINNED) ==================== */}
      <div
        ref={pinContainerRef}
        className="relative min-h-screen flex items-center bg-gradient-to-br from-[#07291e] via-[#0d4230] to-[#105b42] text-white overflow-hidden py-20 md:py-24"
      >
        {/* Cahaya dekoratif latar */}
        <div className="pointer-events-none absolute -top-24 right-10 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-10 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10 w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-6 md:px-12 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 xl:gap-20 items-center">
          {/* KIRI: INDIKATOR LANGKAH & PROGRES SCROLL */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-xs md:text-sm font-bold uppercase tracking-wider text-amber-300 mb-4">
              <Sparkles className="w-4 h-4" />
              <span>Simulasi Interaktif • Gulir Layar</span>
            </div>

            <h3 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight leading-[1.15] mb-4">
              3 Langkah Mudah Sewa Kamar di Kostify
            </h3>

            <p className="text-emerald-100/85 text-sm sm:text-base mb-7 leading-relaxed">
              Gulir halaman ke bawah untuk melihat bagaimana Kostify memangkas
              kerumitan mencari hingga memesan kost impian Anda.
            </p>

            {/* Bar Progres Scroll Keseluruhan */}
            <div className="mb-7">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-emerald-200/85 mb-2">
                <span>Progres Alur Booking</span>
                <span>{scrollProgress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-150"
                  style={{ width: `${Math.max(8, scrollProgress)}%` }}
                />
              </div>
            </div>

            {/* Daftar 3 Tahap */}
            <div className="flex flex-col gap-3.5">
              {DEMO_STAGES.map((item, idx) => {
                const isActive = activeStage === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => handleJumpToStage(idx)}
                    className={`text-left rounded-2xl p-5 lg:p-6 border transition-all duration-300 ${
                      isActive
                        ? 'bg-white/15 backdrop-blur-xl border-emerald-300/50 shadow-lg scale-[1.01]'
                        : 'bg-white/5 border-white/10 opacity-65 hover:opacity-90'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition-colors ${
                          isActive
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-white/10 text-emerald-200'
                        }`}
                      >
                        {item.step}
                      </span>
                      <div>
                        <span className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
                          {item.badge}
                        </span>
                        <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
                          {item.title}
                        </h4>
                        {isActive && (
                          <p className="text-sm text-emerald-100/85 mt-2 leading-relaxed">
                            {item.desc}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* KANAN: DYNAMIC INTERACTIVE MOCKUP PREVIEW */}
          <div className="lg:col-span-7">
            <div className="relative rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 p-5 sm:p-8 shadow-2xl">
              {/* Top Window Bar Mockup */}
              <div className="flex items-center justify-between border-b border-white/15 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full bg-rose-400/90" />
                  <span className="h-3.5 w-3.5 rounded-full bg-amber-300/90" />
                  <span className="h-3.5 w-3.5 rounded-full bg-emerald-400/90" />
                </div>
                <span className="rounded-full bg-black/25 px-4 py-1 text-xs font-semibold text-emerald-100">
                  kostify.app • {DEMO_STAGES[activeStage].badge}
                </span>
              </div>

              {/* STATE 0: FILTER LOKASI & TIPE */}
              {activeStage === 0 && (
                <div className="rounded-2xl bg-white text-slate-800 p-6 sm:p-7 shadow-xl transition-all duration-500">
                  <div className="flex items-center justify-between mb-5">
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#105b42]">
                      <SlidersHorizontal className="w-4 h-4" />
                      Smart Filter Kostify
                    </span>
                    <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs sm:text-sm font-bold text-[#0f5132]">
                      4 Unit Cocok
                    </span>
                  </div>

                  <div className="space-y-5">
                    <div className="rounded-2xl border border-emerald-600/30 bg-emerald-50/50 p-4">
                      <span className="text-xs font-bold uppercase text-slate-400 block mb-1">
                        Lokasi Pilihan
                      </span>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-base font-bold text-slate-800">
                          <MapPin className="w-4 h-4 text-[#105b42]" />
                          Bandung — Ciburial &amp; Dago Atas
                        </span>
                        <span className="text-xs font-bold text-emerald-700">
                          Aktif
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs font-bold uppercase text-slate-400 block mb-2.5">
                        Filter Tipe Penghuni
                      </span>
                      <div className="flex flex-wrap gap-2.5">
                        {['Semua', 'Khusus Putri', 'Khusus Putra', 'Campur'].map(
                          (chip, i) => (
                            <span
                              key={chip}
                              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold ${
                                i === 3
                                  ? 'bg-[#105b42] text-white shadow-sm'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {chip}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                      <div className="flex justify-between text-sm font-bold mb-2.5">
                        <span className="text-slate-500">Batas Anggaran</span>
                        <span className="text-[#105b42]">
                          Maks Rp 3.000.000 / bln
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-emerald-100 overflow-hidden">
                        <div className="h-full w-3/5 rounded-full bg-[#105b42]" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STATE 1: CEK FASILITAS & HARGA TRANSPARAN */}
              {activeStage === 1 && (
                <div className="rounded-2xl bg-white text-slate-800 overflow-hidden shadow-xl transition-all duration-500">
                  <div className="relative h-52 sm:h-56 w-full">
                    <img
                      src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80"
                      alt="Preview Verdant Hills"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-4 left-4 rounded-xl bg-[#105b42]/90 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white">
                      Campur • Sisa 4 Kamar
                    </span>
                    <span className="absolute top-4 right-4 rounded-xl bg-white/95 px-3 py-1.5 text-xs sm:text-sm font-extrabold text-amber-600 shadow">
                      ★ 4.9 Terverifikasi
                    </span>
                  </div>

                  <div className="p-6">
                    <h4 className="text-xl font-extrabold text-[#093728] mb-1">
                      Verdant Hills Executive Living
                    </h4>
                    <p className="text-sm text-slate-500 mb-4">
                      Jl. Bukit Pakar No. 88, Ciburial, Bandung
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs sm:text-sm font-semibold text-[#105b42]">
                        <Wind className="w-4 h-4" /> AC Dingin
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs sm:text-sm font-semibold text-[#105b42]">
                        <Wifi className="w-4 h-4" /> Wi-Fi Cepat
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs sm:text-sm font-semibold text-[#105b42]">
                        <Bath className="w-4 h-4" /> KM Dalam
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs sm:text-sm font-semibold text-[#105b42]">
                        <Lock className="w-4 h-4" /> Smart Lock
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-200/80 px-5 py-3.5">
                      <div>
                        <span className="block text-xs font-bold uppercase text-emerald-700">
                          Harga Transparan • Rp 0 Biaya Admin
                        </span>
                        <strong className="text-xl font-extrabold text-[#105b42]">
                          Rp 2.750.000
                          <span className="text-sm font-medium text-slate-500">
                            {' '}
                            / bulan
                          </span>
                        </strong>
                      </div>
                      <span className="rounded-xl bg-emerald-100 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#0f5132]">
                        Siap Huni
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* STATE 2: AJUKAN SEWA TANPA RIBET */}
              {activeStage === 2 && (
                <div className="rounded-2xl bg-white text-slate-800 p-6 sm:p-7 shadow-xl transition-all duration-500">
                  <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-slate-100">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-[#105b42]">
                      <CalendarCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Guest Booking Tanpa Akun
                      </span>
                      <h4 className="text-lg sm:text-xl font-extrabold text-slate-900">
                        Pengajuan Sewa Siap Dikirim!
                      </h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5 text-xs sm:text-sm">
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
                      <span className="text-slate-400 block mb-0.5 text-xs">
                        Nama Calon Penyewa
                      </span>
                      <strong className="text-slate-800 text-base">
                        Rizky Pratama
                      </strong>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
                      <span className="text-slate-400 block mb-0.5 text-xs">
                        Nomor WhatsApp Aktif
                      </span>
                      <strong className="text-slate-800 text-base">
                        0812-8899-7766
                      </strong>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
                      <span className="text-slate-400 block mb-0.5 text-xs">
                        Mulai &amp; Durasi Sewa
                      </span>
                      <strong className="text-slate-800 text-base">
                        3 Bulan • QRIS / Virtual Account
                      </strong>
                    </div>
                    <div className="rounded-xl bg-emerald-50/80 p-3.5 border border-emerald-200">
                      <span className="text-emerald-700 block mb-0.5 text-xs">
                        Status Pengajuan
                      </span>
                      <strong className="inline-flex items-center gap-1.5 text-[#0f5132] text-base">
                        <CheckCircle2 className="w-4 h-4" />
                        Terkirim ke Dashboard Admin
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onExploreClick}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#105b42] hover:bg-[#167a59] text-white font-bold text-base py-3.5 shadow-md transition-all"
                  >
                    <span>Mulai Eksplorasi Kamar Sekarang</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
