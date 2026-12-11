import React from 'react';
import {
  X,
  MapPin,
  Bath,
  DoorOpen,
  UserCheck,
  CheckCircle2,
  CalendarCheck,
  Star,
} from 'lucide-react';

export default function KostDetailModal({ kost, onClose, onBookNow }) {
  if (!kost) return null;

  const facilities = Array.isArray(kost.facilities) ? kost.facilities : [];
  const isFull = Number(kost.available_rooms) <= 0;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-100 overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Image */}
        <div className="relative h-64 sm:h-72 w-full shrink-0 bg-slate-200">
          <img
            src={kost.image_url}
            alt={kost.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-800 hover:bg-white shadow-md transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-2 text-white">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="rounded-lg bg-emerald-600 px-2.5 py-0.5 text-xs font-bold">
                  Kost {kost.type}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/20 backdrop-blur-md px-2.5 py-0.5 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {kost.rating || '4.8'}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                {kost.name}
              </h2>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-6">
          <p className="inline-flex items-start gap-2 text-sm text-slate-600">
            <MapPin className="w-4 h-4 text-[#105b42] shrink-0 mt-0.5" />
            <span>
              {kost.address}, <strong>{kost.city}</strong>
            </span>
          </p>

          {/* Info Pills */}
          <div className="flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-[#105b42]">
              <Bath className="w-4 h-4" />
              Kamar Mandi: {kost.bathroom_type || 'Dalam'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-[#105b42]">
              <DoorOpen className="w-4 h-4" />
              Sisa Kamar: {kost.available_rooms} Unit
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700">
              <UserCheck className="w-4 h-4 text-[#105b42]" />
              Pengelola: {kost.owner_name || 'Admin Kostify'}
            </span>
          </div>

          {/* Fasilitas */}
          <div>
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 mb-3">
              Fasilitas Lengkap Kamar &amp; Area
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {facilities.map((fac) => (
                <div
                  key={fac}
                  className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#105b42] shrink-0" />
                  <span>{fac}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Peraturan Kost */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
              Peraturan &amp; Ketentuan Kost
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {kost.rules || 'Menjaga kebersihan, ketertiban, dan kenyamanan bersama.'}
            </p>
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="border-t border-slate-200 bg-slate-50/80 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div>
            <span className="block text-xs font-semibold text-slate-400">
              Harga Sewa Transparan
            </span>
            <div className="text-2xl font-extrabold text-[#105b42]">
              Rp {Number(kost.price_monthly).toLocaleString('id-ID')}
              <span className="text-xs font-medium text-slate-500"> / bulan</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isFull}
            onClick={() => onBookNow(kost)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-md transition-all ${
              isFull
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#105b42] hover:bg-[#167a59] text-white shadow-emerald-900/20'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>
              {isFull ? 'Unit Sedang Penuh' : 'Ajukan Sewa Tanpa Login'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
