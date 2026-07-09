import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { toggleUserStatus } from '@/app/actions/admin';
import Link from 'next/link';
import { UserPlus, Search } from 'lucide-react';

export default async function AdminDashboardPage({ searchParams }: { searchParams: { q?: string } }) {
  const session = await getSession();
  if (!session.isLoggedIn || session.userType !== 'ADMIN') redirect('/login');

  const { q } = await searchParams;

  const users = await prisma.user.findMany({
    where: q ? {
      OR: [
        { first_name: { contains: q } },
        { last_name: { contains: q } },
        { email: { contains: q } },
        { phone_number: { contains: q } },
      ]
    } : undefined,
    orderBy: { created_at: 'desc' }
  });

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">User Directory</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all registered users in the network.</p>
        </div>
        <Link href="/signup" className="flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white px-4 py-2.5 rounded-xl font-semibold shadow-md shadow-violet-600/20 transition-all text-sm">
          <UserPlus size={16} />
          <span>Add User</span>
        </Link>
      </div>

      <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden">
        
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-white/[0.06]">
          <form className="flex max-w-md">
            <div className="relative flex-grow">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input 
                type="text" 
                name="q" 
                defaultValue={q} 
                placeholder="Search by name, email, or phone..." 
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-l-xl text-white text-sm focus:ring-2 focus:ring-violet-500/30 outline-none placeholder-gray-600 transition-all"
              />
            </div>
            <button type="submit" className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white px-5 py-2.5 rounded-r-xl font-semibold hover:from-violet-500 hover:to-cyan-400 text-sm transition-all">Search</button>
          </form>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="border-b border-white/[0.06]">
              <tr className="text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Phone</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Joined</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4 font-semibold text-white">
                    {user.first_name} {user.last_name}
                  </td>
                  <td className="px-6 py-4 text-gray-400">{user.email}</td>
                  <td className="px-6 py-4 text-gray-400">{user.phone_number}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${user.user_type === 'ADMIN' ? 'bg-violet-500/15 text-violet-300 border border-violet-500/20' : 'bg-white/[0.04] text-gray-400 border border-white/[0.06]'}`}>
                      {user.user_type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${user.is_active ? 'bg-green-500/15 text-green-400 border border-green-500/20' : 'bg-red-500/15 text-red-400 border border-red-500/20'}`}>
                      {user.is_active ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {user.id !== session.userId && (
                      <form action={toggleUserStatus}>
                        <input type="hidden" name="user_id" value={user.id} />
                        <input type="hidden" name="current_status" value={user.is_active.toString()} />
                        <button className={`font-semibold px-3 py-1.5 rounded-lg text-xs transition-colors ${user.is_active ? 'text-red-400 hover:bg-red-500/10 border border-red-500/15' : 'text-green-400 hover:bg-green-500/10 border border-green-500/15'}`}>
                          {user.is_active ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {users.length === 0 && (
            <div className="text-center py-12 text-gray-500 text-sm">
              No users found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
