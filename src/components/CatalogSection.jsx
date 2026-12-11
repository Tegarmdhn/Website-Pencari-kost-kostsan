import React from 'react';
import {
  MapPin,
  Star,
  Check,
  SearchX,
  RotateCcw,
  DoorOpen,
  CalendarPlus,
} from 'lucide-react';

const QUICK_CHIPS = [
  { label: 'Semua', value: 'All' },
  { label: 'Khusus Putri', value: 'Putri' },
  { label: 'Khusus Putra', value: 'Putra' },
  { label: 'Campur', value: 'Campur' },
];

export default function CatalogSection({
  kosts,
  isLoading,
  activeType,
  onQuickFilter,
  onResetFilters,
  onSelectKost,
  onQuickBookKost,
}) {
  return (
    <section
      id="catalogSection"
      className="w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-6 md:px-12 lg:px-16 py-24 lg:py-32 scroll-mt-24"
    >
      {/* Header & Quick Filter Chips */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <span className="inline-block text-xs md:text-sm font-extrabold uppercase tracking-[0.15em] text-[#105b42] mb-2">
            Katalog Terkurasi
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#093728] tracking-tight">
            Rekomendasi Kost Pilihan
          </h2>
          <p className="text-slate-500 text-base lg:text-lg mt-2">
            Pilihan kamar kost terbaik dengan kenyamanan tinggi — pesan langsung
            tanpa perlu akun.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {QUICK_CHIPS.map((chip) => {
            const active = activeType === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => onQuickFilter(chip.value)}
                className={`rounded-full px-5 py-2.5 text-sm md:text-base font-bold transition-all duration-200 border ${
                  active
                    ? 'bg-[#105b42] text-white border-[#105b42] shadow-md shadow-emerald-900/15'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#105b42] hover:text-[#105b42]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-7">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm animate-pulse"
            >
              <div className="h-56 bg-slate-200" />
              <div className="p-6 space-y-3">
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-4 w-1/2 bg-slate-100 rounded" />
                <div className="flex gap-2 pt-2">
                  <div className="h-6 w-16 bg-slate-100 rounded" />
                  <div className="h-6 w-16 bg-slate-100 rounded" />
                </div>
                <div className="h-10 w-full bg-slate-100 rounded-xl mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : kosts.length === 0 ? (
        /* Empty State */
        <div className="rounded-3xl bg-white border border-slate-200/90 p-12 text-center max-w-xl mx-auto shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <SearchX className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-slate-800 mb-1">
            Properti Tidak Ditemukan
          </h3>
          <p className="text-sm text-slate-500 mb-6">
            Belum ada kost yang cocok dengan kriteria pencarian Anda. Coba
            perluas lokasi atau rentang harga maksimal.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 rounded-xl bg-[#105b42] hover:bg-[#167a59] text-white font-bold text-sm px-5 py-2.5 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Filter Pencarian</span>
          </button>
        </div>
      ) : (
        /* Property Cards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-7">
          {kosts.map((kost) => {
            const facilities = Array.isArray(kost.facilities)
              ? kost.facilities
              : [];
            const isFull = Number(kost.available_rooms) <= 0;

            return (
              <article
                key={kost.id}
                className="group flex flex-col rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-emerald-950/10"
              >
                {/* Thumbnail */}
                <div
                  onClick={() => onSelectKost(kost)}
                  className="relative h-64 w-full overflow-hidden bg-slate-200 cursor-pointer"
                >
                  <img
                    src={kost.image_url}
                    alt={kost.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                  <span className="absolute top-3.5 left-3.5 rounded-lg bg-[#105b42]/90 backdrop-blur-md px-3 py-1 text-xs font-bold text-white shadow">
                    {kost.type}
                  </span>

                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-extrabold text-amber-500 shadow">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-slate-800">{kost.rating || '4.8'}</span>
                  </span>

                  <span
                    className={`absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${
                      isFull
                        ? 'bg-rose-600/90 text-white'
                        : 'bg-black/55 text-emerald-100'
                    }`}
                  >
                    <DoorOpen className="w-3.5 h-3.5" />
                    <span>
                      {isFull
                        ? 'Kamar Penuh'
                        : `Sisa ${kost.available_rooms} Kamar`}
                    </span>
                  </span>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-7">
                  <h3
                    onClick={() => onSelectKost(kost)}
                    className="text-xl font-extrabold text-[#093728] mb-2 cursor-pointer group-hover:text-[#105b42] transition-colors line-clamp-1"
                  >
                    {kost.name}
                  </h3>

                  <p className="inline-flex items-start gap-2 text-sm text-slate-500 mb-5 line-clamp-1">
                    <MapPin className="w-4 h-4 text-[#105b42] shrink-0 mt-0.5" />
                    <span>
                      {kost.city} — {kost.address}
                    </span>
                  </p>

                  {/* Amenity Badges */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {facilities.slice(0, 3).map((fac) => (
                      <span
                        key={fac}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#105b42]"
                      >
                        <Check className="w-3 h-3" />
                        <span>{fac}</span>
                      </span>
                    ))}
                    {facilities.length > 3 && (
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                        +{facilities.length - 3} lainnya
                      </span>
                    )}
                  </div>

                  {/* Footer Card */}
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-400">
                        Harga Sewa
                      </span>
                      <div className="text-xl font-extrabold text-[#105b42]">
                        Rp {Number(kost.price_monthly).toLocaleString('id-ID')}
                        <span className="text-xs font-medium text-slate-400">
                          {' '}
                          / bln
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectKost(kost)}
                        className="rounded-xl border border-slate-200 hover:border-[#105b42] px-4 py-2.5 text-sm font-bold text-slate-700 hover:text-[#105b42] transition"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => onQuickBookKost(kost)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition shadow-sm ${
                          isFull
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-[#105b42] hover:bg-[#167a59] text-white'
                        }`}
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        <span>Sewa</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
