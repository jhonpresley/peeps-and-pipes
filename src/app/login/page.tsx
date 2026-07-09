'use client';

import { useActionState } from 'react';
import { login } from '@/app/actions/auth';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(async (prevState: any, formData: FormData) => {
    return await login(formData);
  }, { error: '' });

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white/[0.04] backdrop-blur-2xl rounded-3xl shadow-2xl shadow-black/40 overflow-hidden flex w-full max-w-5xl border border-white/[0.08]">
        
        {/* Left Side - Brand */}
        <div className="hidden md:flex flex-col justify-center items-center w-1/2 p-14 border-r border-white/[0.06] relative overflow-hidden">
          {/* Gradient accent glow */}
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-violet-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl" />
          
          <div className="relative z-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center mx-auto mb-8 shadow-xl shadow-violet-500/30">
              <Sparkles size={28} className="text-white" />
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight mb-4 text-white">
              Peeps<span className="text-violet-400">&</span>Pipes
            </h1>
            <p className="text-gray-400 text-lg font-medium mb-12 leading-relaxed max-w-sm">
              Connect with friends, leave scraps, and share testimonials in a vibrant network.
            </p>
            <div className="grid grid-cols-2 gap-4 w-full max-w-xs mx-auto">
              <div className="bg-white/[0.04] p-5 rounded-2xl border border-white/[0.06] hover:bg-white/[0.08] transition-colors cursor-default group">
                <span className="block text-3xl mb-2 group-hover:scale-110 transition-transform inline-block">📝</span>
                <span className="text-sm text-gray-300 font-semibold">Leave Scraps</span>
              </div>
              <div className="bg-white/[0.04] p-5 rounded-2xl border border-white/[0.06] hover:bg-white/[0.08] transition-colors cursor-default group">
                <span className="block text-3xl mb-2 group-hover:scale-110 transition-transform inline-block">🌟</span>
                <span className="text-sm text-gray-300 font-semibold">Testimonials</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-1/2 p-8 lg:p-14 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Welcome back</h2>
          
          <form action={formAction} className="space-y-5">
            {state?.error && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl text-sm text-center font-medium">
                {state.error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2" htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                required
                className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 focus:bg-white/[0.06] outline-none transition-all placeholder-gray-600 text-sm"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2" htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                required
                className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 focus:bg-white/[0.06] outline-none transition-all placeholder-gray-600 text-sm"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 active:scale-[0.98] disabled:opacity-50 mt-4 shadow-lg shadow-violet-600/20 text-sm"
            >
              {isPending ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-white/[0.06] text-center">
            <p className="text-gray-500 text-sm">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="text-violet-400 font-semibold hover:text-violet-300 transition-colors">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
