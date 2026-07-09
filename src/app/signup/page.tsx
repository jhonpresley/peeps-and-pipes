'use client';

import { useActionState, useState } from 'react';
import { signup } from '@/app/actions/auth';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(async (prevState: any, formData: FormData) => {
    return await signup(formData);
  }, { error: '' });

  const [userType, setUserType] = useState('USER');

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white/[0.04] backdrop-blur-2xl rounded-3xl shadow-2xl shadow-black/40 overflow-hidden flex w-full max-w-5xl border border-white/[0.08]">
        
        {/* Left Side - Form */}
        <div className="w-full md:w-3/5 p-8 lg:p-12">
          <h2 className="text-2xl font-bold text-white mb-6">Create your account</h2>
          
          <form action={formAction} className="space-y-4">
            {state?.error && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl text-sm font-medium">
                {state.error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5" htmlFor="first_name">First Name</label>
                <input type="text" id="first_name" name="first_name" required
                  className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 outline-none transition-all placeholder-gray-600 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5" htmlFor="last_name">Last Name</label>
                <input type="text" id="last_name" name="last_name" required
                  className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 outline-none transition-all placeholder-gray-600 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5" htmlFor="email">Email</label>
              <input type="email" id="email" name="email" required
                className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 outline-none transition-all placeholder-gray-600 text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5" htmlFor="phone_number">Phone Number</label>
              <input type="tel" id="phone_number" name="phone_number" required
                className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 outline-none transition-all placeholder-gray-600 text-sm" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5" htmlFor="password">Password</label>
                <input type="password" id="password" name="password" required
                  className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 outline-none transition-all placeholder-gray-600 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5" htmlFor="confirm_password">Confirm Password</label>
                <input type="password" id="confirm_password" name="confirm_password" required
                  className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 outline-none transition-all placeholder-gray-600 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Account Type</label>
              <div className="flex space-x-3">
                <label className={`flex-1 flex items-center justify-center space-x-2 cursor-pointer px-4 py-3 rounded-xl border transition-all text-sm font-medium ${userType === 'USER' ? 'bg-violet-500/15 border-violet-500/30 text-violet-300' : 'bg-white/[0.02] border-white/[0.06] text-gray-500 hover:border-white/[0.12]'}`}>
                  <input type="radio" name="user_type" value="USER" checked={userType === 'USER'} onChange={() => setUserType('USER')} className="sr-only" />
                  <span>Regular User</span>
                </label>
                <label className={`flex-1 flex items-center justify-center space-x-2 cursor-pointer px-4 py-3 rounded-xl border transition-all text-sm font-medium ${userType === 'ADMIN' ? 'bg-violet-500/15 border-violet-500/30 text-violet-300' : 'bg-white/[0.02] border-white/[0.06] text-gray-500 hover:border-white/[0.12]'}`}>
                  <input type="radio" name="user_type" value="ADMIN" checked={userType === 'ADMIN'} onChange={() => setUserType('ADMIN')} className="sr-only" />
                  <span>Administrator</span>
                </label>
              </div>
            </div>

            {userType === 'ADMIN' && (
              <div className="p-4 bg-yellow-500/5 rounded-xl border border-yellow-500/15">
                <label className="block text-sm font-medium text-yellow-300/80 mb-1.5" htmlFor="admin_key">Admin Encryption Key</label>
                <input type="password" id="admin_key" name="admin_key" required={userType === 'ADMIN'}
                  className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] text-white rounded-xl focus:ring-2 focus:ring-yellow-500/30 outline-none transition-all placeholder-gray-600 text-sm" placeholder="Required for admins" />
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 active:scale-[0.98] disabled:opacity-50 mt-4 shadow-lg shadow-violet-600/20 text-sm"
            >
              {isPending ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>

        {/* Right Side - Brand */}
        <div className="hidden md:flex flex-col justify-center items-center w-2/5 p-10 border-l border-white/[0.06] relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl" />
          
          <div className="relative z-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-violet-500/30">
              <Sparkles size={24} className="text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
              Peeps<span className="text-violet-400">&</span>Pipes
            </h1>
            <p className="text-gray-500 font-medium mb-8">Join the network.</p>
          </div>
          
          <div className="relative z-10 border-t border-white/[0.06] pt-6 w-full text-center mt-auto">
            <p className="text-gray-500 text-sm">
              Already a member?{' '}
              <Link href="/login" className="text-violet-400 font-semibold hover:text-violet-300 transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
