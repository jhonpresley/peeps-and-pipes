import Link from 'next/link';
import { getSession } from '@/lib/session';
import { logout } from '@/app/actions/auth';
import { LogOut, Home, User, Settings, Users, Sparkles } from 'lucide-react';

export default async function Navbar() {
  const session = await getSession();

  if (!session.isLoggedIn) return null;

  const isAdmin = session.userType === 'ADMIN';

  return (
    <nav className="sticky top-0 z-50 bg-[#0d1117]/60 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_1px_0_rgba(255,255,255,0.04)]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-10">
            {/* Logo */}
            <Link href={isAdmin ? "/admin" : "/home"} className="flex items-center space-x-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:shadow-violet-500/40 transition-shadow">
                <Sparkles size={16} className="text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Peeps<span className="text-violet-400">&</span>Pipes
              </span>
            </Link>

            {/* Nav Links */}
            <div className="hidden md:flex items-center space-x-1">
              {isAdmin ? (
                <>
                  <NavLink href="/admin" icon={<Users size={16} />} label="User Directory" />
                  <NavLink href="/admin/moderation" icon={<Settings size={16} />} label="Moderation" />
                </>
              ) : (
                <>
                  <NavLink href="/home" icon={<Home size={16} />} label="Home" />
                  <NavLink href="/home/profile" icon={<User size={16} />} label="Profile" />
                  <NavLink href="/home/friends" icon={<Users size={16} />} label="Friends" />
                </>
              )}
            </div>
          </div>

          {/* Logout */}
          <form action={logout}>
            <button type="submit" className="flex items-center space-x-2 text-sm font-semibold text-gray-400 hover:text-white px-4 py-2 rounded-full hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] transition-all duration-200">
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all duration-200"
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}
