'use server';

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required' };
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    return { error: "We couldn't find an account with that email. Please sign up first." };
  }

  if (!user.is_active) {
    return { error: 'This account has been deactivated. Please contact an administrator.' };
  }

  const passwordMatch = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatch) {
    return { error: 'Invalid email or password' };
  }

  const session = await getSession();
  session.userId = user.id;
  session.userType = user.user_type as 'USER' | 'ADMIN';
  session.isLoggedIn = true;
  await session.save();

  if (user.user_type === 'ADMIN') {
    redirect('/admin');
  } else {
    redirect('/home');
  }
}

export async function signup(formData: FormData) {
  const firstName = formData.get('first_name') as string;
  const lastName = formData.get('last_name') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone_number') as string;
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirm_password') as string;
  const userType = formData.get('user_type') as string;
  const adminKey = formData.get('admin_key') as string;

  // Validation
  if (!firstName || !lastName || !email || !phone || !password || !userType) {
    return { error: 'All fields are required.' };
  }

  const nameRegex = /^[A-Za-z'-]{2,50}$/;
  if (!nameRegex.test(firstName) || !nameRegex.test(lastName)) {
    return { error: 'Names must be 2-50 characters and contain only letters, hyphens, or apostrophes.' };
  }

  if (password !== confirmPassword) {
    return { error: 'Passwords do not match.' };
  }

  if (password.length < 8 || !/\d/.test(password) || !/[a-zA-Z]/.test(password)) {
    return { error: 'Password must be at least 8 characters long and contain at least one letter and one number.' };
  }

  if (userType === 'ADMIN' && adminKey !== process.env.ADMIN_SIGNUP_KEY) {
    return { error: 'Invalid encryption key. You are not authorized to register as an administrator.' };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existingUser) {
    return { error: 'An account with this email already exists.' };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      first_name: firstName,
      last_name: lastName,
      email: email.toLowerCase(),
      phone_number: phone,
      password_hash: passwordHash,
      user_type: userType,
    },
  });

  redirect('/login?registered=true');
}

export async function logout() {
  const session = await getSession();
  session.destroy();
  redirect('/login');
}
