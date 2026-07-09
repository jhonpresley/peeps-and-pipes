'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';

async function requireAdmin() {
  const session = await getSession();
  if (!session.isLoggedIn || session.userType !== 'ADMIN') {
    throw new Error('Unauthorized');
  }
}

export async function toggleUserStatus(formData: FormData) {
  await requireAdmin();
  const userId = formData.get('user_id') as string;
  const currentStatus = formData.get('current_status') === 'true';

  await prisma.user.update({
    where: { id: userId },
    data: { is_active: !currentStatus },
  });

  revalidatePath('/admin');
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  const postId = formData.get('post_id') as string;

  await prisma.wallPost.delete({
    where: { id: postId },
  });

  revalidatePath('/admin/moderation');
  revalidatePath('/home');
}

export async function deleteComment(formData: FormData) {
  await requireAdmin();
  const commentId = formData.get('comment_id') as string;

  await prisma.comment.delete({
    where: { id: commentId },
  });

  revalidatePath('/admin/moderation');
  revalidatePath('/home');
}

export async function deleteTestimonial(formData: FormData) {
  await requireAdmin();
  const testimonialId = formData.get('testimonial_id') as string;

  await prisma.testimonial.delete({
    where: { id: testimonialId },
  });

  revalidatePath('/admin/moderation');
}
