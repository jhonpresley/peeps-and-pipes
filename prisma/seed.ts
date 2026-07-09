import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  const passwordHash = await bcrypt.hash('Password123', 10);

  // 1. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@peepsandpipes.com' },
    update: {},
    create: {
      first_name: 'System',
      last_name: 'Admin',
      email: 'admin@peepsandpipes.com',
      phone_number: '555-000-0000',
      password_hash: passwordHash,
      user_type: 'ADMIN',
    },
  });

  // 2. Create Regular Users
  const user1 = await prisma.user.upsert({
    where: { email: 'alex@example.com' },
    update: {},
    create: {
      first_name: 'Alex',
      last_name: 'Taylor',
      email: 'alex@example.com',
      phone_number: '555-111-1111',
      password_hash: passwordHash,
      user_type: 'USER',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'jordan@example.com' },
    update: {},
    create: {
      first_name: 'Jordan',
      last_name: 'Smith',
      email: 'jordan@example.com',
      phone_number: '555-222-2222',
      password_hash: passwordHash,
      user_type: 'USER',
    },
  });

  const user3 = await prisma.user.upsert({
    where: { email: 'casey@example.com' },
    update: {},
    create: {
      first_name: 'Casey',
      last_name: 'Jones',
      email: 'casey@example.com',
      phone_number: '555-333-3333',
      password_hash: passwordHash,
      user_type: 'USER',
    },
  });

  // 3. Create Friendships
  // Alex and Jordan are friends
  await prisma.friendship.upsert({
    where: {
      requester_id_addressee_id: {
        requester_id: user1.id,
        addressee_id: user2.id,
      },
    },
    update: {},
    create: {
      requester_id: user1.id,
      addressee_id: user2.id,
      status: 'ACCEPTED',
    },
  });

  // Jordan and Casey are friends
  await prisma.friendship.upsert({
    where: {
      requester_id_addressee_id: {
        requester_id: user2.id,
        addressee_id: user3.id,
      },
    },
    update: {},
    create: {
      requester_id: user2.id,
      addressee_id: user3.id,
      status: 'ACCEPTED',
    },
  });

  // 4. Create Wall Posts
  const post1 = await prisma.wallPost.create({
    data: {
      author_id: user2.id,
      wall_owner_id: user1.id,
      content: 'Hey Alex! Just dropping by to say hello on your wall.',
    },
  });

  // 5. Create Comments
  await prisma.comment.create({
    data: {
      post_id: post1.id,
      author_id: user1.id,
      content: 'Thanks Jordan! Great to see you here.',
    },
  });

  // 6. Create Testimonials
  await prisma.testimonial.create({
    data: {
      author_id: user1.id,
      subject_id: user2.id,
      content: 'Jordan is an amazing friend and always brings great energy!',
    },
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
