import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import { leaveTestimonial, createWallPost } from '@/app/actions/social';
import Link from 'next/link';

export default async function UserProfilePage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const session = await getSession();
  
  if (!session.isLoggedIn) redirect('/login');

  const profileUser = await prisma.user.findUnique({
    where: { id },
    include: {
      testimonialsReceived: {
        include: { author: true },
        orderBy: { created_at: 'desc' },
      },
      wallPostsReceived: {
        include: { 
          author: true,
          likes: true,
          comments: { include: { author: true } }
        },
        orderBy: { created_at: 'desc' },
      }
    }
  });

  if (!profileUser || !profileUser.is_active) {
    notFound();
  }

  const isOwnProfile = session.userId === profileUser.id;

  // Check friendship status
  let friendshipStatus = null;
  if (!isOwnProfile) {
    const friendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { requester_id: session.userId, addressee_id: profileUser.id },
          { requester_id: profileUser.id, addressee_id: session.userId }
        ]
      }
    });
    friendshipStatus = friendship?.status;
  }

  return (
    <div className="max-w-5xl mx-auto w-full p-4 md:p-8 flex flex-col md:flex-row gap-6">
      
      {/* Left Column - Profile Info */}
      <div className="w-full md:w-1/3">
        <div className="bg-white rounded-lg shadow-sm border border-pink-200 overflow-hidden mb-6">
          <div className="bg-pink-100 p-6 flex justify-center border-b border-pink-200">
            <div className="w-32 h-32 rounded-lg bg-pink-300 flex items-center justify-center text-5xl font-bold text-pink-700 shadow-inner">
              {profileUser.first_name[0]}{profileUser.last_name[0]}
            </div>
          </div>
          <div className="p-6 text-center">
            <h1 className="text-2xl font-bold text-gray-800">{profileUser.first_name} {profileUser.last_name}</h1>
            <p className="text-gray-500 text-sm mb-4">Joined {new Date(profileUser.created_at).toLocaleDateString()}</p>
            
            {!isOwnProfile && (
              <div className="mt-4 flex flex-col gap-2">
                {friendshipStatus === 'ACCEPTED' ? (
                  <>
                    <div className="bg-green-100 text-green-800 py-1.5 px-3 rounded-full text-sm font-medium border border-green-200">
                      ✓ Friends
                    </div>
                    <Link href={`/home/messages/${profileUser.id}`} className="bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-bold text-sm transition">
                      Send Message
                    </Link>
                  </>
                ) : friendshipStatus === 'PENDING' ? (
                  <div className="bg-yellow-100 text-yellow-800 py-1.5 px-3 rounded-full text-sm font-medium border border-yellow-200">
                    Friend Request Pending
                  </div>
                ) : (
                  // We'll handle sending requests in the friends page for simplicity, or we can add a button here later
                  <div className="text-sm text-gray-500">Not friends</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Testimonials Section */}
        <div className="bg-white rounded-lg shadow-sm border border-yellow-200 overflow-hidden">
          <div className="bg-yellow-50 p-3 border-b border-yellow-200 font-bold text-yellow-800 flex justify-between items-center">
            <span>Testimonials ({profileUser.testimonialsReceived.length})</span>
            <span>🌟</span>
          </div>
          
          <div className="p-4 space-y-4">
            {profileUser.testimonialsReceived.map(t => (
              <div key={t.id} className="bg-yellow-50 p-3 rounded border border-yellow-100 text-sm">
                <p className="italic text-gray-700 mb-2">"{t.content}"</p>
                <div className="text-right text-xs font-bold text-yellow-700">
                  - <Link href={`/home/profile/${t.author_id}`} className="hover:underline">{t.author.first_name} {t.author.last_name}</Link>
                </div>
              </div>
            ))}
            
            {profileUser.testimonialsReceived.length === 0 && (
              <p className="text-sm text-gray-500 text-center italic">No testimonials yet.</p>
            )}
            
            {!isOwnProfile && friendshipStatus === 'ACCEPTED' && (
              <form action={leaveTestimonial} className="mt-4 pt-4 border-t border-gray-100">
                <input type="hidden" name="subject_id" value={profileUser.id} />
                <textarea name="content" required placeholder={`Write a testimonial for ${profileUser.first_name}...`} className="w-full p-2 border border-yellow-200 rounded text-sm mb-2 focus:ring-1 focus:ring-yellow-400 outline-none"></textarea>
                <button type="submit" className="w-full bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-1.5 rounded text-sm">Submit</button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Right Column - Scraps (Wall) */}
      <div className="w-full md:w-2/3">
        <div className="bg-white rounded-lg shadow-sm border border-blue-200 mb-6">
          <div className="bg-blue-50 p-4 border-b border-blue-200 font-bold text-blue-800 text-lg">
            {isOwnProfile ? 'Your Wall' : `${profileUser.first_name}'s Wall`}
          </div>
          
          {(!isOwnProfile && friendshipStatus === 'ACCEPTED') || isOwnProfile ? (
            <div className="p-4 border-b border-gray-100">
              <form action={createWallPost} className="flex flex-col space-y-2">
                <input type="hidden" name="wall_owner_id" value={profileUser.id} />
                <textarea name="content" required rows={2} placeholder="Leave a scrap..." className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-300 outline-none resize-none"></textarea>
                <div className="flex justify-end">
                  <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-1.5 px-4 rounded text-sm">Post Scrap</button>
                </div>
              </form>
            </div>
          ) : !isOwnProfile ? (
            <div className="p-4 text-center text-sm text-gray-500 bg-gray-50 border-b border-gray-100">
              You must be friends to leave a scrap.
            </div>
          ) : null}

          <div className="p-4 space-y-6">
            {profileUser.wallPostsReceived.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No scraps yet.</p>
            ) : (
              profileUser.wallPostsReceived.map(post => (
                <div key={post.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 p-3 border-b border-gray-200 flex items-center space-x-3">
                    <div className="w-8 h-8 rounded bg-blue-200 flex items-center justify-center font-bold text-blue-700 text-sm">
                      {post.author.first_name[0]}
                    </div>
                    <div>
                      <Link href={`/home/profile/${post.author_id}`} className="font-bold text-blue-800 text-sm hover:underline">
                        {post.author.first_name} {post.author.last_name}
                      </Link>
                      <div className="text-xs text-gray-500">{new Date(post.created_at).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="p-4 text-gray-800 text-sm whitespace-pre-wrap">
                    {post.content}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
    </div>
  );
}
