import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { createWallPost, addComment, toggleLike } from '@/app/actions/social';

export default async function HomePage() {
  const session = await getSession();
  if (!session.isLoggedIn) redirect('/login');

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user) {
    session.destroy();
    redirect('/login');
  }

  // Fetch wall posts on user's wall OR authored by user's friends (for a combined feed)
  // For simplicity, let's just fetch posts on the user's wall.
  const wallPosts = await prisma.wallPost.findMany({
    where: { wall_owner_id: session.userId },
    orderBy: { created_at: 'desc' },
    include: {
      author: true,
      comments: {
        include: { author: true },
        orderBy: { created_at: 'asc' },
      },
      likes: true,
    },
  });

  return (
    <div className="max-w-3xl mx-auto w-full px-4 py-10">
      {/* Composer Card */}
      <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-5">
          Hey, <span className="text-violet-400">{user.first_name}</span> 👋
        </h2>
        
        <form action={createWallPost} className="flex flex-col space-y-4">
          <input type="hidden" name="wall_owner_id" value={user.id} />
          <textarea
            name="content"
            required
            rows={3}
            placeholder="What's on your mind?"
            className="w-full px-4 py-3 bg-white/[0.03] border border-white/[0.06] rounded-xl focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/30 outline-none resize-none text-gray-200 placeholder-gray-600 transition-all text-sm"
          ></textarea>
          <div className="flex justify-end">
            <button type="submit" className="bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-semibold py-2 px-6 rounded-full transition-all duration-200 active:scale-95 text-sm shadow-md shadow-violet-600/20">
              Post Scrap
            </button>
          </div>
        </form>
      </div>

      {/* Feed */}
      <div className="space-y-5">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider px-1">Your Wall</h3>
        
        {wallPosts.length === 0 ? (
          <div className="text-center py-16 bg-white/[0.02] rounded-2xl border border-dashed border-white/[0.06]">
            <p className="text-gray-500">Your wall is empty. Start a conversation!</p>
          </div>
        ) : (
          wallPosts.map(post => (
            <div key={post.id} className="bg-white/[0.03] rounded-2xl border border-white/[0.06] overflow-hidden hover:border-white/[0.1] transition-all duration-200">
              {/* Post Header */}
              <div className="px-5 pt-5 pb-3 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
                  {post.author.first_name[0]}{post.author.last_name[0]}
                </div>
                <div>
                  <div className="font-semibold text-white text-sm">{post.author.first_name} {post.author.last_name}</div>
                  <div className="text-xs text-gray-500">{new Date(post.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</div>
                </div>
              </div>
              
              {/* Post Content */}
              <div className="px-5 pb-4 text-gray-300 whitespace-pre-wrap text-[15px] leading-relaxed">
                {post.content}
              </div>

              {/* Actions */}
              <div className="px-5 py-3 border-t border-white/[0.04] flex items-center">
                <form action={toggleLike}>
                  <input type="hidden" name="post_id" value={post.id} />
                  <button type="submit" className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${post.likes.some(l => l.user_id === session.userId) ? 'text-violet-400' : 'text-gray-500 hover:text-violet-400'}`}>
                    <span>👍</span> 
                    <span>Like</span>
                    {post.likes.length > 0 && (
                      <span className="bg-white/[0.06] text-gray-400 px-2 py-0.5 rounded-full text-xs ml-1">{post.likes.length}</span>
                    )}
                  </button>
                </form>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (
                <div className="bg-white/[0.02] px-5 pb-3 pt-1 border-t border-white/[0.04]">
                  {post.comments.map(comment => (
                    <div key={comment.id} className="pt-3 flex space-x-3">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-blue-500 flex-shrink-0 flex items-center justify-center text-white text-[10px] font-bold">
                        {comment.author.first_name[0]}
                      </div>
                      <div className="bg-white/[0.04] px-3.5 py-2.5 rounded-xl text-sm w-full">
                        <span className="font-semibold text-violet-300 mr-1.5">{comment.author.first_name}</span>
                        <span className="text-gray-400">{comment.content}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Comment Input */}
              <div className="px-5 py-3 border-t border-white/[0.04]">
                <form action={addComment} className="flex space-x-2">
                  <input type="hidden" name="post_id" value={post.id} />
                  <input type="text" name="content" required placeholder="Write a reply..." className="flex-grow px-3.5 py-2 bg-white/[0.03] text-gray-300 border border-white/[0.06] rounded-xl focus:ring-2 focus:ring-violet-500/30 outline-none placeholder-gray-600 transition-all text-sm" />
                  <button type="submit" className="text-violet-400 hover:text-violet-300 px-4 py-2 rounded-xl text-sm font-semibold transition-colors hover:bg-white/[0.04]">Reply</button>
                </form>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
