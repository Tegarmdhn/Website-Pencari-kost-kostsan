import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Leaf,
  CheckCircle2,
  Trees,
  Headset,
  Award,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const HIGHLIGHTS = [
  {
    icon: CheckCircle2,
    title: '100% Properti Terverifikasi',
    desc: 'Kurasi ketat kualitas bangunan, kebersihan, dan kelengkapan fasilitas kamar.',
  },
  {
    icon: Trees,
    title: 'Lingkungan Asri & Hijau',
    desc: 'Area taman terbuka hijau yang luas dengan sirkulasi udara segar setiap hari.',
  },
  {
    icon: Headset,
    title: 'Layanan Bantuan Siaga 24/7',
    desc: 'Tim manajemen pengelola dan teknisi responsif yang siap membantu kapan saja.',
  },
];

export default function AboutSection() {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const bgShapeRef = useRef(null);
  const mainImgRef = useRef(null);
  const subImgRef = useRef(null);
  const floatingBadgeRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animasi kemunculan teks kiri
      gsap.fromTo(
        '.about-reveal-item',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: contentRef.current,
            start: 'top 82%',
          },
        }
      );

      // Multi-Layer Parallax pada kolom visual kanan
      gsap.to(bgShapeRef.current, {
        yPercent: 22,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(mainImgRef.current, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(subImgRef.current, {
        yPercent: -24,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(floatingBadgeRef.current, {
        yPercent: -36,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-24 lg:py-32 bg-slate-50 border-b border-slate-200/80 overflow-hidden scroll-mt-24"
    >
      <div className="w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-6 md:px-12 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-24 items-center">
        {/* KOLOM KIRI: NARASI & POIN SOROTAN */}
        <div ref={contentRef} className="lg:col-span-6">
          <span className="about-reveal-item inline-flex items-center gap-2 rounded-full bg-emerald-100/80 border border-emerald-800/15 px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider text-[#0f5132] mb-5">
            <Leaf className="w-4 h-4" />
            <span>Living in Harmony with Nature</span>
          </span>

          <h2 className="about-reveal-item text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1b4332] leading-[1.15] mb-5">
            Tentang Kostify
          </h2>

          <p className="about-reveal-item text-lg lg:text-xl font-semibold text-[#0f5132] mb-5 leading-relaxed">
            Menghadirkan standar baru hunian kost eksklusif yang memadukan
            keasrian alam dengan kenyamanan hidup modern.
          </p>

          <p className="about-reveal-item text-slate-600 text-base lg:text-lg leading-relaxed mb-9">
            <strong className="text-slate-800">Kostify</strong> hadir dengan
            misi menyediakan hunian sewa dan kost eksklusif bernuansa hijau
            alami yang menenangkan di tengah kesibukan kota. Setiap properti
            kami dikurasi dengan fasilitas modern berstandar tinggi, proses
            pemesanan (<em>booking</em>) transparan tanpa biaya tersembunyi,
            serta lingkungan aman dan hangat layaknya di rumah sendiri.
          </p>

          <div className="flex flex-col gap-4">
            {HIGHLIGHTS.map((item) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.title}
                  className="about-reveal-item group flex items-start gap-4 rounded-2xl bg-white p-5 lg:p-6 border border-slate-200/90 shadow-sm transition-all duration-300 hover:translate-x-1.5 hover:border-[#105b42] hover:shadow-md"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0f5132] to-[#1b4332] text-white shadow-md shadow-emerald-900/20">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-800 mb-1">
                      {item.title}
                    </h4>
                    <p className="text-sm lg:text-base text-slate-500 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* KOLOM KANAN: LAYERED PARALLAX VISUAL */}
        <div className="lg:col-span-6 relative pt-4 pb-10">
          {/* Layer Dekoratif Belakang */}
          <div
            ref={bgShapeRef}
            className="pointer-events-none absolute -top-6 right-4 h-80 w-80 rounded-3xl bg-gradient-to-br from-emerald-200/50 to-teal-100/30 blur-2xl -z-0 will-change-transform"
          />

          <div className="relative z-10 grid grid-cols-12 items-center">
            {/* Foto Utama */}
            <div
              ref={mainImgRef}
              className="col-span-12 sm:col-span-11 rounded-3xl overflow-hidden border-4 border-white shadow-2xl shadow-emerald-950/15 bg-slate-200 will-change-transform"
            >
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85"
                alt="Eksterior Asri Kostify"
                className="w-full h-[340px] sm:h-[500px] object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>

            {/* Foto Sekunder Bertumpuk */}
            <div
              ref={subImgRef}
              className="hidden sm:block col-start-6 col-end-13 -mt-40 z-20 rounded-2xl overflow-hidden border-[5px] border-white shadow-2xl shadow-emerald-950/20 bg-slate-200 will-change-transform"
            >
              <img
                src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=85"
                alt="Interior Kamar Modern Kostify"
                className="w-full h-[265px] object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>

            {/* Kartu Glassmorphism Melayang */}
            <div
              ref={floatingBadgeRef}
              className="col-span-12 sm:col-span-9 mt-5 sm:mt-0 sm:absolute sm:bottom-4 sm:-left-4 z-30 flex items-center gap-4 rounded-2xl bg-[#0f5132]/92 backdrop-blur-xl text-white px-6 py-5 border border-white/25 shadow-xl shadow-emerald-950/30 will-change-transform"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-amber-300">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <strong className="block text-base lg:text-lg font-bold leading-snug">
                  Eco-Modern Living
                </strong>
                <span className="block text-xs sm:text-sm text-emerald-100/90">
                  Hunian Tenang, Nyaman &amp; Produktif
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
