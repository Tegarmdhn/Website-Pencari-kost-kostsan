import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Leaf } from 'lucide-react';

const GREETINGS = [
  { text: 'Hello', lang: 'EN' },
  { text: 'Bonjour', lang: 'FR' },
  { text: 'Konnichiwa', lang: 'JP' },
  { text: 'Annyeonghaseyo', lang: 'KR' },
  { text: 'Hola', lang: 'ES' },
  { text: 'Marhaban', lang: 'AR' },
  { text: 'Ciao', lang: 'IT' },
  { text: 'Namaste', lang: 'HI' },
  { text: 'Ni Hao', lang: 'ZH' },
  { text: 'Selamat Datang di Kostify', lang: 'ID', isFinal: true },
];

export default function Preloader({ onComplete }) {
  const [index, setIndex] = useState(0);
  const wrapperRef = useRef(null);
  const primaryCurtainRef = useRef(null);
  const secondaryCurtainRef = useRef(null);
  const wordRef = useRef(null);
  const progressRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  onCompleteRef.current = onComplete;

  useEffect(() => {
    let isCancelled = false;
    const timeouts = [];

    const ctx = gsap.context(() => {
      // Animasi progress bar halus sepanjang durasi sapaan
      gsap.fromTo(
        progressRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 2.35,
          ease: 'power2.inOut',
          transformOrigin: 'left center',
        }
      );
    }, wrapperRef);

    let elapsed = 220;
    GREETINGS.forEach((item, idx) => {
      if (idx === 0) return;
      const stepDelay = idx === GREETINGS.length - 1 ? 210 : 165;
      elapsed += stepDelay;

      const t = setTimeout(() => {
        if (isCancelled) return;
        setIndex(idx);
        if (wordRef.current) {
          gsap.fromTo(
            wordRef.current,
            { y: 16, opacity: 0, scale: item.isFinal ? 0.94 : 0.98 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: item.isFinal ? 0.45 : 0.14,
              ease: 'power3.out',
            }
          );
        }
      }, elapsed);
      timeouts.push(t);
    });

    // Tahan sejenak pada "Selamat Datang di Kostify", lalu angkat tirai ke atas
    const curtainTimer = setTimeout(() => {
      if (isCancelled) return;
      const tl = gsap.timeline({
        onComplete: () => {
          if (!isCancelled && onCompleteRef.current) {
            onCompleteRef.current();
          }
        },
      });

      tl.to(wordRef.current, {
        y: -28,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.in',
      })
        .to(
          primaryCurtainRef.current,
          {
            yPercent: -100,
            duration: 0.92,
            ease: 'power4.inOut',
          },
          '-=0.1'
        )
        .to(
          secondaryCurtainRef.current,
          {
            yPercent: -100,
            duration: 0.92,
            ease: 'power4.inOut',
          },
          '-=0.78'
        );
    }, elapsed + 780);

    timeouts.push(curtainTimer);

    return () => {
      isCancelled = true;
      timeouts.forEach(clearTimeout);
      ctx.revert();
    };
  }, []);

  const currentGreeting = GREETINGS[index];

  return (
    <div
      ref={wrapperRef}
      className="fixed inset-0 z-[100] pointer-events-auto overflow-hidden"
      aria-label="Memuat Kostify"
    >
      {/* Lapisan tirai aksen kedua untuk efek kedalaman saat naik */}
      <div
        ref={secondaryCurtainRef}
        className="absolute inset-0 bg-gradient-to-b from-emerald-700 to-[#105b42]"
      />

      {/* Tirai utama */}
      <div
        ref={primaryCurtainRef}
        className="absolute inset-0 flex flex-col items-center justify-center bg-[#07291e] text-white px-6"
      >
        {/* Ornamen cahaya latar */}
        <div className="absolute w-[420px] h-[420px] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-900/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200/90 backdrop-blur-md">
            <Leaf className="w-3.5 h-3.5 text-amber-400" />
            <span>Kostify Living Experience</span>
          </div>

          <div
            ref={wordRef}
            className="min-h-[84px] flex flex-col items-center justify-center"
          >
            {currentGreeting.isFinal ? (
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Selamat Datang di{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300">
                  Kostify
                </span>
              </h1>
            ) : (
              <div className="flex items-center gap-3.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
                <span className="text-4xl sm:text-6xl font-bold tracking-tight text-white">
                  {currentGreeting.text}
                </span>
              </div>
            )}
          </div>

          {/* Progress indicator */}
          <div className="mt-10 w-52 sm:w-64 h-1 rounded-full bg-white/10 overflow-hidden">
            <div
              ref={progressRef}
              className="h-full w-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full origin-left scale-x-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
