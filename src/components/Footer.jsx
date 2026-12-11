import React from 'react';
import { Leaf, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer({ onNavigateSection }) {
  return (
    <footer className="bg-[#072219] text-slate-300 pt-20 pb-12 border-t border-emerald-900/40">
      <div className="w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-6 md:px-12 lg:px-16 grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-emerald-900/50">
        {/* Brand Description */}
        <div className="md:col-span-5">
          <button
            type="button"
            onClick={() => onNavigateSection('#top', 'eksplorasi')}
            className="inline-flex items-center gap-2.5 text-white mb-4 focus:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white">
              <Leaf className="w-4 h-4" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              Kostify
            </span>
          </button>
          <p className="text-sm text-slate-400 leading-relaxed max-w-md">
            Platform terintegrasi pencarian dan pemesanan hunian kost eksklusif
            bernuansa asri dengan fasilitas modern serta proses sewa digital
            transparan tanpa perlu registrasi akun.
          </p>
        </div>

        {/* Quick Links (Tanpa Tombol Login Publik) */}
        <div className="md:col-span-3">
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4">
            Navigasi Cepat
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() =>
                  onNavigateSection('#catalogSection', 'eksplorasi')
                }
                className="text-slate-400 hover:text-emerald-300 transition"
              >
                Eksplorasi Kost
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateSection('#about', 'about')}
                className="text-slate-400 hover:text-emerald-300 transition"
              >
                Tentang Kami
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateSection('#keunggulan', 'keunggulan')}
                className="text-slate-400 hover:text-emerald-300 transition"
              >
                Keunggulan
              </button>
            </li>
          </ul>
        </div>

        {/* Support Info */}
        <div className="md:col-span-4">
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4">
            Layanan Bantuan 24/7
          </h4>
          <div className="space-y-2.5 text-sm text-slate-400">
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>(022) 877-0091</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>help@kostify.local</span>
            </p>
            <p className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Bandung • Jakarta • Yogyakarta</span>
            </p>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-6 md:px-12 lg:px-16 pt-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
        <p>&copy; 2026 Kostify. Hak Cipta Dilindungi.</p>
        <p>Eco-Modern Living &amp; Verified Properties</p>
      </div>
    </footer>
  );
}
