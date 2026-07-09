import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function Home() {
  const session = await getSession();

  if (session.isLoggedIn) {
    if (session.userType === 'ADMIN') {
      redirect('/admin');
    } else {
      redirect('/home');
    }
  } else {
    redirect('/login');
  }
}
