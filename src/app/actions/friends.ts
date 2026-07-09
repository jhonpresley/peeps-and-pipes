'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';

export async function sendFriendRequest(formData: FormData) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Not logged in');

  const addresseeId = formData.get('addressee_id') as string;

  if (session.userId === addresseeId) throw new Error("Cannot add yourself");

  // Check if request already exists
  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { requester_id: session.userId, addressee_id: addresseeId },
        { requester_id: addresseeId, addressee_id: session.userId }
      ]
    }
  });

  if (!existing) {
    await prisma.friendship.create({
      data: {
        requester_id: session.userId,
        addressee_id: addresseeId,
        status: 'PENDING',
      },
    });
  }

  revalidatePath('/home/friends');
  revalidatePath(`/home/profile/${addresseeId}`);
}

export async function acceptFriendRequest(formData: FormData) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Not logged in');

  const friendshipId = formData.get('friendship_id') as string;

  await prisma.friendship.update({
    where: { id: friendshipId },
    data: { status: 'ACCEPTED' },
  });

  revalidatePath('/home/friends');
}

export async function removeFriend(formData: FormData) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Not logged in');

  const friendshipId = formData.get('friendship_id') as string;

  await prisma.friendship.delete({
    where: { id: friendshipId },
  });

  revalidatePath('/home/friends');
}
