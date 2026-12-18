import React, { useState } from 'react';
import { ArrowLeft, Lock, ShieldCheck, User } from 'lucide-react';
import { useAppContext } from '../../context/StoreContext';
import { BrandLogo } from '../../components/common/BrandLogo';
import { ASSET_PATHS } from '../../data/seedData';

export const AdminLoginPage: React.FC = () => {
  const { store, loginAdmin, navigate } = useAppContext();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username.trim().toLowerCase() === 'admin' && password.trim() === 'admin123') {
      loginAdmin();
      navigate('/admin');
      return;
    }

    setError('Invalid credentials. Use demo login: admin / admin123.');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#0b0614] px-4 py-10 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: `url(${ASSET_PATHS.heroViceBackdrop})` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0b0514]/95 via-[#180a2e]/85 to-[#0b0514]/95"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo subtitle="Staff & Admin Portal" businessName={store.settings.businessName} />
          <p className="text-xs text-[#cbbcd9] max-w-sm">
            Separate management console for {store.settings.businessName} staff to manage games,
            posters, time slots, bookings, and daily reports.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-pink-500/35 bg-[#140a24]/95 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <ShieldCheck className="h-5 w-5 text-pink-400" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold uppercase tracking-wider text-white">
              Admin Sign In
            </h1>
          </div>

          <div>
            <label htmlFor="admin-username" className="block text-xs font-semibold text-[#d9cce8] mb-1">
              Username
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9381a8]"
                aria-hidden="true"
              />
              <input
                id="admin-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-vice w-full rounded-md py-2.5 pl-10 pr-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#d9cce8] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9381a8]"
                aria-hidden="true"
              />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-vice w-full rounded-md py-2.5 pl-10 pr-3 text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-md border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-vice-primary w-full rounded-md py-3 text-sm font-bold"
          >
            Sign In to Admin Dashboard
          </button>

          <div className="rounded-md border border-white/10 bg-black/25 px-3 py-2 text-center text-[11px] text-[#cbbcd9]">
            Demo credentials: <strong className="font-mono-tabular text-white">admin</strong> /{' '}
            <strong className="font-mono-tabular text-white">admin123</strong>
          </div>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-vice-ghost inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Customer Website</span>
          </button>
        </div>
      </div>
    </div>
  );
};
