'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import { Train, LogIn, AlertCircle, ShieldCheck, User } from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    if (!result.success) {
      setError(result.error || 'Invalid credentials');
      setLoading(false);
    } else {
      router.push(redirect);
    }
  };

  const fillDemoUser = () => {
    setEmail('user@railway.com');
    setPassword('user123');
  };

  const fillDemoAdmin = () => {
    setEmail('admin@railway.com');
    setPassword('admin123');
  };

  return (
    <div className="flex-1 bg-[#F5F6F7] flex flex-col justify-center py-16 px-4 sm:px-6">
      <div className="max-w-md mx-auto w-full">
        <div className="bg-white rounded-3xl border border-gray-200/90 p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#C8102E] text-white mx-auto flex items-center justify-center shadow-md">
              <Train className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Sign In to RailReserve</h1>
            <p className="text-xs text-gray-500">Access your digital tickets and passenger dashboard</p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#C8102E] flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@railway.com"
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#C8102E] hover:bg-[#A50F27] text-white font-bold text-xs rounded-xl shadow transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Autofill */}
          <div className="pt-4 border-t border-gray-100">
            <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 text-center">
              Quick Sandbox Credentials
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={fillDemoUser}
                className="p-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-rose-50 hover:border-rose-300 text-gray-700 font-semibold transition"
              >
                Demo Passenger
              </button>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="p-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold transition"
              >
                Demo Admin
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-gray-500 pt-1">
            Don&apos;t have an account yet?{' '}
            <Link href="/register" className="text-[#C8102E] font-bold hover:underline">
              Register now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 max-w-md mx-auto px-4 py-20 text-center text-gray-500 animate-pulse">
          Loading sign in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
