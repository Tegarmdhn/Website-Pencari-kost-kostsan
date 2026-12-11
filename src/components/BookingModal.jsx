import React, { useState } from 'react';
import {
  X,
  User,
  Phone,
  Calendar,
  Clock,
  CreditCard,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { runSupabaseQuery } from '../lib/supabaseClient';

export default function BookingModal({ kost, onClose, onBookingSuccess }) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [startDate, setStartDate] = useState(todayStr);
  const [durationMonths, setDurationMonths] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState(
    'Transfer Bank BCA Virtual Account'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedReceipt, setSubmittedReceipt] = useState(null);

  if (!kost) return null;

  const monthlyRate = Number(kost.price_monthly) || 0;
  const totalPrice = monthlyRate * Number(durationMonths);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = tenantName.trim();
    const cleanPhone = tenantPhone.trim();

    if (!cleanName || !cleanPhone) {
      setErrorMsg('Nama lengkap dan nomor WhatsApp wajib diisi.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Cek sisa ketersediaan kamar terbaru di Supabase
      const { data: latestKost, error: kostErr } = await runSupabaseQuery(
        (db) =>
          db
            .from('kosts')
            .select('id, price_monthly, available_rooms')
            .eq('id', kost.id)
            .maybeSingle()
      );

      if (kostErr) throw kostErr;

      const currentAvailable = latestKost
        ? Number(latestKost.available_rooms)
        : Number(kost.available_rooms);

      if (currentAvailable <= 0) {
        setErrorMsg('Mohon maaf, unit kamar pada kost ini baru saja penuh.');
        setIsSubmitting(false);
        return;
      }

      const finalTotal =
        (Number(latestKost?.price_monthly) || monthlyRate) *
        Number(durationMonths);

      // 2. Insert langsung sebagai Guest Booking (tanpa perlu akun/login)
      let insertErr = null;
      const directResult = await runSupabaseQuery((db) =>
        db.from('bookings').insert([
          {
            kost_id: kost.id,
            tenant_name: cleanName,
            tenant_phone: cleanPhone,
            start_date: startDate,
            duration_months: Number(durationMonths),
            total_price: finalTotal,
            payment_method: paymentMethod,
            status: 'Pending',
          },
        ])
      );

      insertErr = directResult.error;

      // Fallback kompatibilitas otomatis apabila skema tabel bookings di Supabase belum di-ALTER dengan kolom tenant_name/tenant_phone
      if (insertErr) {
        const errText = String(insertErr.message || '').toLowerCase();
        const isLegacySchemaError =
          errText.includes('tenant_name') ||
          errText.includes('tenant_phone') ||
          errText.includes('tenant_id') ||
          errText.includes('column');

        if (isLegacySchemaError) {
          const guestEmail = `guest_${Date.now()}_${cleanPhone.replace(/\D/g, '')}@guest.kostify.local`;
          const { data: guestUser, error: guestUserErr } =
            await runSupabaseQuery((db) =>
              db
                .from('users')
                .insert([
                  {
                    name: cleanName,
                    email: guestEmail,
                    phone: cleanPhone,
                    password: 'guest_booking_no_login',
                    role: 'tenant',
                  },
                ])
                .select('id')
                .single()
            );

          if (guestUserErr) throw guestUserErr;

          const fallbackBooking = await runSupabaseQuery((db) =>
            db.from('bookings').insert([
              {
                kost_id: kost.id,
                tenant_id: guestUser.id,
                start_date: startDate,
                duration_months: Number(durationMonths),
                total_price: finalTotal,
                payment_method: paymentMethod,
                status: 'Pending',
              },
            ])
          );

          if (fallbackBooking.error) throw fallbackBooking.error;
          insertErr = null;
        } else {
          throw insertErr;
        }
      }

      // 3. Kurangi sisa kamar tersedia secara otomatis
      if (latestKost) {
        await runSupabaseQuery((db) =>
          db
            .from('kosts')
            .update({ available_rooms: Math.max(0, currentAvailable - 1) })
            .eq('id', kost.id)
        );
      }

      setSubmittedReceipt({
        kostName: kost.name,
        tenantName: cleanName,
        tenantPhone: cleanPhone,
        startDate,
        durationMonths,
        paymentMethod,
        totalPrice: finalTotal,
      });

      if (onBookingSuccess) {
        onBookingSuccess();
      }
    } catch (err) {
      console.error('Supabase booking error:', err);
      setErrorMsg(
        err?.message ||
          'Terjadi kendala saat mengirim pengajuan sewa. Silakan coba kembali.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-100 my-auto max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup form booking"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {submittedReceipt ? (
          /* TAMPILAN BUKTI PENGAJUAN BERHASIL */
          <div className="text-center py-3">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-[#105b42]">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-extrabold text-[#093728] mb-1.5">
              Pengajuan Sewa Terkirim!
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Data pemesanan Anda telah masuk ke sistem Kostify. Pemilik/Admin
              kost akan segera menghubungi nomor WhatsApp Anda.
            </p>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-left space-y-2.5 text-sm mb-6">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Properti</span>
                <strong className="text-slate-800 text-right">
                  {submittedReceipt.kostName}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Pemesan</span>
                <strong className="text-slate-800">
                  {submittedReceipt.tenantName}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">WhatsApp</span>
                <strong className="text-slate-800">
                  {submittedReceipt.tenantPhone}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Mulai &amp; Durasi</span>
                <strong className="text-slate-800">
                  {submittedReceipt.startDate} ({submittedReceipt.durationMonths}{' '}
                  Bulan)
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Metode Bayar</span>
                <strong className="text-slate-800">
                  {submittedReceipt.paymentMethod}
                </strong>
              </div>
              <div className="border-t border-dashed border-slate-300 pt-2.5 flex justify-between items-center">
                <span className="font-bold text-slate-700">Total Estimasi</span>
                <strong className="text-lg font-extrabold text-[#105b42]">
                  Rp{' '}
                  {Number(submittedReceipt.totalPrice).toLocaleString('id-ID')}
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-[#105b42] hover:bg-[#167a59] text-white font-bold text-sm py-3 transition"
            >
              Selesai &amp; Kembali ke Katalog
            </button>
          </div>
        ) : (
          /* FORMULIR GUEST BOOKING TANPA LOGIN */
          <>
            <div className="mb-5 pr-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#105b42] mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Booking Instan Tanpa Akun
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#093728]">
                Ajukan Sewa Kamar
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
                {kost.name} — {kost.city}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                  <User className="w-3.5 h-3.5 text-[#105b42]" />
                  Nama Lengkap Calon Penyewa
                </label>
                <input
                  type="text"
                  required
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none focus:ring-2 focus:ring-[#105b42]/15"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#105b42]" />
                  Nomor WhatsApp Aktif
                </label>
                <input
                  type="tel"
                  required
                  value={tenantPhone}
                  onChange={(e) => setTenantPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none focus:ring-2 focus:ring-[#105b42]/15"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#105b42]" />
                    Tanggal Mulai Masuk
                  </label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none focus:ring-2 focus:ring-[#105b42]/15"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#105b42]" />
                    Durasi Sewa
                  </label>
                  <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-[#105b42] focus:outline-none focus:ring-2 focus:ring-[#105b42]/15"
                  >
                    <option value={1}>1 Bulan</option>
                    <option value={3}>3 Bulan</option>
                    <option value={6}>6 Bulan</option>
                    <option value={12}>12 Bulan (1 Tahun)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#105b42]" />
                  Metode Pembayaran Pilihan
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-[#105b42] focus:outline-none focus:ring-2 focus:ring-[#105b42]/15"
                >
                  <option value="Transfer Bank BCA Virtual Account">
                    Transfer Bank BCA Virtual Account
                  </option>
                  <option value="Mandiri Bill Payment">
                    Mandiri Bill Payment
                  </option>
                  <option value="QRIS / E-Wallet">QRIS / E-Wallet</option>
                </select>
              </div>

              {/* Rincian Biaya Transparan */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2">
                <div className="flex justify-between text-xs sm:text-sm text-slate-600">
                  <span>Harga Sewa Bulanan</span>
                  <span>
                    Rp {monthlyRate.toLocaleString('id-ID')} x {durationMonths}{' '}
                    Bulan
                  </span>
                </div>
                <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                  <span>Biaya Layanan / Admin</span>
                  <span>Rp 0 (Gratis)</span>
                </div>
                <div className="border-t border-dashed border-slate-300 pt-2.5 flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-800">
                    Total Tagihan
                  </span>
                  <strong className="text-xl font-extrabold text-[#105b42]">
                    Rp {totalPrice.toLocaleString('id-ID')}
                  </strong>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#105b42] hover:bg-[#167a59] disabled:opacity-60 text-white font-bold text-sm py-3.5 shadow-lg shadow-emerald-900/20 transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengirim Pengajuan...</span>
                  </>
                ) : (
                  <span>Konfirmasi &amp; Kirim Pengajuan Sewa</span>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
