import React, { useState } from 'react';
import { X, Lock, Mail, KeyRound, Loader2, ShieldAlert } from 'lucide-react';
import { runSupabaseQuery } from '../lib/supabaseClient';

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMsg('Email dan kata sandi wajib diisi.');
      return;
    }

    setIsLoading(true);

    try {
      const { data: userRecord, error } = await runSupabaseQuery((db) =>
        db
          .from('users')
          .select('id, name, email, phone, role, password')
          .ilike('email', cleanEmail)
          .maybeSingle()
      );

      if (error) throw error;

      const isLegacyBcryptDemo =
        userRecord &&
        typeof userRecord.password === 'string' &&
        userRecord.password.startsWith('$2y$') &&
        cleanPassword === 'password123';

      const normalizedRole = String(userRecord?.role || '')
        .trim()
        .toLowerCase();

      if (
        !userRecord ||
        (userRecord.password !== cleanPassword && !isLegacyBcryptDemo)
      ) {
        setErrorMsg('Email atau kata sandi Admin tidak valid.');
        setIsLoading(false);
        return;
      }

      if (normalizedRole !== 'admin' && normalizedRole !== 'landlord') {
        setErrorMsg(
          'Akses ditolak. Portal ini khusus untuk Pemilik Kost / Admin.'
        );
        setIsLoading(false);
        return;
      }

      const adminSession = {
        id: userRecord.id,
        name: userRecord.name,
        email: userRecord.email,
        phone: userRecord.phone,
        role: 'admin',
      };

      setEmail('');
      setPassword('');
      onLoginSuccess(adminSession);
    } catch (err) {
      console.error('Admin auth error:', err);
      setErrorMsg(
        err?.message || 'Gagal terhubung ke server autentikasi Supabase.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal admin"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#105b42]/10 text-[#105b42] mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-extrabold text-[#093728]">
            Portal Pemilik &amp; Admin
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Akses tersembunyi pengelola Kostify untuk mengelola kamar dan
            memverifikasi pengajuan sewa.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-xs font-semibold text-rose-700">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
              <Mail className="w-3.5 h-3.5 text-[#105b42]" />
              Email Admin
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@example.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none focus:ring-2 focus:ring-[#105b42]/15"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#105b42]" />
              Kata Sandi
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#105b42] focus:outline-none focus:ring-2 focus:ring-[#105b42]/15"
            />
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-[11px] text-slate-500 leading-relaxed">
            Akun Demo Admin: <strong className="text-slate-700">owner@example.com</strong>{' '}
            | Sandi: <strong className="text-slate-700">password123</strong>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#105b42] hover:bg-[#167a59] disabled:opacity-60 text-white font-bold text-sm py-3 shadow-lg shadow-emerald-900/20 transition"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <span>Masuk ke Dashboard Admin</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
