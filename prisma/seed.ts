import { PrismaClient, Board, PlanType, TutorStatus, UserRole, DemoStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { createClient } from '@supabase/supabase-js'
import { fallbackFaqs, fallbackReviews, fallbackSubjects, fallbackTutors } from '../lib/fallback-data'

// Sync a login account into Supabase Auth so seeded users can log in with email + password.
async function ensureAuthUser(email: string, password: string, role: string, name: string, phone?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return
  try {
    const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role },
      user_metadata: { name, phone },
    })
    if (error && !error.message.toLowerCase().includes('already')) {
      console.log(`   Auth user ${email}: ${error.message}`)
    }
  } catch (e) {
    console.log(`   Auth sync skipped for ${email}`)
  }
}

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // ---------- Areas ----------
  console.log('📍 Seeding areas...')
  const areas = [
    { name: 'Whitefield', slug: 'whitefield', latitude: 12.9698, longitude: 77.7500, zipCodes: ['560066', '560067'] },
    { name: 'Marathahalli', slug: 'marathahalli', latitude: 12.9591, longitude: 77.6974, zipCodes: ['560037'] },
    { name: 'Bellandur', slug: 'bellandur', latitude: 12.9259, longitude: 77.6765, zipCodes: ['560103'] },
    { name: 'Sarjapur Road', slug: 'sarjapur-road', latitude: 12.9010, longitude: 77.6890, zipCodes: ['560035', '560102'] },
    { name: 'HSR Layout', slug: 'hsr-layout', latitude: 12.9116, longitude: 77.6382, zipCodes: ['560102'] },
    { name: 'Koramangala', slug: 'koramangala', latitude: 12.9352, longitude: 77.6245, zipCodes: ['560034', '560095'] },
    { name: 'Indiranagar', slug: 'indiranagar', latitude: 12.9716, longitude: 77.6412, zipCodes: ['560038'] },
    { name: 'Jayanagar', slug: 'jayanagar', latitude: 12.9250, longitude: 77.5838, zipCodes: ['560011', '560041'] },
    { name: 'JP Nagar', slug: 'jp-nagar', latitude: 12.9079, longitude: 77.5855, zipCodes: ['560078', '560062'] },
    { name: 'Electronic City', slug: 'electronic-city', latitude: 12.8395, longitude: 77.6753, zipCodes: ['560100'] },
    { name: 'BTM Layout', slug: 'btm-layout', latitude: 12.9166, longitude: 77.6101, zipCodes: ['560076', '560029'] },
    { name: 'Hebbal', slug: 'hebbal', latitude: 13.0358, longitude: 77.5970, zipCodes: ['560024'] },
    { name: 'Yelahanka', slug: 'yelahanka', latitude: 13.1007, longitude: 77.5963, zipCodes: ['560064'] },
    { name: 'Malleshwaram', slug: 'malleshwaram', latitude: 13.0039, longitude: 77.5727, zipCodes: ['560003', '560055'] },
    { name: 'Bannerghatta Road', slug: 'bannerghatta-road', latitude: 12.8865, longitude: 77.5959, zipCodes: ['560076', '560083'] },
  ]

  for (const area of areas) {
    await prisma.area.upsert({ where: { slug: area.slug }, update: area, create: area })
  }

  // ---------- Subjects ----------
  console.log('📚 Seeding subjects...')
  const subjects = fallbackSubjects.map((s, i) => ({
    name: s.name,
    slug: s.slug,
    description: s.description,
    category: s.category,
    order: i,
    topics: [] as string[],
  }))

  await prisma.subject.deleteMany({})
  await prisma.subject.createMany({ data: subjects })

  // ---------- FAQs ----------
  console.log('❓ Seeding FAQs...')
  await prisma.fAQ.deleteMany({})
  await prisma.fAQ.createMany({
    data: fallbackFaqs.map((f, i) => ({
      question: f.question,
      answer: f.answer,
      category: 'general',
      order: i,
      published: true,
    })),
  })

  // ---------- Tutors ----------
  console.log('👨‍🏫 Seeding tutors...')
  const tutorData = [
    { name: fallbackTutors[0].name, subjects: ['Maths', 'Physics'], boards: [Board.CBSE, Board.ICSE], areas: ['Whitefield'], experience: 8, rating: 4.9, mode: 'both' },
    { name: fallbackTutors[1].name, subjects: ['Chemistry'], boards: [Board.STATE_BOARD, Board.CBSE], areas: ['Jayanagar'], experience: 6, rating: 4.8, mode: 'home' },
    { name: fallbackTutors[2].name, subjects: ['English', 'Social Science'], boards: [Board.ICSE, Board.IGCSE], areas: ['Koramangala'], experience: 5, rating: 4.9, mode: 'online' },
    { name: fallbackTutors[3].name, subjects: ['Biology'], boards: [Board.IB, Board.IGCSE], areas: ['HSR Layout'], experience: 10, rating: 5.0, mode: 'both' },
    { name: fallbackTutors[4].name, subjects: ['Accounts', 'Economics'], boards: [Board.CBSE, Board.ICSE], areas: ['Indiranagar'], experience: 7, rating: 4.8, mode: 'home' },
    { name: fallbackTutors[5].name, subjects: ['Science', 'Maths'], boards: [Board.STATE_BOARD], areas: ['Marathahalli'], experience: 12, rating: 4.9, mode: 'both' },
  ]

  const passwordHash = await bcrypt.hash('tutor123', 10)
  const tutorIds: string[] = []

  for (let i = 0; i < tutorData.length; i++) {
    const t = tutorData[i]
    const email = `tutor${i + 1}@bangaloretuitionhub.com`
    const user = await prisma.user.upsert({
      where: { email },
      update: { name: t.name, role: UserRole.TUTOR },
      create: { email, name: t.name, password: passwordHash, role: UserRole.TUTOR },
    })

    const homeArea = areas.find((a) => a.name === t.areas[0])
    const profile = await prisma.tutorProfile.upsert({
      where: { userId: user.id },
      update: {
        subjects: t.subjects,
        boards: t.boards,
        areas: t.areas,
        experience: t.experience,
        rating: t.rating,
        teachingMode: t.mode,
        latitude: homeArea?.latitude ?? null,
        longitude: homeArea?.longitude ?? null,
        availability: 'Mon-Fri 5pm-8pm, Sat 10am-1pm',
        status: TutorStatus.VERIFIED,
        backgroundVerified: true,
      },
      create: {
        userId: user.id,
        bio: `Experienced ${t.subjects.join(' and ')} tutor in ${t.areas[0]}.`,
        subjects: t.subjects,
        boards: t.boards,
        areas: t.areas,
        experience: t.experience,
        rating: t.rating,
        qualification: 'M.Sc, B.Ed',
        teachingMode: t.mode,
        latitude: homeArea?.latitude ?? null,
        longitude: homeArea?.longitude ?? null,
        serviceRadius: 12,
        availability: 'Mon-Fri 5pm-8pm, Sat 10am-1pm',
        status: TutorStatus.VERIFIED,
        backgroundVerified: true,
        totalClasses: t.experience * 40,
      },
    })
    tutorIds.push(profile.id)

    // Login account for this seed tutor (password: tutor123)
    await ensureAuthUser(email, 'tutor123', 'TUTOR', t.name)
  }

  // Optional admin login: set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create one.
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD
  if (adminEmail && adminPassword) {
    const adminHash = await bcrypt.hash(adminPassword, 10)
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: UserRole.ADMIN },
      create: { email: adminEmail, name: 'Admin', password: adminHash, role: UserRole.ADMIN },
    })
    await ensureAuthUser(adminEmail, adminPassword, 'ADMIN', 'Admin')
    console.log(`👤 Admin account ready: ${adminEmail}`)
  }

  // ---------- Reviews (featured testimonials) ----------
  console.log('⭐ Seeding reviews...')
  await prisma.review.deleteMany({ where: { featured: true } })
  await prisma.review.createMany({
    data: fallbackReviews.map((r, i) => ({
      tutorId: tutorIds[i % tutorIds.length],
      reviewerName: r.name,
      reviewerRole: r.role,
      rating: 5,
      comment: r.text,
      featured: true,
    })),
  })

  // ---------- Pricing Plans ----------
  console.log('💰 Seeding pricing plans...')
  const classes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
  const boards = [Board.CBSE, Board.ICSE, Board.IGCSE, Board.IB, Board.STATE_BOARD, Board.NIOS]
  const plans = [PlanType.FOUNDATION, PlanType.ADVANCE, PlanType.ELITE]
  const modes = ['home', 'online']
  const schedules = [
    { daysPerWeek: 3, hoursPerClass: 1 },
    { daysPerWeek: 3, hoursPerClass: 2 },
    { daysPerWeek: 5, hoursPerClass: 1 },
    { daysPerWeek: 5, hoursPerClass: 2 },
  ]
  const baseFees = {
    '1-5': { FOUNDATION: 4500, ADVANCE: 5500, ELITE: 6500 },
    '6-8': { FOUNDATION: 5500, ADVANCE: 6500, ELITE: 7500 },
    '9-10': { FOUNDATION: 6950, ADVANCE: 7000, ELITE: 9450 },
    '11-12': { FOUNDATION: 7500, ADVANCE: 8600, ELITE: 10500 },
  }

  const pricingRows: {
    class: string
    board: Board
    plan: PlanType
    mode: string
    daysPerWeek: number
    hoursPerClass: number
    baseFee: number
  }[] = []

  for (const cls of classes) {
    const n = parseInt(cls)
    const group = n >= 11 ? '11-12' : n >= 9 ? '9-10' : n >= 6 ? '6-8' : '1-5'
    for (const board of boards) {
      for (const plan of plans) {
        for (const mode of modes) {
          for (const s of schedules) {
            let multiplier = 1
            if (s.daysPerWeek === 5) multiplier *= 1.4
            if (s.hoursPerClass === 2) multiplier *= 1.5
            if (mode === 'online') multiplier *= 0.7
            pricingRows.push({
              class: cls,
              board,
              plan,
              mode,
              daysPerWeek: s.daysPerWeek,
              hoursPerClass: s.hoursPerClass,
              baseFee: Math.round(baseFees[group][plan] * multiplier),
            })
          }
        }
      }
    }
  }

  await prisma.pricingPlan.deleteMany({})
  await prisma.pricingPlan.createMany({ data: pricingRows })

  // ---------- Demo parent: student, enquiries, booking, classes, payments ----------
  console.log('👨‍👩‍👦 Seeding demo parent data...')
  const parentEmail = 'parent1@bangaloretuitionhub.com'
  const parentHash = await bcrypt.hash('parent123', 10)
  const parentUser = await prisma.user.upsert({
    where: { email: parentEmail },
    update: { name: 'Priya Sharma', role: UserRole.PARENT },
    create: { email: parentEmail, name: 'Priya Sharma', phone: '9876543210', password: parentHash, role: UserRole.PARENT },
  })
  // Parents do not have login accounts. This parent row only holds sample enquiry data.
  await prisma.user.upsert({
    where: { email: parentEmail },
    update: {},
    create: {
      email: parentEmail,
      password: parentHash,
      name: 'Priya Sharma',
      phone: '9876543210',
      role: 'PARENT',
    },
  })

  const parentProfile = await prisma.parentProfile.upsert({
    where: { userId: parentUser.id },
    update: {},
    create: {
      userId: parentUser.id,
      area: 'Whitefield',
      city: 'Bangalore',
      pincode: '560066',
      latitude: 12.9698,
      longitude: 77.75,
    },
  })

  const student = await prisma.student.upsert({
    where: { id: 'seed-student-1' },
    update: {},
    create: {
      id: 'seed-student-1',
      parentId: parentProfile.id,
      name: 'Aarav Sharma',
      class: '10',
      board: Board.CBSE,
      subjects: ['Mathematics Tuition', 'Science Tuition'],
    },
  })

  const day = 86400000
  const dateOnly = (offset: number) => new Date(new Date(Date.now() + offset * day).toISOString().split('T')[0])

  // Enquiry 1: demo completed, ready for the parent to confirm and book a plan.
  const enquiry1 = await prisma.enquiry.upsert({
    where: { id: 'seed-enquiry-1' },
    update: { status: 'matched' },
    create: {
      id: 'seed-enquiry-1',
      parentId: parentProfile.id,
      studentId: student.id,
      class: '10',
      board: Board.CBSE,
      subjects: ['Mathematics Tuition'],
      area: 'Whitefield',
      preferredDays: ['Monday', 'Wednesday', 'Friday'],
      preferredTime: '5pm-7pm',
      mode: 'home',
      status: 'matched',
      notes: 'Needs help with algebra and geometry.',
    },
  })
  await prisma.enquiryTutorMatch.upsert({
    where: { enquiryId_tutorId: { enquiryId: enquiry1.id, tutorId: tutorIds[0] } },
    update: {},
    create: {
      enquiryId: enquiry1.id,
      tutorId: tutorIds[0],
      demoStatus: DemoStatus.COMPLETED,
      demoDate: dateOnly(-2),
      demoTime: '5:00 PM',
      demoNotes: 'Demo class done. Parent is happy with the teaching.',
    },
  })

  // Enquiry 2: open, so the admin can try tutor matching.
  await prisma.enquiry.upsert({
    where: { id: 'seed-enquiry-2' },
    update: { status: 'open' },
    create: {
      id: 'seed-enquiry-2',
      parentId: parentProfile.id,
      studentId: student.id,
      class: '10',
      board: Board.ICSE,
      subjects: ['Science Tuition', 'Chemistry Tuition'],
      area: 'Indiranagar',
      preferredDays: ['Tuesday', 'Thursday'],
      preferredTime: '6pm-7pm',
      mode: 'home',
      status: 'open',
      notes: 'Looking for a Chemistry tutor near Indiranagar.',
    },
  })

  // Active booking with classes and payments.
  await prisma.booking.upsert({
    where: { id: 'seed-booking-1' },
    update: {},
    create: {
      id: 'seed-booking-1',
      parentId: parentProfile.id,
      studentId: student.id,
      tutorId: tutorIds[0],
      plan: PlanType.ADVANCE,
      subjects: ['Mathematics Tuition'],
      daysPerWeek: 3,
      hoursPerClass: 1,
      monthlyFee: 7000,
      startDate: dateOnly(-21),
      status: 'active',
      mode: 'home',
    },
  })

  const classSeed = [
    { offset: -16, status: 'completed', topics: ['Quadratic equations'], notes: 'Good progress. Needs practice on word problems.' },
    { offset: -14, status: 'completed', topics: ['Arithmetic progression'], notes: 'Solved 15 questions in class.' },
    { offset: -9, status: 'completed', topics: ['Coordinate geometry'], notes: 'Clear on distance formula.' },
    { offset: -7, status: 'completed', topics: ['Trigonometry basics'], notes: 'Revise sin/cos values at home.' },
    { offset: 1, status: 'scheduled', topics: [], notes: null },
    { offset: 3, status: 'scheduled', topics: [], notes: null },
    { offset: 5, status: 'scheduled', topics: [], notes: null },
    { offset: 8, status: 'scheduled', topics: [], notes: null },
    { offset: 10, status: 'scheduled', topics: [], notes: null },
    { offset: 12, status: 'scheduled', topics: [], notes: null },
  ]

  for (let i = 0; i < classSeed.length; i++) {
    const c = classSeed[i]
    await prisma.class.upsert({
      where: { id: `seed-class-${i + 1}` },
      update: {},
      create: {
        id: `seed-class-${i + 1}`,
        bookingId: 'seed-booking-1',
        studentId: student.id,
        tutorId: tutorIds[0],
        date: dateOnly(c.offset),
        startTime: '17:00',
        endTime: '18:00',
        subject: 'Mathematics Tuition',
        status: c.status,
        topics: c.topics,
        notes: c.notes,
      },
    })
  }

  const now = new Date()
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonth = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`

  await prisma.payment.upsert({
    where: { id: 'seed-payment-1' },
    update: {},
    create: {
      id: 'seed-payment-1',
      bookingId: 'seed-booking-1',
      amount: 7000,
      month: lastMonth,
      status: 'paid',
      paymentMethod: 'UPI',
      transactionId: 'SEEDPAY0001',
      paidAt: new Date(now.getFullYear(), now.getMonth() - 1, 5),
    },
  })
  await prisma.payment.upsert({
    where: { id: 'seed-payment-2' },
    update: {},
    create: {
      id: 'seed-payment-2',
      bookingId: 'seed-booking-1',
      amount: 7000,
      month: thisMonth,
      status: 'pending',
    },
  })

  console.log('✅ Seed completed successfully!')
  console.log(`   Areas: ${areas.length}, Subjects: ${subjects.length}, FAQs: ${fallbackFaqs.length}, Tutors: ${tutorIds.length}, Reviews: ${fallbackReviews.length}, Pricing plans: ${pricingRows.length}`)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
