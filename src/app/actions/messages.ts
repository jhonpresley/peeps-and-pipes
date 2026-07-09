'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';

export async function sendMessage(formData: FormData) {
  const session = await getSession();
  if (!session.isLoggedIn) throw new Error('Not logged in');

  const recipientId = formData.get('recipient_id') as string;
  const content = formData.get('content') as string;

  if (!content || content.trim() === '') throw new Error('Message cannot be empty');

  // Verify friendship
  const friendship = await prisma.friendship.findFirst({
    where: {
      status: 'ACCEPTED',
      OR: [
        { requester_id: session.userId, addressee_id: recipientId },
        { requester_id: recipientId, addressee_id: session.userId }
      ]
    }
  });

  if (!friendship) throw new Error('You can only message friends');

  await prisma.message.create({
    data: {
      sender_id: session.userId,
      recipient_id: recipientId,
      content,
    }
  });

  revalidatePath(`/home/messages/${recipientId}`);
}
