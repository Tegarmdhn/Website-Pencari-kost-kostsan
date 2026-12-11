import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Building2,
  DoorOpen,
  Wallet,
  ClipboardCheck,
  Check,
  X,
  RefreshCw,
  ArrowLeft,
  LogOut,
  MessageCircle,
  MapPin,
} from 'lucide-react';
import { runSupabaseQuery } from '../lib/supabaseClient';

export default function AdminDashboard({
  adminUser,
  onOpenAddKost,
  onBackToHome,
  onLogout,
  refreshTrigger,
  onDataChanged,
}) {
  const [kosts, setKosts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    if (!adminUser) return;
    setIsLoading(true);

    try {
      // Ambil seluruh properti kost
      const { data: kostsData, error: kostsErr } = await runSupabaseQuery(
        (db) => db.from('kosts').select('*').order('id', { ascending: false })
      );
      if (kostsErr) throw kostsErr;

      // Ambil seluruh pengajuan booking beserta relasi kost & user (jika ada)
      const { data: bookingsData, error: bookingsErr } =
        await runSupabaseQuery((db) =>
          db
            .from('bookings')
            .select('*, kosts(id, name, available_rooms), users(name, phone)')
            .order('id', { ascending: false })
        );
      if (bookingsErr) throw bookingsErr;

      setKosts(kostsData || []);
      setBookings(bookingsData || []);
    } catch (err) {
      console.error('Error loading admin dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  }, [adminUser]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData, refreshTrigger]);

  const handleUpdateStatus = async (booking, newStatus) => {
    const label = newStatus === 'Approved' ? 'menyetujui' : 'menolak';
    if (!window.confirm(`Konfirmasi untuk ${label} pengajuan sewa ini?`)) {
      return;
    }

    setUpdatingId(booking.id);
    try {
      const { error } = await runSupabaseQuery((db) =>
        db.from('bookings').update({ status: newStatus }).eq('id', booking.id)
      );
      if (error) throw error;

      // Jika ditolak dari status Pending, kembalikan kuota kamar +1
      if (
        booking.status === 'Pending' &&
        newStatus === 'Rejected' &&
        booking.kosts?.id
      ) {
        const restoredRooms = (Number(booking.kosts.available_rooms) || 0) + 1;
        await runSupabaseQuery((db) =>
          db
            .from('kosts')
            .update({ available_rooms: restoredRooms })
            .eq('id', booking.kosts.id)
        );
      }

      await fetchDashboardData();
      if (onDataChanged) onDataChanged();
    } catch (err) {
      console.error('Error updating booking status:', err);
      alert('Gagal memperbarui status pengajuan sewa.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Kalkulasi statistik
  const totalProperties = kosts.length;
  const totalRooms = kosts.reduce(
    (acc, k) => acc + (Number(k.total_rooms) || 0),
    0
  );
  const availableRooms = kosts.reduce(
    (acc, k) => acc + (Number(k.available_rooms) || 0),
    0
  );
  const occupiedRooms = Math.max(0, totalRooms - availableRooms);
  const occupancyRate =
    totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : '0.0';

  const totalRevenue = bookings
    .filter((b) => b.status === 'Approved')
    .reduce((sum, b) => sum + (Number(b.total_price) || 0), 0);

  const formatWaLink = (phone) => {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return null;
    const normalized = digits.startsWith('0')
      ? '62' + digits.slice(1)
      : digits;
    return `https://wa.me/${normalized}`;
  };

  return (
    <section
      id="adminView"
      className="w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-6 md:px-12 lg:px-16 pt-32 pb-20 min-h-[80vh]"
    >
      {/* Header Dashboard (pt-28 menjamin bebas dari Floating Pill Navbar) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100/90 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0f5132] mb-2">
            <span>Panel Pengelola • {adminUser?.name || 'Admin'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#093728] tracking-tight">
            Dashboard Admin Kost
          </h1>
          <p className="text-sm sm:text-base text-slate-500 mt-1">
            Kelola ketersediaan properti, pantau okupansi kamar, dan verifikasi
            pengajuan sewa masuk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:border-[#105b42] px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#105b42] transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Katalog Publik</span>
          </button>

          <button
            type="button"
            onClick={fetchDashboardData}
            title="Muat ulang data"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 p-2.5 text-slate-600 transition shadow-sm"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onOpenAddKost}
            className="inline-flex items-center gap-2 rounded-xl bg-[#105b42] hover:bg-[#167a59] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-emerald-900/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Properti Baru</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="md:hidden inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* 3 Kartu Statistik Utama */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        <div className="flex items-center gap-4 rounded-2xl bg-white p-6 border border-slate-200/90 shadow-sm">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Properti
            </span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">
              {totalProperties} Unit Kost
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-white p-6 border border-slate-200/90 shadow-sm">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <DoorOpen className="w-7 h-7" />
          </div>
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Kamar Terisi / Okupansi
            </span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">
              {occupancyRate}%{' '}
              <span className="text-sm font-semibold text-slate-500">
                ({occupiedRooms}/{totalRooms} Kamar)
              </span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-white p-6 border border-slate-200/90 shadow-sm">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Wallet className="w-7 h-7" />
          </div>
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Pendapatan Terverifikasi
            </span>
            <h3 className="text-2xl font-extrabold text-[#105b42] mt-0.5">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </h3>
          </div>
        </div>
      </div>

      {/* Tabel Pengajuan Booking Masuk */}
      <div className="rounded-3xl bg-white border border-slate-200/90 shadow-sm p-6 sm:p-7 mb-10">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-extrabold text-[#093728]">
            <ClipboardCheck className="w-5 h-5 text-[#105b42]" />
            <span>Pengajuan Booking Calon Penyewa</span>
          </h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
            {bookings.length} Pengajuan
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 rounded-tl-xl">Properti</th>
                <th className="py-3.5 px-4">Calon Penyewa</th>
                <th className="py-3.5 px-4">WhatsApp</th>
                <th className="py-3.5 px-4">Mulai Sewa</th>
                <th className="py-3.5 px-4">Durasi</th>
                <th className="py-3.5 px-4">Total Bayar</th>
                <th className="py-3.5 px-4">Metode</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 rounded-tr-xl">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-slate-400 font-medium"
                  >
                    Memuat data pengajuan booking...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-slate-400 font-medium"
                  >
                    Belum ada pengajuan sewa kamar yang masuk.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => {
                  const guestName =
                    b.tenant_name || b.users?.name || 'Tamu Kostify';
                  const guestPhone = b.tenant_phone || b.users?.phone || '-';
                  const waUrl = formatWaLink(guestPhone);

                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        {b.kosts?.name || 'Properti Kost'}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {guestName}
                      </td>
                      <td className="py-3.5 px-4">
                        {waUrl ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 text-xs font-bold text-[#105b42] transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{guestPhone}</span>
                          </a>
                        ) : (
                          <span className="text-slate-500">{guestPhone}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {b.start_date}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {b.duration_months} Bulan
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#105b42] whitespace-nowrap">
                        Rp {Number(b.total_price).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {b.payment_method}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                            b.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.status === 'Rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {b.status === 'Pending' ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={updatingId === b.id}
                              onClick={() => handleUpdateStatus(b, 'Approved')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#105b42] hover:bg-[#167a59] disabled:opacity-50 px-2.5 py-1.5 text-xs font-bold text-white transition"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Terima</span>
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === b.id}
                              onClick={() => handleUpdateStatus(b, 'Rejected')}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white disabled:opacity-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 transition"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">
                            Selesai
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ringkasan Unit Properti Terdaftar */}
      <div className="rounded-3xl bg-white border border-slate-200/90 shadow-sm p-6 sm:p-7">
        <h2 className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-extrabold text-[#093728] mb-5">
          <Building2 className="w-5 h-5 text-[#105b42]" />
          <span>Daftar Properti Kost Terdaftar</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kosts.map((k) => (
            <div
              key={k.id}
              className="rounded-2xl border border-slate-200/80 p-4 flex flex-col gap-2.5 bg-slate-50/50"
            >
              <div className="flex items-center gap-3">
                <img
                  src={k.image_url}
                  alt={k.name}
                  className="h-14 w-14 rounded-xl object-cover shrink-0 bg-slate-200"
                />
                <div className="min-w-0">
                  <h4 className="text-sm font-extrabold text-slate-800 truncate">
                    {k.name}
                  </h4>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-500 truncate">
                    <MapPin className="w-3 h-3 text-[#105b42]" />
                    <span>
                      {k.city} • {k.type}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
                <span className="font-bold text-[#105b42]">
                  Rp {Number(k.price_monthly).toLocaleString('id-ID')}/bln
                </span>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-bold text-[#0f5132]">
                  Sisa {k.available_rooms}/{k.total_rooms} Kamar
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
