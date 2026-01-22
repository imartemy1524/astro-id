import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import * as bcrypt from 'bcrypt'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@astroid.local' },
    update: {},
    create: {
      email: 'admin@astroid.local',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  })
  console.log('Created admin user:', admin.email)

  // Create organizer
  const organizerPassword = await bcrypt.hash('organizer123', 10)
  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@astroid.local' },
    update: {},
    create: {
      email: 'organizer@astroid.local',
      passwordHash: organizerPassword,
      firstName: 'Олена',
      lastName: 'Коваленко',
      role: 'ORGANIZER',
    },
  })
  console.log('Created organizer:', organizer.email)

  // Create jury member
  const juryPassword = await bcrypt.hash('jury123', 10)
  const jury = await prisma.user.upsert({
    where: { email: 'jury@astroid.local' },
    update: {},
    create: {
      email: 'jury@astroid.local',
      passwordHash: juryPassword,
      firstName: 'Петро',
      lastName: 'Шевченко',
      role: 'JURY',
    },
  })
  console.log('Created jury member:', jury.email)

  // Create Olympiad
  const olympiad = await prisma.olympiad.upsert({
    where: { id: 'struve-2025' },
    update: {},
    create: {
      id: 'struve-2025',
      name: 'Struve Astronomy Olympiad 2025',
      startDate: new Date('2025-03-01'),
      endDate: new Date('2025-03-15'),
    },
  })
  console.log('Created olympiad:', olympiad.name)

  // Create rounds
  const writtenRound = await prisma.round.upsert({
    where: { id: 'struve-2025-written' },
    update: {},
    create: {
      id: 'struve-2025-written',
      olympiadId: olympiad.id,
      name: 'Written Round',
      type: 'WRITTEN',
      startTime: new Date('2025-03-01T09:00:00'),
      endTime: new Date('2025-03-01T13:00:00'),
    },
  })
  console.log('Created written round')

  const onlineRound = await prisma.round.upsert({
    where: { id: 'struve-2025-online' },
    update: {},
    create: {
      id: 'struve-2025-online',
      olympiadId: olympiad.id,
      name: 'Online Round',
      type: 'ONLINE',
      startTime: new Date('2025-03-08T10:00:00'),
      endTime: new Date('2025-03-08T12:00:00'),
    },
  })
  console.log('Created online round')

  // Create tasks for written round
  const tasks = [
    { number: 1, title: 'Celestial Coordinates', maxScore: 10 },
    { number: 2, title: 'Stellar Magnitudes', maxScore: 15 },
    { number: 3, title: 'Orbital Mechanics', maxScore: 20 },
    { number: 4, title: 'Observational Astronomy', maxScore: 15 },
  ]

  for (const taskData of tasks) {
    await prisma.task.upsert({
      where: {
        roundId_number: {
          roundId: writtenRound.id,
          number: taskData.number,
        },
      },
      update: {},
      create: {
        roundId: writtenRound.id,
        ...taskData,
      },
    })
  }
  console.log('Created', tasks.length, 'tasks')

  // Create venue
  const venue = await prisma.venue.upsert({
    where: { id: 'kyiv-main' },
    update: {},
    create: {
      id: 'kyiv-main',
      olympiadId: olympiad.id,
      name: 'Kyiv Main Venue',
      address: 'Kyiv, Ukraine',
      timezone: 'Europe/Kyiv',
      organizerId: organizer.id,
    },
  })
  console.log('Created venue:', venue.name)

  // Create sample participants
  const participants = [
    { firstName: 'Анна', lastName: 'Мельник', grade: 9 },
    { firstName: 'Іван', lastName: 'Бондаренко', grade: 10 },
    { firstName: 'Марія', lastName: 'Савченко', grade: 11 },
    { firstName: 'Олексій', lastName: 'Кравченко', grade: 10 },
    { firstName: 'Софія', lastName: 'Павленко', grade: 9 },
  ]

  const participantPassword = await bcrypt.hash('participant123', 10)

  for (let i = 0; i < participants.length; i++) {
    const p = participants[i]
    const login = `struve25-${String(i + 1).padStart(3, '0')}`

    await prisma.participant.upsert({
      where: { login },
      update: {},
      create: {
        venueId: venue.id,
        firstName: p.firstName,
        lastName: p.lastName,
        grade: p.grade,
        school: 'Київський ліцей',
        login,
        passwordHash: participantPassword,
      },
    })
  }
  console.log('Created', participants.length, 'participants')

  console.log('\n--- Seed completed successfully ---')
  console.log('\nTest accounts:')
  console.log('  Admin:     admin@astroid.local / admin123')
  console.log('  Organizer: organizer@astroid.local / organizer123')
  console.log('  Jury:      jury@astroid.local / jury123')
  console.log('  Participant: struve25-001 / participant123')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
