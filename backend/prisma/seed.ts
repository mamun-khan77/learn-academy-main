// ========================================================
// KhanAcademy E-Learning Platform - Database Seed Script
// Target: PostgreSQL via Prisma ORM
// ========================================================

import { PrismaClient, Role, UserStatus, CourseType, CourseDifficulty, CourseStatus, BatchStatus, WorkshopType, WorkshopStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting KhanAcademy database seeding process...');

  // ------------------------------------------------------
  // 1. SUPER ADMIN BOOTSTRAP
  // ------------------------------------------------------
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@khanacademy.edu.bd';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@KhanAcademy2026!';
  const adminName = process.env.ADMIN_NAME || 'Super Administrator';

  console.log(`🔐 Bootstrapping Super Admin [${adminEmail}]...`);

  // Hash password securely using bcrypt with 12 salt rounds
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: Role.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    },
    create: {
      fullName: adminName,
      email: adminEmail,
      passwordHash,
      role: Role.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    },
  });

  console.log(`✅ Super Admin ready. ID: ${superAdmin.id} (Password hashed: YES)`);

  // ------------------------------------------------------
  // 2. COURSE CATEGORIES (8 Categories)
  // ------------------------------------------------------
  console.log('📚 Seeding 8 course categories...');

  const categoryData = [
    {
      slug: 'ai',
      name: 'Artificial Intelligence',
      nameBn: 'আর্টিফিশিয়াল ইন্টেলিজেন্স',
      icon: 'Brain',
      sortOrder: 1,
      description: 'Master modern Generative AI, Machine Learning models, and prompt engineering.',
    },
    {
      slug: 'web-app',
      name: 'Web & App Development',
      nameBn: 'ওয়েব ও অ্যাপ ডেভেলপমেন্ট',
      icon: 'Code2',
      sortOrder: 2,
      description: 'Full-stack web and mobile application engineering with React, Node, and Python.',
    },
    {
      slug: 'data-science',
      name: 'Data Science & Analytics',
      nameBn: 'ডেটা সায়েন্স ও অ্যানালিটিক্স',
      icon: 'BarChart3',
      sortOrder: 3,
      description: 'Transform raw data into business intelligence using Python, Pandas, and Power BI.',
    },
    {
      slug: 'cyber-security',
      name: 'Cyber Security & Networking',
      nameBn: 'সাইবার সিকিউরিটি ও নেটওয়ার্কিং',
      icon: 'ShieldCheck',
      sortOrder: 4,
      description: 'Defend systems and networks with certified ethical hacking and security audits.',
    },
    {
      slug: 'ui-ux',
      name: 'UI/UX Design',
      nameBn: 'UI/UX ডিজাইন',
      icon: 'PenTool',
      sortOrder: 5,
      description: 'User-centric product design, wireframing, and interactive prototyping in Figma.',
    },
    {
      slug: 'digital-marketing',
      name: 'Digital Marketing',
      nameBn: 'ডিজিটাল মার্কেটিং',
      icon: 'Megaphone',
      sortOrder: 6,
      description: 'Drive measurable business growth via Meta Ads, Google Ads, and technical SEO.',
    },
    {
      slug: 'business',
      name: 'Business & Entrepreneurship',
      nameBn: 'বিজনেস ও এন্ট্রেপ্রেনিউরশিপ',
      icon: 'Briefcase',
      sortOrder: 7,
      description: 'Practical playbooks for freelancing, startup launching, and client acquisition.',
    },
    {
      slug: 'programming',
      name: 'Programming & Software Engineering',
      nameBn: 'প্রোগ্রামিং ও সফটওয়্যার ইঞ্জিনিয়ারিং',
      icon: 'Terminal',
      sortOrder: 8,
      description: 'Core problem-solving, algorithms in C++, and foundational Python programming.',
    },
  ];

  const categoriesMap = new Map<string, string>();

  for (const cat of categoryData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoriesMap.set(cat.slug, saved.id);
  }
  console.log(`✅ ${categoriesMap.size} categories seeded.`);

  // ------------------------------------------------------
  // 3. INSTRUCTORS (6 Mentors)
  // ------------------------------------------------------
  console.log('👨‍🏫 Seeding 6 industry instructors (Demo Profiles)...');

  const instructorData = [
    {
      name: 'Rahat Hossain',
      nameBn: 'রাহাত হোসেন',
      designation: 'Senior Machine Learning Engineer',
      designationBn: 'সিনিয়র মেশিন লার্নিং ইঞ্জিনিয়ার',
      expertise: ['Machine Learning', 'Generative AI', 'Python'],
      biography: 'Builds production AI systems for over a decade and teaches students to ship models that work in the real world.',
      biographyBn: 'দশ বছরের বেশি সময় ধরে এআই সিস্টেম তৈরি করছেন। প্রোডাকশন-গ্রেড মডেল নিয়ে কাজ করার অভিজ্ঞতা শেয়ার করেন।',
      profileImage: 'https://images.pexels.com/photos/7752811/pexels-photo-7752811.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      sortOrder: 1,
    },
    {
      name: 'Nusrat Jahan',
      nameBn: 'নুসরাত জাহান',
      designation: 'Full-Stack Web Developer',
      designationBn: 'ফুল-স্ট্যাক ওয়েব ডেভেলপার',
      expertise: ['React', 'Django', 'PostgreSQL', 'TypeScript'],
      biography: 'Full-stack engineer who has shipped products for startups and enterprises. Focuses on project-based learning from day one.',
      biographyBn: 'স্টার্টআপ ও এন্টারপ্রাইজ প্রজেক্টে ফুল-স্ট্যাক ডেভেলপার হিসেবে কাজ করেছেন। ছাত্রদের প্রথম দিন থেকেই প্রজেক্ট বানাতে শেখান।',
      profileImage: 'https://images.pexels.com/photos/16160809/pexels-photo-16160809.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      sortOrder: 2,
    },
    {
      name: 'Tanvir Ahmed',
      nameBn: 'তানভীর আহমেদ',
      designation: 'Senior Data Scientist',
      designationBn: 'সিনিয়র ডেটা সায়েন্টিস্ট',
      expertise: ['Python', 'Statistics', 'Power BI', 'C++'],
      biography: 'Turns messy business data into clear decisions. Experienced across e-commerce and fintech teams.',
      biographyBn: 'ই-কমার্স ও ফিনটেক প্রতিষ্ঠানে ডেটা দিয়ে ব্যবসায়িক সিদ্ধান্ত নেওয়ার কাজে অভিজ্ঞ।',
      profileImage: 'https://images.pexels.com/photos/14950779/pexels-photo-14950779.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      sortOrder: 3,
    },
    {
      name: 'Farhana Akter',
      nameBn: 'ফারহানা আক্তার',
      designation: 'Cyber Security Specialist',
      designationBn: 'সাইবার সিকিউরিটি স্পেশালিস্ট',
      expertise: ['Ethical Hacking', 'Network Security', 'Penetration Testing'],
      biography: 'Certified ethical hacker with security audit experience in banking and telecom.',
      biographyBn: 'সার্টিফায়েড এথিক্যাল হ্যাকার। ব্যাংক ও টেলিকম খাতে নিরাপত্তা অডিটের অভিজ্ঞতা রয়েছে।',
      profileImage: 'https://images.pexels.com/photos/6497114/pexels-photo-6497114.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      sortOrder: 4,
    },
    {
      name: 'Imran Chowdhury',
      nameBn: 'ইমরান চৌধুরী',
      designation: 'Product Designer & UX Researcher',
      designationBn: 'প্রোডাক্ট ডিজাইনার',
      expertise: ['UI Design', 'Figma', 'User Research', 'Design Systems'],
      biography: 'Designs mobile banking and e-learning products with a strong focus on user research.',
      biographyBn: 'মোবাইল ব্যাংকিং ও ই-লার্নিং অ্যাপের ডিজাইন টিমে কাজ করেছেন। ব্যবহারকারী-কেন্দ্রিক ডিজাইন শেখান।',
      profileImage: 'https://images.pexels.com/photos/804009/pexels-photo-804009.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      sortOrder: 5,
    },
    {
      name: 'Sadia Rahman',
      nameBn: 'সাদিয়া রহমান',
      designation: 'Digital Marketing Strategist',
      designationBn: 'ডিজিটাল মার্কেটিং স্ট্র্যাটেজিস্ট',
      expertise: ['Meta Ads', 'SEO', 'Growth Hacking', 'Content Strategy'],
      biography: 'Runs paid and organic growth campaigns for consumer brands across Bangladesh.',
      biographyBn: 'বাংলাদেশের বিভিন্ন ব্র্যান্ডের ডিজিটাল মার্কেটিং ক্যাম্পেইন পরিচালনা করেছেন।',
      profileImage: 'https://images.pexels.com/photos/10850674/pexels-photo-10850674.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      sortOrder: 6,
    },
  ];

  const instructorsMap = new Map<string, string>();

  for (const inst of instructorData) {
    const existing = await prisma.instructor.findFirst({ where: { name: inst.name } });
    if (existing) {
      await prisma.instructor.update({ where: { id: existing.id }, data: inst });
      instructorsMap.set(inst.name, existing.id);
    } else {
      const created = await prisma.instructor.create({ data: inst });
      instructorsMap.set(inst.name, created.id);
    }
  }
  console.log(`✅ ${instructorsMap.size} instructors seeded.`);

  // ------------------------------------------------------
  // 4. COURSES & BATCHES (12 Courses)
  // ------------------------------------------------------
  console.log('💻 Seeding 12 courses with Bangladeshi BDT pricing...');

  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;

  const coursesData = [
    {
      slug: 'generative-ai-prompt-engineering',
      title: 'Generative AI & Prompt Engineering',
      titleBn: 'জেনারেটিভ এআই ও প্রম্পট ইঞ্জিনিয়ারিং',
      subtitle: 'Use ChatGPT and modern AI tools to work faster',
      subtitleBn: 'ChatGPT ও অন্যান্য এআই টুল দিয়ে কাজ দ্রুত করুন',
      description: 'A complete course from prompt writing to using AI for content, code, and research. Learn production workflows.',
      descriptionBn: 'প্রম্পট লেখা থেকে শুরু করে এআই দিয়ে কনটেন্ট, কোড ও গবেষণার কাজ সহজ করার পূর্ণাঙ্গ কোর্স।',
      categorySlug: 'ai',
      instructorName: 'Rahat Hossain',
      thumbnail: 'https://images.pexels.com/photos/2599244/pexels-photo-2599244.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.LIVE,
      difficulty: CourseDifficulty.BEGINNER,
      price: 6000.0,
      discountPrice: 3500.0,
      discountPercentage: 42,
      offerEndsAt: new Date(now.getTime() + 3 * dayMs),
      rating: 4.8,
      totalRatings: 180,
      enrolledCount: 2400,
      availableSeats: 18,
      duration: 24,
      isFeatured: true,
      isPopular: true,
      status: CourseStatus.PUBLISHED,
      batches: [
        {
          batchNumber: 12,
          batchName: 'Batch 12 (Weekend Evening)',
          classSchedule: 'Friday & Saturday',
          classTime: '8:00 PM - 10:00 PM',
          totalSeats: 30,
          availableSeats: 18,
          status: BatchStatus.UPCOMING,
          startDate: new Date(now.getTime() + 7 * dayMs),
        },
      ],
    },
    {
      slug: 'machine-learning-foundations',
      title: 'Machine Learning Foundations',
      titleBn: 'মেশিন লার্নিং ফাউন্ডেশন',
      subtitle: 'Build your first machine learning models',
      subtitleBn: 'প্রথম মেশিন লার্নিং মডেল নিজে বানান',
      description: 'Regression, classification, and model evaluation with hands-on projects.',
      descriptionBn: 'রিগ্রেশন, ক্লাসিফিকেশন ও মডেল মূল্যায়নের বাস্তব প্রজেক্টসহ কোর্স।',
      categorySlug: 'ai',
      instructorName: 'Rahat Hossain',
      thumbnail: 'https://images.pexels.com/photos/8566470/pexels-photo-8566470.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.LIVE,
      difficulty: CourseDifficulty.INTERMEDIATE,
      price: 12000.0,
      discountPrice: 8500.0,
      discountPercentage: 29,
      rating: 4.7,
      totalRatings: 94,
      enrolledCount: 1800,
      availableSeats: 9,
      duration: 40,
      isFeatured: false,
      isPopular: false,
      status: CourseStatus.PUBLISHED,
      batches: [
        {
          batchNumber: 4,
          batchName: 'Batch 4 (Weekday)',
          classSchedule: 'Sun, Tue, Thu',
          classTime: '9:00 PM - 10:30 PM',
          totalSeats: 25,
          availableSeats: 9,
          status: BatchStatus.UPCOMING,
          startDate: new Date(now.getTime() + 14 * dayMs),
        },
      ],
    },
    {
      slug: 'full-stack-web-development',
      title: 'Full-Stack Web Development',
      titleBn: 'ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট',
      subtitle: 'Go from zero to a complete web application',
      subtitleBn: 'শূন্য থেকে পূর্ণাঙ্গ ওয়েব অ্যাপ বানানো শিখুন',
      description: 'Build a production-ready web app with HTML, React, Django, and a real database.',
      descriptionBn: 'HTML, React এবং Django দিয়ে ডেটাবেসসহ একটি প্রোডাকশন-রেডি ওয়েব অ্যাপ তৈরি।',
      categorySlug: 'web-app',
      instructorName: 'Nusrat Jahan',
      thumbnail: 'https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.LIVE,
      difficulty: CourseDifficulty.BEGINNER,
      price: 15000.0,
      discountPrice: 9900.0,
      discountPercentage: 34,
      offerEndsAt: new Date(now.getTime() + 5 * dayMs),
      rating: 4.9,
      totalRatings: 320,
      enrolledCount: 3200,
      availableSeats: 22,
      duration: 60,
      isFeatured: true,
      isPopular: true,
      status: CourseStatus.PUBLISHED,
      batches: [
        {
          batchNumber: 7,
          batchName: 'Batch 7 (Evening)',
          classSchedule: 'Mon, Wed, Fri',
          classTime: '8:00 PM - 10:00 PM',
          totalSeats: 35,
          availableSeats: 22,
          status: BatchStatus.UPCOMING,
          startDate: new Date(now.getTime() + 3 * dayMs),
        },
      ],
    },
    {
      slug: 'mobile-app-react-native',
      title: 'Mobile App Development with React Native',
      titleBn: 'React Native দিয়ে মোবাইল অ্যাপ',
      subtitle: 'One codebase for both Android and iOS apps',
      subtitleBn: 'একই কোডে Android ও iOS অ্যাপ',
      description: 'Build real mobile apps and learn how to publish them to Play Store and App Store.',
      descriptionBn: 'রিয়েল-ওয়ার্ল্ড মোবাইল অ্যাপ বানিয়ে Play Store ও App Store-এ প্রকাশের প্রক্রিয়া।',
      categorySlug: 'web-app',
      instructorName: 'Nusrat Jahan',
      thumbnail: 'https://images.pexels.com/photos/574077/pexels-photo-574077.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.RECORDED,
      difficulty: CourseDifficulty.INTERMEDIATE,
      price: 12000.0,
      discountPrice: 9000.0,
      discountPercentage: 25,
      rating: 4.6,
      totalRatings: 80,
      enrolledCount: 960,
      availableSeats: 0,
      duration: 36,
      isFeatured: false,
      isPopular: false,
      status: CourseStatus.PUBLISHED,
      batches: [],
    },
    {
      slug: 'data-analysis-with-python',
      title: 'Data Analysis with Python',
      titleBn: 'Python দিয়ে ডেটা অ্যানালাইসিস',
      subtitle: 'Move from Excel to Python and make data-driven decisions',
      subtitleBn: 'Excel থেকে Python-এ যান, ডেটা থেকে সিদ্ধান্ত নিন',
      description: 'Analyse real business data with Pandas, NumPy, and charts.',
      descriptionBn: 'Pandas, NumPy ও চার্ট দিয়ে বাস্তব ব্যবসায়িক ডেটা বিশ্লেষণ।',
      categorySlug: 'data-science',
      instructorName: 'Tanvir Ahmed',
      thumbnail: 'https://images.pexels.com/photos/4604639/pexels-photo-4604639.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.LIVE,
      difficulty: CourseDifficulty.BEGINNER,
      price: 8000.0,
      discountPrice: 5500.0,
      discountPercentage: 31,
      rating: 4.7,
      totalRatings: 140,
      enrolledCount: 2100,
      availableSeats: 15,
      duration: 30,
      isFeatured: true,
      isPopular: true,
      status: CourseStatus.PUBLISHED,
      batches: [
        {
          batchNumber: 9,
          batchName: 'Batch 9 (Weekend)',
          classSchedule: 'Saturday & Sunday',
          classTime: '7:30 PM - 9:30 PM',
          totalSeats: 30,
          availableSeats: 15,
          status: BatchStatus.UPCOMING,
          startDate: new Date(now.getTime() + 10 * dayMs),
        },
      ],
    },
    {
      slug: 'power-bi-data-visualization',
      title: 'Power BI & Data Visualization',
      titleBn: 'Power BI ও ডেটা ভিজ্যুয়ালাইজেশন',
      subtitle: 'Build dashboards that management actually uses',
      subtitleBn: 'ড্যাশবোর্ড বানিয়ে ম্যানেজমেন্টকে রিপোর্ট দিন',
      description: 'A recorded course on building interactive dashboards with Power BI.',
      descriptionBn: 'Power BI দিয়ে ইন্টারেক্টিভ ড্যাশবোর্ড তৈরির রেকর্ডেড কোর্স।',
      categorySlug: 'data-science',
      instructorName: 'Tanvir Ahmed',
      thumbnail: 'https://images.pexels.com/photos/3861957/pexels-photo-3861957.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.CRASH_COURSE,
      difficulty: CourseDifficulty.BEGINNER,
      price: 4000.0,
      discountPrice: 2500.0,
      discountPercentage: 38,
      rating: 4.5,
      totalRatings: 67,
      enrolledCount: 1450,
      availableSeats: 0,
      duration: 12,
      isCrashCourse: true,
      status: CourseStatus.PUBLISHED,
      batches: [],
    },
    {
      slug: 'ethical-hacking-network-security',
      title: 'Ethical Hacking & Network Security',
      titleBn: 'এথিক্যাল হ্যাকিং ও নেটওয়ার্ক সিকিউরিটি',
      subtitle: 'Understand attacks and build defences',
      subtitleBn: 'আক্রমণ বুঝে প্রতিরোধ গড়ে তুলুন',
      description: 'Find network and web weaknesses through authorised penetration testing.',
      descriptionBn: 'বৈধ পেনেট্রেশন টেস্টিংয়ের মাধ্যমে নেটওয়ার্ক ও ওয়েব নিরাপত্তা দুর্বলতা খুঁজে বের করা।',
      categorySlug: 'cyber-security',
      instructorName: 'Farhana Akter',
      thumbnail: 'https://images.pexels.com/photos/6466141/pexels-photo-6466141.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.LIVE,
      difficulty: CourseDifficulty.ADVANCED,
      price: 14000.0,
      discountPrice: 10500.0,
      discountPercentage: 25,
      offerEndsAt: new Date(now.getTime() + 2 * dayMs),
      rating: 4.8,
      totalRatings: 110,
      enrolledCount: 1200,
      availableSeats: 6,
      duration: 48,
      isFeatured: true,
      status: CourseStatus.PUBLISHED,
      batches: [
        {
          batchNumber: 3,
          batchName: 'Batch 3 (Late Night)',
          classSchedule: 'Sun, Tue, Thu',
          classTime: '10:00 PM - 11:30 PM',
          totalSeats: 20,
          availableSeats: 6,
          status: BatchStatus.UPCOMING,
          startDate: new Date(now.getTime() + 21 * dayMs),
        },
      ],
    },
    {
      slug: 'ui-ux-design-fundamentals',
      title: 'UI/UX Design Fundamentals',
      titleBn: 'UI/UX ডিজাইন ফান্ডামেন্টালস',
      subtitle: 'Design usable apps in Figma',
      subtitleBn: 'Figma দিয়ে ব্যবহারযোগ্য অ্যাপ ডিজাইন করুন',
      description: 'Hands-on user research, wireframing, and prototyping.',
      descriptionBn: 'ইউজার রিসার্চ, ওয়্যারফ্রেম ও প্রোটোটাইপিংয়ের হাতে-কলমে কোর্স।',
      categorySlug: 'ui-ux',
      instructorName: 'Imran Chowdhury',
      thumbnail: 'https://images.pexels.com/photos/196645/pexels-photo-196645.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.LIVE,
      difficulty: CourseDifficulty.BEGINNER,
      price: 7000.0,
      discountPrice: 4900.0,
      discountPercentage: 30,
      rating: 4.8,
      totalRatings: 195,
      enrolledCount: 2750,
      availableSeats: 11,
      duration: 28,
      status: CourseStatus.PUBLISHED,
      batches: [
        {
          batchNumber: 5,
          batchName: 'Batch 5',
          classSchedule: 'Fri & Sat',
          classTime: '6:00 PM - 8:00 PM',
          totalSeats: 25,
          availableSeats: 11,
          status: BatchStatus.UPCOMING,
          startDate: new Date(now.getTime() + 5 * dayMs),
        },
      ],
    },
    {
      slug: 'digital-marketing-masterclass',
      title: 'Digital Marketing Masterclass',
      titleBn: 'ডিজিটাল মার্কেটিং মাস্টারক্লাস',
      subtitle: 'Grow ROI with Facebook and Google ads',
      subtitleBn: 'Facebook ও Google বিজ্ঞাপনে ROI বাড়ান',
      description: 'The full process for SEO, social media, and paid ad campaigns.',
      descriptionBn: 'SEO, সোশ্যাল মিডিয়া এবং পেইড অ্যাডস ক্যাম্পেইনের সম্পূর্ণ প্রক্রিয়া।',
      categorySlug: 'digital-marketing',
      instructorName: 'Sadia Rahman',
      thumbnail: 'https://images.pexels.com/photos/15635241/pexels-photo-15635241.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.LIVE,
      difficulty: CourseDifficulty.BEGINNER,
      price: 9000.0,
      discountPrice: 6500.0,
      discountPercentage: 28,
      offerEndsAt: new Date(now.getTime() + 4 * dayMs),
      rating: 4.6,
      totalRatings: 145,
      enrolledCount: 3900,
      availableSeats: 14,
      duration: 32,
      status: CourseStatus.PUBLISHED,
      batches: [
        {
          batchNumber: 8,
          batchName: 'Batch 8',
          classSchedule: 'Mon & Wed',
          classTime: '8:30 PM - 10:30 PM',
          totalSeats: 30,
          availableSeats: 14,
          status: BatchStatus.UPCOMING,
          startDate: new Date(now.getTime() + 9 * dayMs),
        },
      ],
    },
    {
      slug: 'freelancing-online-business',
      title: 'Freelancing & Online Business',
      titleBn: 'ফ্রিল্যান্সিং ও অনলাইন ব্যবসা',
      subtitle: 'From your first client to steady income',
      subtitleBn: 'প্রথম ক্লায়েন্ট থেকে নিয়মিত আয় পর্যন্ত',
      description: 'A practical crash course on freelance profiles, proposals, and getting paid.',
      descriptionBn: 'ফ্রিল্যান্স প্রোফাইল, প্রপোজাল ও পেমেন্ট সংগ্রহের ব্যবহারিক ক্র্যাশ কোর্স।',
      categorySlug: 'business',
      instructorName: 'Sadia Rahman',
      thumbnail: 'https://images.pexels.com/photos/7964413/pexels-photo-7964413.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.CRASH_COURSE,
      difficulty: CourseDifficulty.BEGINNER,
      price: 3000.0,
      discountPrice: 1500.0,
      discountPercentage: 50,
      rating: 4.4,
      totalRatings: 88,
      enrolledCount: 2600,
      availableSeats: 0,
      duration: 6,
      isCrashCourse: true,
      status: CourseStatus.PUBLISHED,
      batches: [],
    },
    {
      slug: 'python-programming-crash-course',
      title: 'Python Programming Crash Course',
      titleBn: 'Python প্রোগ্রামিং ক্র্যাশ কোর্স',
      subtitle: 'Learn Python from absolute zero, free',
      subtitleBn: 'একদম শূন্য থেকে Python শিখুন বিনামূল্যে',
      description: 'Variables, loops, functions, and small projects to learn the core of Python.',
      descriptionBn: 'ভেরিয়েবল, লুপ, ফাংশন ও ছোট ছোট প্রজেক্টের মাধ্যমে Python-এর মূল ধারণা।',
      categorySlug: 'programming',
      instructorName: 'Nusrat Jahan',
      thumbnail: 'https://images.pexels.com/photos/7988113/pexels-photo-7988113.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.FREE,
      difficulty: CourseDifficulty.BEGINNER,
      price: 0.0,
      discountPrice: null,
      discountPercentage: null,
      rating: 4.7,
      totalRatings: 450,
      enrolledCount: 8400,
      availableSeats: 0,
      duration: 8,
      isCrashCourse: true,
      status: CourseStatus.PUBLISHED,
      batches: [],
    },
    {
      slug: 'dsa-cpp-interview-prep',
      title: 'Data Structures & Algorithms in C++',
      titleBn: 'ডেটা স্ট্রাকচার ও অ্যালগরিদম (C++)',
      subtitle: 'Coding interview preparation',
      subtitleBn: 'ইন্টারভিউয়ের জন্য কোডিং প্রস্তুতি',
      description: 'Arrays, linked lists, trees, graphs, and problem-solving strategies.',
      descriptionBn: 'Array, Linked List, Tree, Graph এবং সমস্যা সমাধানের কৌশল।',
      categorySlug: 'programming',
      instructorName: 'Tanvir Ahmed',
      thumbnail: 'https://images.pexels.com/photos/36706459/pexels-photo-36706459.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      courseType: CourseType.LIVE,
      difficulty: CourseDifficulty.INTERMEDIATE,
      price: 11000.0,
      discountPrice: 7999.0,
      discountPercentage: 27,
      rating: 4.7,
      totalRatings: 102,
      enrolledCount: 1900,
      availableSeats: 12,
      duration: 45,
      status: CourseStatus.PUBLISHED,
      batches: [
        {
          batchNumber: 2,
          batchName: 'Batch 2',
          classSchedule: 'Sun & Wed',
          classTime: '9:00 PM - 11:00 PM',
          totalSeats: 25,
          availableSeats: 12,
          status: BatchStatus.UPCOMING,
          startDate: new Date(now.getTime() + 12 * dayMs),
        },
      ],
    },
  ];

  for (const c of coursesData) {
    const categoryId = categoriesMap.get(c.categorySlug) || null;
    const instructorId = instructorsMap.get(c.instructorName) || null;

    const courseRecord = await prisma.course.upsert({
      where: { slug: c.slug },
      update: {
        title: c.title,
        titleBn: c.titleBn,
        subtitle: c.subtitle,
        subtitleBn: c.subtitleBn,
        description: c.description,
        descriptionBn: c.descriptionBn,
        thumbnail: c.thumbnail,
        categoryId,
        instructorId,
        courseType: c.courseType,
        difficulty: c.difficulty,
        price: c.price,
        discountPrice: c.discountPrice,
        discountPercentage: c.discountPercentage,
        offerEndsAt: c.offerEndsAt,
        rating: c.rating,
        totalRatings: c.totalRatings,
        enrolledCount: c.enrolledCount,
        availableSeats: c.availableSeats,
        duration: c.duration,
        isFeatured: c.isFeatured ?? false,
        isPopular: c.isPopular ?? false,
        isCrashCourse: c.isCrashCourse ?? false,
        status: c.status,
      },
      create: {
        slug: c.slug,
        title: c.title,
        titleBn: c.titleBn,
        subtitle: c.subtitle,
        subtitleBn: c.subtitleBn,
        description: c.description,
        descriptionBn: c.descriptionBn,
        thumbnail: c.thumbnail,
        categoryId,
        instructorId,
        courseType: c.courseType,
        difficulty: c.difficulty,
        price: c.price,
        discountPrice: c.discountPrice,
        discountPercentage: c.discountPercentage,
        offerEndsAt: c.offerEndsAt,
        rating: c.rating,
        totalRatings: c.totalRatings,
        enrolledCount: c.enrolledCount,
        availableSeats: c.availableSeats,
        duration: c.duration,
        isFeatured: c.isFeatured ?? false,
        isPopular: c.isPopular ?? false,
        isCrashCourse: c.isCrashCourse ?? false,
        status: c.status,
      },
    });

    // Seed batches
    for (const b of c.batches) {
      await prisma.batch.upsert({
        where: {
          courseId_batchNumber: {
            courseId: courseRecord.id,
            batchNumber: b.batchNumber,
          },
        },
        update: {
          batchName: b.batchName,
          classSchedule: b.classSchedule,
          classTime: b.classTime,
          totalSeats: b.totalSeats,
          availableSeats: b.availableSeats,
          status: b.status,
          startDate: b.startDate,
        },
        create: {
          courseId: courseRecord.id,
          batchNumber: b.batchNumber,
          batchName: b.batchName,
          classSchedule: b.classSchedule,
          classTime: b.classTime,
          totalSeats: b.totalSeats,
          availableSeats: b.availableSeats,
          status: b.status,
          startDate: b.startDate,
        },
      });
    }
  }
  console.log(`✅ 12 courses & cohorts seeded.`);

  // ------------------------------------------------------
  // 5. WORKSHOPS (5 Webinars)
  // ------------------------------------------------------
  console.log('🎤 Seeding 5 live workshops...');

  const workshopsData = [
    {
      slug: 'ai-productivity-demo',
      title: 'Live Demo: AI for Productivity',
      titleBn: 'লাইভ ডেমো: এআই দিয়ে প্রোডাক্টিভিটি',
      description: 'Using AI tools to plan and finish work faster with practical prompts.',
      descriptionBn: 'এআই টুল ব্যবহার করে কাজ দ্রুত শেষ করার এবং প্ল্যানিংয়ের বাস্তব কৌশল।',
      instructorName: 'Rahat Hossain',
      date: new Date(now.getTime() - 20 * 60 * 1000), // Started 20 mins ago (Live now)
      startTime: '8:00 PM',
      duration: 60,
      workshopType: WorkshopType.LIVE,
      isLive: true,
      status: WorkshopStatus.LIVE,
      meetingLink: 'https://meet.google.com/demo-khan-ai',
      registrationLimit: 500,
      registeredCount: 342,
    },
    {
      slug: 'first-website-free-workshop',
      title: 'Free Workshop: Your First Website',
      titleBn: 'ফ্রি ওয়ার্কশপ: প্রথম ওয়েবসাইট',
      description: 'Build and publish a simple landing page in 90 minutes.',
      descriptionBn: '৯০ মিনিটে একটি সম্পূর্ণ কার্যকর ল্যান্ডিং পেজ তৈরি ও অনলাইনে পাবলিশ করুন।',
      instructorName: 'Nusrat Jahan',
      date: new Date(now.getTime() + 2 * dayMs),
      startTime: '8:30 PM',
      duration: 90,
      workshopType: WorkshopType.WEBINAR,
      isLive: false,
      status: WorkshopStatus.UPCOMING,
      meetingLink: 'https://meet.google.com/demo-khan-web',
      registrationLimit: 400,
      registeredCount: 189,
    },
    {
      slug: 'excel-to-python-demo',
      title: 'Data Demo Class: From Excel to Python',
      titleBn: 'ডেটা ডেমো ক্লাস: Excel থেকে Python',
      description: 'See how a spreadsheet task becomes a 3-line script.',
      descriptionBn: 'স্প্রেডশিটের ঘণ্টার কাজ কীভাবে পাইথনের ৩ লাইন কোডে করা যায় দেখুন।',
      instructorName: 'Tanvir Ahmed',
      date: new Date(now.getTime() + 4 * dayMs),
      startTime: '8:00 PM',
      duration: 60,
      workshopType: WorkshopType.LIVE,
      isLive: false,
      status: WorkshopStatus.UPCOMING,
      meetingLink: 'https://meet.google.com/demo-khan-data',
      registrationLimit: 300,
      registeredCount: 95,
    },
    {
      slug: 'cyber-security-basics-webinar',
      title: 'Cyber Security Basics Webinar',
      titleBn: 'সাইবার সিকিউরিটি বেসিকস ওয়েবিনার',
      description: 'Passwords, phishing, and protecting your accounts from modern threats.',
      descriptionBn: 'পাসওয়ার্ড সিকিউরিটি, ফিশিং আক্রমণ এবং আপনার অ্যাকাউন্ট সুরক্ষিত রাখার উপায়।',
      instructorName: 'Farhana Akter',
      date: new Date(now.getTime() + 6 * dayMs),
      startTime: '9:00 PM',
      duration: 60,
      workshopType: WorkshopType.WEBINAR,
      isLive: false,
      status: WorkshopStatus.UPCOMING,
      meetingLink: 'https://meet.google.com/demo-khan-sec',
      registrationLimit: 350,
      registeredCount: 120,
    },
    {
      slug: 'ui-ux-design-review-session',
      title: 'Design Review Session',
      titleBn: 'ডিজাইন রিভিউ সেশন',
      description: 'Get live feedback on your app screens and portfolio designs.',
      descriptionBn: 'আপনার অ্যাপের স্ক্রিন এবং ডিজাইনের ওপর লাইভ মেন্টর ফিডব্যাক পান।',
      instructorName: 'Imran Chowdhury',
      date: new Date(now.getTime() + 8 * dayMs),
      startTime: '8:00 PM',
      duration: 75,
      workshopType: WorkshopType.LIVE,
      isLive: false,
      status: WorkshopStatus.UPCOMING,
      meetingLink: 'https://meet.google.com/demo-khan-uiux',
      registrationLimit: 250,
      registeredCount: 88,
    },
  ];

  for (const w of workshopsData) {
    const mentorId = instructorsMap.get(w.instructorName) || null;
    await prisma.workshop.upsert({
      where: { slug: w.slug },
      update: {
        title: w.title,
        titleBn: w.titleBn,
        description: w.description,
        descriptionBn: w.descriptionBn,
        mentorId,
        date: w.date,
        startTime: w.startTime,
        duration: w.duration,
        workshopType: w.workshopType,
        isLive: w.isLive,
        status: w.status,
        meetingLink: w.meetingLink,
        registrationLimit: w.registrationLimit,
        registeredCount: w.registeredCount,
      },
      create: {
        slug: w.slug,
        title: w.title,
        titleBn: w.titleBn,
        description: w.description,
        descriptionBn: w.descriptionBn,
        mentorId,
        date: w.date,
        startTime: w.startTime,
        duration: w.duration,
        workshopType: w.workshopType,
        isLive: w.isLive,
        status: w.status,
        meetingLink: w.meetingLink,
        registrationLimit: w.registrationLimit,
        registeredCount: w.registeredCount,
      },
    });
  }
  console.log(`✅ 5 workshops seeded.`);

  // ------------------------------------------------------
  // 6. TESTIMONIALS (10 Reviews)
  // ------------------------------------------------------
  console.log('💬 Seeding 10 demo testimonials...');

  const testimonialsData = [
    {
      studentName: 'সুমাইয়া ইসলাম',
      designation: 'Front-end Developer',
      designationBn: 'ফ্রন্ট-এন্ড ডেভেলপার',
      testimonial: 'Project-based learning got me a working portfolio within the first month.',
      testimonialBn: 'প্রজেক্ট-ভিত্তিক শেখার কারণে প্রথম মাসেই নিজের পোর্টফোলিও তৈরি করতে পেরেছি।',
      rating: 5,
      profileImage: 'https://images.pexels.com/photos/17265129/pexels-photo-17265129.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'আরিফ হাসান',
      designation: 'Freelance Content Strategist',
      designationBn: 'ফ্রিল্যান্স কনটেন্ট স্ট্র্যাটেজিস্ট',
      testimonial: 'AI tools cut my content writing time in half.',
      testimonialBn: 'এআই টুল ব্যবহার করে আমার কনটেন্ট লেখার সময় অর্ধেক হয়ে গেছে।',
      rating: 5,
      profileImage: 'https://images.pexels.com/photos/12414845/pexels-photo-12414845.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'নাফিসা তাবাসসুম',
      designation: 'Data Analyst',
      designationBn: 'ডেটা অ্যানালিস্ট',
      testimonial: 'Mentors helped at every step. I now automate reports at my office.',
      testimonialBn: 'মেন্টররা প্রতিটি ধাপে সাহায্য করেছেন। এখন আমি আমার অফিসে রিপোর্ট অটোমেট করছি।',
      rating: 5,
      profileImage: 'https://images.pexels.com/photos/6682476/pexels-photo-6682476.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'মেহেদী হাসান',
      designation: 'Junior Security Analyst',
      designationBn: 'জুনিয়র সিকিউরিটি অ্যানালিস্ট',
      testimonial: 'The practical labs were the most useful part during my job interviews.',
      testimonialBn: 'ল্যাবে করা প্র্যাকটিক্যাল চ্যালেঞ্জগুলো ইন্টারভিউয়ে সবচেয়ে বেশি কাজে এসেছে।',
      rating: 4,
      profileImage: 'https://images.pexels.com/photos/7752805/pexels-photo-7752805.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'তাসনিম ফারজানা',
      designation: 'UI Designer',
      designationBn: 'UI ডিজাইনার',
      testimonial: 'The user research module was my favourite. I now work on a fintech app.',
      testimonialBn: 'ইউজার রিসার্চের অংশটি সবচেয়ে ভালো লেগেছে। এখন আমি একটি ফিনটেক অ্যাপে কাজ করছি।',
      rating: 5,
      profileImage: 'https://images.pexels.com/photos/26871122/pexels-photo-26871122.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'রাকিব উদ্দিন',
      designation: 'Marketing Executive',
      designationBn: 'মার্কেটিং এক্সিকিউটিভ',
      testimonial: 'Learning how to read campaign ROI cut my small business ad spend.',
      testimonialBn: 'ক্যাম্পেইনের ROI দেখার পদ্ধতি শিখে আমার ছোট ব্যবসার বিজ্ঞাপন খরচ কমেছে।',
      rating: 4,
      profileImage: 'https://images.pexels.com/photos/804009/pexels-photo-804009.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'ফাতেমা বেগম',
      designation: 'Freelance Virtual Assistant',
      designationBn: 'ফ্রিল্যান্স ভার্চুয়াল অ্যাসিস্ট্যান্ট',
      testimonial: 'It took me six weeks to land my first client. The proposal templates helped most.',
      testimonialBn: 'প্রথম ক্লায়েন্ট পেতে ছয় সপ্তাহ লেগেছে। প্রোফাইল ও প্রপোজালের টেমপ্লেট সবচেয়ে কাজে এসেছে।',
      rating: 4,
      profileImage: 'https://images.pexels.com/photos/26871123/pexels-photo-26871123.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'সাজিদ করিম',
      designation: 'Data Science Intern',
      designationBn: 'ডেটা সায়েন্টিস্ট ইন্টার্ন',
      testimonial: 'The maths was explained simply. I built my first model within a week.',
      testimonialBn: 'গাণিতিক ধারণাগুলো সহজভাবে বোঝানো হয়েছে। প্রথম মডেলটি এক সপ্তাহেই বানিয়ে ফেলেছি।',
      rating: 5,
      profileImage: 'https://images.pexels.com/photos/7752811/pexels-photo-7752811.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'জান্নাতুল ফেরদৌস',
      designation: 'Trainee Software Engineer',
      designationBn: 'ট্রেইনি সফটওয়্যার ইঞ্জিনিয়ার',
      testimonial: 'I did not expect a free course this good. I can now write my own scripts.',
      testimonialBn: 'বিনামূল্যে এত ভালো কোর্স আশা করিনি। এখন আমি নিজে স্ক্রিপ্ট লিখতে পারি।',
      rating: 5,
      profileImage: 'https://images.pexels.com/photos/40322798/pexels-photo-40322798.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    {
      studentName: 'আশিকুর রহমান',
      designation: 'Software Engineer',
      designationBn: 'সফটওয়্যার ইঞ্জিনিয়ার',
      testimonial: 'An excellent course for building problem-solving habits before interviews.',
      testimonialBn: 'ইন্টারভিউয়ের আগে সমস্যা সমাধানের অভ্যাস গড়তে এই কোর্সটি অসাধারণ।',
      rating: 4,
      profileImage: 'https://images.pexels.com/photos/14950779/pexels-photo-14950779.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
  ];

  for (const t of testimonialsData) {
    const existing = await prisma.testimonial.findFirst({ where: { studentName: t.studentName } });
    if (existing) {
      await prisma.testimonial.update({ where: { id: existing.id }, data: t });
    } else {
      await prisma.testimonial.create({ data: t });
    }
  }
  console.log(`✅ 10 testimonials seeded.`);

  // ------------------------------------------------------
  // 7. SITE SETTINGS (CMS)
  // ------------------------------------------------------
  console.log('⚙️ Seeding dynamic site settings (CMS)...');

  const settingsData = [
    {
      key: 'hero_content',
      group: 'hero',
      value: {
        headlineBn: 'বাংলাদেশ শিখবে, দক্ষতায় গড়বে ভবিষ্যৎ',
        headlineEn: 'Learn Industry Skills, Build Your Future with KhanAcademy',
        subtitleBn: 'দেশের শীর্ষ মেন্টরদের সাথে লাইভ কোর্স, প্র্যাকটিক্যাল প্রজেক্ট ও ক্যারিয়ার সাপোর্ট।',
        subtitleEn: 'Live interactive classes, hands-on projects, and placement assistance with top Bangladeshi mentors.',
      },
    },
    {
      key: 'promotional_banner',
      group: 'promotion',
      value: {
        titleBn: '১১.১১ স্পেশাল অফার',
        titleEn: '11.11 Special Offer',
        subtitleBn: 'আপনার পছন্দের কোর্সে পান বিশেষ ৫০% পর্যন্ত ছাড়!',
        subtitleEn: 'Get up to 50% discount on in-demand courses!',
        ctaLabelBn: 'এখনই কোর্স দেখুন',
        ctaLabelEn: 'Browse discounted courses',
        endsAt: new Date(now.getTime() + 3 * dayMs).toISOString(),
        isActive: true,
      },
    },
    {
      key: 'site_statistics',
      group: 'stats',
      value: [
        { key: 'students', labelBn: 'মোট শিক্ষার্থী', labelEn: 'Total Students', value: 12500, sortOrder: 1 },
        { key: 'graduates', labelBn: 'সফল গ্র্যাজুয়েট', labelEn: 'Successful Graduates', value: 4800, sortOrder: 2 },
        { key: 'courses', labelBn: 'উপলব্ধ কোর্স', labelEn: 'Available Courses', value: 12, sortOrder: 3 },
        { key: 'instructors', labelBn: 'ইন্ডাস্ট্রি এক্সপার্ট ইন্সট্রাক্টর', labelEn: 'Industry Expert Instructors', value: 6, sortOrder: 4 },
      ],
    },
    {
      key: 'contact_info',
      group: 'contact',
      value: {
        supportEmail: 'support@khanacademy.edu.bd',
        phone: '+880 1700-000000',
        address: 'Banani, Dhaka - 1213, Bangladesh',
      },
    },
    {
      key: 'social_links',
      group: 'general',
      value: [
        { label: 'Facebook', href: 'https://facebook.com/khanacademybd' },
        { label: 'YouTube', href: 'https://youtube.com/@khanacademybd' },
        { label: 'LinkedIn', href: 'https://linkedin.com/company/khanacademybd' },
      ],
    },
    {
      key: 'app_download_links',
      group: 'general',
      value: {
        googlePlay: 'https://play.google.com/store/apps/details?id=com.khanacademy.app',
        appStore: 'https://apps.apple.com/app/khanacademy-bd/id123456789',
      },
    },
    {
      key: 'payment_methods',
      group: 'general',
      value: ['bKash', 'Nagad', 'SSLCommerz', 'Bank Transfer'],
    },
  ];

  for (const s of settingsData) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, group: s.group },
      create: { key: s.key, value: s.value, group: s.group },
    });
  }
  console.log(`✅ ${settingsData.length} site settings seeded.`);

  console.log('\n🎉 KhanAcademy database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

