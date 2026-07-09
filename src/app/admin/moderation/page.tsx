import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { deletePost, deleteComment, deleteTestimonial } from '@/app/actions/admin';
import Link from 'next/link';
import { MessageSquare, Quote, Trash2, FileText } from 'lucide-react';

export default async function AdminModerationPage() {
  const session = await getSession();
  if (!session.isLoggedIn || session.userType !== 'ADMIN') redirect('/login');

  const recentPosts = await prisma.wallPost.findMany({
    orderBy: { created_at: 'desc' },
    take: 20,
    include: { author: true, wall_owner: true }
  });

  const recentComments = await prisma.comment.findMany({
    orderBy: { created_at: 'desc' },
    take: 20,
    include: { author: true }
  });

  const recentTestimonials = await prisma.testimonial.findMany({
    orderBy: { created_at: 'desc' },
    take: 20,
    include: { author: true, subject: true }
  });

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Content Moderation</h1>
        <p className="text-gray-500 text-sm mt-1">Oversight of all network content. Delete inappropriate material.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Wall Posts */}
        <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.06] font-semibold text-white text-sm flex items-center space-x-2">
            <FileText size={15} className="text-violet-400" />
            <span>Wall Posts</span>
            <span className="text-xs text-gray-500 bg-white/[0.04] px-2 py-0.5 rounded-full ml-auto">{recentPosts.length}</span>
          </div>
          <div className="divide-y divide-white/[0.04] max-h-[600px] overflow-y-auto">
            {recentPosts.length === 0 ? <p className="p-5 text-sm text-gray-500">No posts found.</p> : recentPosts.map(post => (
              <div key={post.id} className="p-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="text-xs text-gray-500">
                    <Link href={`/home/profile/${post.author_id}`} className="font-semibold text-violet-400 hover:text-violet-300 transition-colors">{post.author.first_name}</Link>
                    {' → '}
                    <Link href={`/home/profile/${post.wall_owner_id}`} className="font-semibold text-violet-400 hover:text-violet-300 transition-colors">{post.wall_owner.first_name}</Link>
                  </div>
                  <form action={deletePost}>
                    <input type="hidden" name="post_id" value={post.id} />
                    <button className="text-gray-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-500/10">
                      <Trash2 size={14} />
                    </button>
                  </form>
                </div>
                <p className="text-sm text-gray-300 line-clamp-3">{post.content}</p>
                <div className="text-[10px] text-gray-600 mt-2">{new Date(post.created_at).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Comments */}
        <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.06] font-semibold text-white text-sm flex items-center space-x-2">
            <MessageSquare size={15} className="text-cyan-400" />
            <span>Comments</span>
            <span className="text-xs text-gray-500 bg-white/[0.04] px-2 py-0.5 rounded-full ml-auto">{recentComments.length}</span>
          </div>
          <div className="divide-y divide-white/[0.04] max-h-[600px] overflow-y-auto">
            {recentComments.length === 0 ? <p className="p-5 text-sm text-gray-500">No comments found.</p> : recentComments.map(comment => (
              <div key={comment.id} className="p-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="text-xs text-gray-500">
                    By <Link href={`/home/profile/${comment.author_id}`} className="font-semibold text-violet-400 hover:text-violet-300 transition-colors">{comment.author.first_name}</Link>
                  </div>
                  <form action={deleteComment}>
                    <input type="hidden" name="comment_id" value={comment.id} />
                    <button className="text-gray-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-500/10">
                      <Trash2 size={14} />
                    </button>
                  </form>
                </div>
                <p className="text-sm text-gray-300 line-clamp-3">{comment.content}</p>
                <div className="text-[10px] text-gray-600 mt-2">{new Date(comment.created_at).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.06] font-semibold text-white text-sm flex items-center space-x-2">
            <Quote size={15} className="text-pink-400" />
            <span>Testimonials</span>
            <span className="text-xs text-gray-500 bg-white/[0.04] px-2 py-0.5 rounded-full ml-auto">{recentTestimonials.length}</span>
          </div>
          <div className="divide-y divide-white/[0.04] max-h-[600px] overflow-y-auto">
            {recentTestimonials.length === 0 ? <p className="p-5 text-sm text-gray-500">No testimonials found.</p> : recentTestimonials.map(testimonial => (
              <div key={testimonial.id} className="p-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="text-xs text-gray-500">
                    <Link href={`/home/profile/${testimonial.author_id}`} className="font-semibold text-violet-400 hover:text-violet-300 transition-colors">{testimonial.author.first_name}</Link>
                    {' about '}
                    <Link href={`/home/profile/${testimonial.subject_id}`} className="font-semibold text-violet-400 hover:text-violet-300 transition-colors">{testimonial.subject.first_name}</Link>
                  </div>
                  <form action={deleteTestimonial}>
                    <input type="hidden" name="testimonial_id" value={testimonial.id} />
                    <button className="text-gray-500 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-500/10">
                      <Trash2 size={14} />
                    </button>
                  </form>
                </div>
                <p className="text-sm text-gray-300 italic line-clamp-3">&ldquo;{testimonial.content}&rdquo;</p>
                <div className="text-[10px] text-gray-600 mt-2">{new Date(testimonial.created_at).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
