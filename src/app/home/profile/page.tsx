import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function ProfileRedirectPage() {
  const session = await getSession();
  
  if (!session.isLoggedIn) {
    redirect('/login');
  }

  redirect(`/home/profile/${session.userId}`);
}
