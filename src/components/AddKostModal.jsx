import React, { useState } from 'react';
import { X, PlusCircle, Loader2 } from 'lucide-react';
import { runSupabaseQuery } from '../lib/supabaseClient';

const DEFAULT_FACILITIES = [
  'AC',
  'Wi-Fi',
  'Kasur',
  'Lemari',
  'Bebas 24 Jam',
  'Parkir',
  'Water Heater',
  'Smart Lock',
];

export default function AddKostModal({
  isOpen,
  adminUser,
  onClose,
  onKostAdded,
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Campur');
  const [city, setCity] = useState('');
  const [priceMonthly, setPriceMonthly] = useState('');
  const [address, setAddress] = useState('');
  const [bathroomType, setBathroomType] = useState('Dalam');
  const [totalRooms, setTotalRooms] = useState(5);
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
  );
  const [facilities, setFacilities] = useState([
    'AC',
    'Wi-Fi',
    'Kasur',
    'Lemari',
    'Parkir',
  ]);
  const [rules, setRules] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const toggleFacility = (item) => {
    setFacilities((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!adminUser) {
      setErrorMsg('Sesi Admin tidak ditemukan.');
      return;
    }

    const roomsCount = Math.max(1, Number(totalRooms) || 5);
    const monthly = Number(priceMonthly) || 0;

    if (!name.trim() || !city.trim() || monthly <= 0) {
      setErrorMsg('Nama kost, kota, dan harga sewa bulanan wajib diisi.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        owner_id: adminUser.id || 1,
        name: name.trim(),
        type,
        city: city.trim(),
        address: address.trim(),
        price_monthly: monthly,
        duration_type: 'Bulanan',
        bathroom_type: bathroomType,
        total_rooms: roomsCount,
        available_rooms: roomsCount,
        image_url: imageUrl.trim(),
        facilities,
        rules: rules.trim(),
      };

      const { error } = await runSupabaseQuery((db) =>
        db.from('kosts').insert([payload])
      );

      if (error) throw error;

      setName('');
      setCity('');
      setPriceMonthly('');
      setAddress('');
      setRules('');
      if (onKostAdded) onKostAdded();
      onClose();
    } catch (err) {
      console.error('Error adding kost:', err);
      setErrorMsg(err?.message || 'Gagal menyimpan properti kost baru.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 my-auto max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal tambah properti"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6 pr-8">
          <h3 className="text-2xl font-extrabold text-[#093728]">
            Tambah Properti Kost Baru
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Lengkapi informasi properti untuk langsung dipublikasikan ke katalog
            Kostify.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Kost
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Kost Kostify Premium"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tipe Penghuni
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-[#105b42] focus:outline-none"
              >
                <option value="Campur">Campur</option>
                <option value="Putri">Khusus Putri</option>
                <option value="Putra">Khusus Putra</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kota
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Contoh: Bandung"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Harga Sewa Bulanan (Rp)
              </label>
              <input
                type="number"
                required
                min="100000"
                value={priceMonthly}
                onChange={(e) => setPriceMonthly(e.target.value)}
                placeholder="1850000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Alamat Lengkap
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Jl. Bukit Pakar No. 88, Ciburial..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tipe Kamar Mandi
              </label>
              <select
                value={bathroomType}
                onChange={(e) => setBathroomType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:border-[#105b42] focus:outline-none"
              >
                <option value="Dalam">Kamar Mandi Dalam</option>
                <option value="Luar">Kamar Mandi Luar</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Total Jumlah Kamar
              </label>
              <input
                type="number"
                required
                min="1"
                value={totalRooms}
                onChange={(e) => setTotalRooms(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              URL Foto Banner Properti
            </label>
            <input
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Fasilitas Tersedia
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DEFAULT_FACILITIES.map((item) => {
                const checked = facilities.includes(item);
                return (
                  <label
                    key={item}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer transition ${
                      checked
                        ? 'border-[#105b42] bg-emerald-50 text-[#0f5132]'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacility(item)}
                      className="accent-[#105b42]"
                    />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Aturan Khusus Kost
            </label>
            <textarea
              rows={2}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              placeholder="Contoh: Dilarang merokok di dalam kamar, akses gerbang pintar 24 jam"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#105b42] hover:bg-[#167a59] disabled:opacity-60 text-white font-bold text-sm py-3.5 shadow-lg shadow-emerald-900/20 transition"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan Properti...</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Simpan &amp; Publikasikan Properti</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
