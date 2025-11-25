// seed.js
import { hashPassword } from "../controller/user";
import { prisma } from "./client"

async function main() {
  console.log('Seeding threads and likes...')

  // Pertama, pastikan users ada
  const existingUsers = await prisma.users.findMany({
    select: { id: true }
  })

  const hashedPassword = await hashPassword('password');

  console.log(`Found ${existingUsers.length} existing users`)

  // Jika tidak ada users, buat dulu
  if (existingUsers.length === 0) {
    console.log('No users found, creating sample users...')
    
    const users = await prisma.users.createMany({
      data: [
        { username: 'user1', full_name: 'User One', email: 'user1@example.com', password: hashedPassword },
        { username: 'user2', full_name: 'User Two', email: 'user2@example.com', password: hashedPassword },
        { username: 'user3', full_name: 'User Three', email: 'user3@example.com', password: hashedPassword },
        { username: 'user4', full_name: 'User Four', email: 'user4@example.com', password: hashedPassword },
        { username: 'user5', full_name: 'User Five', email: 'user5@example.com', password: hashedPassword },
        { username: 'user6', full_name: 'User Six', email: 'user6@example.com', password: hashedPassword },
        { username: 'user7', full_name: 'User Seven', email: 'user7@example.com', password: hashedPassword },
        { username: 'user8', full_name: 'User Eight', email: 'user8@example.com', password: hashedPassword },
        { username: 'user9', full_name: 'User Nine', email: 'user9@example.com', password: hashedPassword },
      ],
      skipDuplicates: true
    })
    console.log(`Created ${users.count} users`)
  }

  // Ambil kembali list user yang ada
  const allUsers = await prisma.users.findMany({
    select: { id: true }
  })
  
  const userIds = allUsers.map(user => user.id)
  console.log(`Available user IDs: ${userIds.join(', ')}`)

  // Threads untuk user yang ada
  const threads = await prisma.threads.createMany({
    data: [
      // Threads untuk user id yang ada
      {
        content: 'Hari yang cerah untuk memulai hal baru! ☀️',
        image: '',
        number_of_replies: 0,
        created_by: userIds[0],
        updated_by: userIds[0]
      },
      {
        content: 'Just finished a great book about technology and innovation. Any recommendations for next read?',
        image: '',
        number_of_replies: 0,
        created_by: userIds[0],
        updated_by: userIds[0]
      },
      {
        content: 'Exploring new coffee shops in town. This latte art is amazing! 🎨☕',
        image: 'https://placehold.co/600x400?text=gambar+uji+coba',
        number_of_replies: 0,
        created_by: userIds[1],
        updated_by: userIds[1]
      },
      {
        content: 'Weekend coding session with some good music. What are you working on?',
        image: '',
        number_of_replies: 0,
        created_by: userIds[1],
        updated_by: userIds[1]
      },
      {
        content: 'Morning workout done! Consistency is key 💪',
        image: '',
        number_of_replies: 0,
        created_by: userIds[2],
        updated_by: userIds[2]
      },
      {
        content: 'Just deployed a new feature to production. Feeling accomplished! 🚀',
        image: '',
        number_of_replies: 0,
        created_by: userIds[2],
        updated_by: userIds[2]
      }
    ],
    skipDuplicates: true
  })

  console.log(`Created ${threads.count} threads`)

  // Ambil semua threads yang baru dibuat
  const allThreads = await prisma.threads.findMany({
    orderBy: { id: 'asc' }
  })

  console.log(`Found ${allThreads.length} threads to like`)

  // Create likes hanya dari user yang ada
  const likesData = []

  for (const thread of allThreads) {
    // Untuk setiap thread, buat like dari semua user yang ada
    for (const user of allUsers) {
      likesData.push({
        user_id: user.id,
        thread_id: thread.id,
        created_by: user.id,
        updated_by: user.id
      })
    }
  }

  // Create likes dengan batch
  const likes = await prisma.likes.createMany({
    data: likesData,
    skipDuplicates: true
  })

  console.log(`Created ${likes.count} likes`)

  console.log('Seeding completed!')
  console.log(`Summary:`)
  console.log(`- Users available: ${allUsers.length}`)
  console.log(`- Threads created: ${threads.count}`)
  console.log(`- Likes created: ${likes.count}`)
  console.log(`- Each thread got likes from all ${allUsers.length} users`)
}

main()
  .then(() => {
    console.log("Seeding success✅")
  })
  .catch((e) => {
    console.error(e)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })