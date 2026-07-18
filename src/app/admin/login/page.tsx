'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { 
  Lock, 
  ArrowLeft, 
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // If already authenticated, redirect to /admin immediately
  useEffect(() => {
    async function checkExistingSession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        router.push('/admin');
      }
    }
    checkExistingSession();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (data.session) {
        router.push('/admin');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 flex flex-col justify-center items-center px-4 py-12 relative font-sans">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-indigo-50/70 via-slate-50/20 to-transparent pointer-events-none" />

      <div className="mb-6 flex items-center space-x-2 z-10">
        <Link href="/" className="flex items-center space-x-2 text-slate-555 hover:text-slate-900 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          <span className="text-xs font-semibold">Quay lại Trang chủ</span>
        </Link>
      </div>

      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 shadow-lg relative overflow-hidden z-10">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-indigo-600" />
        
        <div className="text-center mb-6">
          <div className="inline-flex bg-indigo-50 p-3 rounded-2xl mb-3 text-indigo-600">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Quản Trị Hệ Thống</h2>
          <p className="text-xs text-slate-450 mt-0.5">Đăng nhập tài khoản quản trị Tuynover Studio</p>
        </div>

        {authError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl flex items-start space-x-2 mb-4 text-xs">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-505 uppercase tracking-wider mb-1.5">Email Admin</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@tuynover.com"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-slate-800 placeholder-slate-400 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-505 uppercase tracking-wider mb-1.5">Mật khẩu</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-slate-800 placeholder-slate-400 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition-all disabled:opacity-50 text-xs mt-2 shadow-sm shadow-indigo-600/10"
          >
            {authLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    </div>
  );
}
