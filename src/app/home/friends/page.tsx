import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { acceptFriendRequest, removeFriend, sendFriendRequest } from '@/app/actions/friends';
import { Search, UserPlus, UserCheck, Clock, MessageCircle, X } from 'lucide-react';

export default async function FriendsPage({ searchParams }: { searchParams: { q?: string } }) {
  const session = await getSession();
  if (!session.isLoggedIn) redirect('/login');

  const { q } = await searchParams;

  // Search logic
  let searchResults: any[] = [];
  if (q) {
    searchResults = await prisma.user.findMany({
      where: {
        is_active: true,
        id: { not: session.userId },
        OR: [
          { first_name: { contains: q } },
          { last_name: { contains: q } },
          { email: { contains: q } }
        ]
      },
      take: 20
    });
  }

  // Fetch friendships
  const friendships = await prisma.friendship.findMany({
    where: {
      OR: [
        { requester_id: session.userId },
        { addressee_id: session.userId }
      ]
    },
    include: {
      requester: true,
      addressee: true,
    }
  });

  const pendingIncoming = friendships.filter(f => f.addressee_id === session.userId && f.status === 'PENDING');
  const pendingOutgoing = friendships.filter(f => f.requester_id === session.userId && f.status === 'PENDING');
  const acceptedFriends = friendships.filter(f => f.status === 'ACCEPTED');

  return (
    <div className="max-w-6xl mx-auto w-full px-4 py-10 flex flex-col md:flex-row gap-6">
      
      {/* Left Column - My Friends & Requests */}
      <div className="w-full md:w-2/3 space-y-6">
        
        {/* Pending Incoming */}
        {pendingIncoming.length > 0 && (
          <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-yellow-500/20 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-yellow-500/10 font-semibold text-yellow-300/80 text-sm flex items-center space-x-2">
              <Clock size={15} />
              <span>Friend Requests ({pendingIncoming.length})</span>
            </div>
            <div className="p-4 space-y-3">
              {pendingIncoming.map(req => (
                <div key={req.id} className="flex items-center justify-between bg-white/[0.02] p-3 border border-white/[0.04] rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center font-bold text-white text-sm">
                      {req.requester.first_name[0]}{req.requester.last_name[0]}
                    </div>
                    <Link href={`/home/profile/${req.requester.id}`} className="font-semibold text-white text-sm hover:text-violet-300 transition-colors">
                      {req.requester.first_name} {req.requester.last_name}
                    </Link>
                  </div>
                  <div className="flex space-x-2">
                    <form action={acceptFriendRequest}>
                      <input type="hidden" name="friendship_id" value={req.id} />
                      <button className="bg-green-500/15 hover:bg-green-500/25 text-green-400 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border border-green-500/20">Accept</button>
                    </form>
                    <form action={removeFriend}>
                      <input type="hidden" name="friendship_id" value={req.id} />
                      <button className="bg-white/[0.04] hover:bg-white/[0.08] text-gray-400 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border border-white/[0.06]">Decline</button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Accepted Friends */}
        <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.06] font-semibold text-white text-sm flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <UserCheck size={15} className="text-violet-400" />
              <span>My Friends</span>
            </div>
            <span className="text-xs text-gray-500 bg-white/[0.04] px-2.5 py-1 rounded-full">{acceptedFriends.length}</span>
          </div>
          <div className="p-4">
            {acceptedFriends.length === 0 ? (
              <p className="text-gray-500 text-center py-8 text-sm">You have no friends yet. Search for someone to add!</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {acceptedFriends.map(f => {
                  const friend = f.requester_id === session.userId ? f.addressee : f.requester;
                  return (
                    <div key={f.id} className="flex items-center space-x-3 p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl hover:border-white/[0.08] transition-colors">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
                        {friend.first_name[0]}{friend.last_name[0]}
                      </div>
                      <div className="flex-grow min-w-0">
                        <Link href={`/home/profile/${friend.id}`} className="font-semibold text-white text-sm hover:text-violet-300 transition-colors block truncate">
                          {friend.first_name} {friend.last_name}
                        </Link>
                        <div className="flex space-x-2 mt-1.5">
                          <Link href={`/home/messages/${friend.id}`} className="text-violet-400 hover:text-violet-300 text-[11px] font-semibold flex items-center space-x-1 transition-colors">
                            <MessageCircle size={12} />
                            <span>Message</span>
                          </Link>
                          <form action={removeFriend}>
                            <input type="hidden" name="friendship_id" value={f.id} />
                            <button className="text-gray-500 hover:text-red-400 text-[11px] font-semibold flex items-center space-x-1 transition-colors">
                              <X size={12} />
                              <span>Remove</span>
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Right Column - Search & Outgoing */}
      <div className="w-full md:w-1/3 space-y-6">
        
        {/* Search */}
        <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.06] font-semibold text-white text-sm flex items-center space-x-2">
            <Search size={15} className="text-cyan-400" />
            <span>Find Friends</span>
          </div>
          <div className="p-4">
            <form className="flex space-x-2 mb-4">
              <input type="text" name="q" defaultValue={q} placeholder="Name or email..." className="flex-1 px-3.5 py-2 bg-white/[0.03] border border-white/[0.06] rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-violet-500/30 placeholder-gray-600 transition-all" />
              <button type="submit" className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:from-violet-500 hover:to-cyan-400 transition-all">Search</button>
            </form>
            
            {q && (
              <div className="space-y-2">
                <p className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mb-2">Results</p>
                {searchResults.length === 0 ? (
                  <p className="text-sm text-gray-500">No users found.</p>
                ) : (
                  searchResults.map(u => {
                    const existingFriendship = friendships.find(f => 
                      (f.requester_id === u.id && f.addressee_id === session.userId) ||
                      (f.addressee_id === u.id && f.requester_id === session.userId)
                    );
                    
                    return (
                      <div key={u.id} className="flex items-center justify-between p-2.5 bg-white/[0.02] border border-white/[0.04] rounded-xl">
                        <Link href={`/home/profile/${u.id}`} className="text-sm font-semibold text-white hover:text-violet-300 truncate mr-2 transition-colors">
                          {u.first_name} {u.last_name}
                        </Link>
                        
                        {!existingFriendship ? (
                          <form action={sendFriendRequest}>
                            <input type="hidden" name="addressee_id" value={u.id} />
                            <button className="text-xs bg-green-500/15 text-green-400 hover:bg-green-500/25 px-2.5 py-1 rounded-lg font-semibold flex items-center space-x-1 transition-colors border border-green-500/20">
                              <UserPlus size={12} />
                              <span>Add</span>
                            </button>
                          </form>
                        ) : existingFriendship.status === 'PENDING' ? (
                          <span className="text-xs text-yellow-400/70 font-semibold flex items-center space-x-1">
                            <Clock size={12} />
                            <span>Pending</span>
                          </span>
                        ) : (
                          <span className="text-xs text-violet-400 font-semibold flex items-center space-x-1">
                            <UserCheck size={12} />
                            <span>Friends</span>
                          </span>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Pending Outgoing */}
        {pendingOutgoing.length > 0 && (
          <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden">
            <div className="px-5 py-3 border-b border-white/[0.06] font-semibold text-gray-400 text-sm flex items-center space-x-2">
              <Clock size={14} />
              <span>Sent Requests ({pendingOutgoing.length})</span>
            </div>
            <div className="p-3 space-y-1">
              {pendingOutgoing.map(req => (
                <div key={req.id} className="flex justify-between items-center text-sm px-2 py-2 rounded-lg hover:bg-white/[0.02] transition-colors">
                  <Link href={`/home/profile/${req.addressee.id}`} className="text-white hover:text-violet-300 font-medium transition-colors text-sm">
                    {req.addressee.first_name} {req.addressee.last_name}
                  </Link>
                  <form action={removeFriend}>
                    <input type="hidden" name="friendship_id" value={req.id} />
                    <button className="text-gray-500 text-xs hover:text-red-400 font-medium transition-colors">Cancel</button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
