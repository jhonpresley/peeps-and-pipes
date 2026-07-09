'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';

export async function createWallPost(formData: FormData) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Not logged in');

  const content = formData.get('content') as string;
  const wallOwnerId = formData.get('wall_owner_id') as string || session.userId; // Default to own wall

  if (!content || content.trim() === '') throw new Error('Post cannot be empty');

  await prisma.wallPost.create({
    data: {
      content,
      author_id: session.userId,
      wall_owner_id: wallOwnerId,
    },
  });

  revalidatePath('/home');
  revalidatePath(`/home/profile/${wallOwnerId}`);
}

export async function addComment(formData: FormData) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Not logged in');

  const content = formData.get('content') as string;
  const postId = formData.get('post_id') as string;

  if (!content || content.trim() === '') throw new Error('Comment cannot be empty');

  await prisma.comment.create({
    data: {
      content,
      post_id: postId,
      author_id: session.userId,
    },
  });

  revalidatePath('/home');
}

export async function toggleLike(formData: FormData) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Not logged in');

  const postId = formData.get('post_id') as string;

  const existingLike = await prisma.like.findUnique({
    where: {
      post_id_user_id: {
        post_id: postId,
        user_id: session.userId,
      },
    },
  });

  if (existingLike) {
    await prisma.like.delete({ where: { id: existingLike.id } });
  } else {
    await prisma.like.create({
      data: {
        post_id: postId,
        user_id: session.userId,
      },
    });
  }

  revalidatePath('/home');
}

export async function leaveTestimonial(formData: FormData) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Not logged in');

  const content = formData.get('content') as string;
  const subjectId = formData.get('subject_id') as string;

  if (!content || content.trim() === '') throw new Error('Testimonial cannot be empty');

  await prisma.testimonial.create({
    data: {
      content,
      author_id: session.userId,
      subject_id: subjectId,
    },
  });

  revalidatePath(`/home/profile/${subjectId}`);
}
