import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const prisma = new PrismaClient();

function apiKey() {
  return `cs_live_${crypto.randomBytes(16).toString('hex')}`;
}

const ALLOWED_MESSAGES = [
  'Hi, I would like to know more about your pricing plans.',
  'Hello, can you send me a quote for the enterprise tier?',
  'Great product! When is your next webinar?',
  'I need help configuring the contact form on my site.',
  'Please contact me regarding a partnership opportunity.',
  'Could you share documentation for the REST API?',
];

const SUSPICIOUS_MESSAGES = [
  'INVEST NOW and become a WINNER, limited offer!!!',
  'Cheap forex signals, message me on telegram for details.',
  'Hello, check this out www.promo.example for a free trial.',
  'loan approved, reply YES to continue',
];

const BLOCKED_MESSAGES = [
  'Buy crypto casino tokens now, free money click here www.scam1.example www.scam2.example www.scam3.example',
  'Best viagra and adult offers, whatsapp only, click here',
  'Make money with crypto investment, winner winner, telegram @spammer',
  'casino loan forex crypto free money',
];

function daysAgo(n, hour = 12) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, Math.floor(Math.random() * 59), 0, 0);
  return d;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  console.log('🌱 Seeding CyberShield database...');

  // ---- Clean existing demo data (idempotent reseed) ----
  await prisma.submission.deleteMany();
  await prisma.blockItem.deleteMany();
  await prisma.allowItem.deleteMany();
  await prisma.protectedForm.deleteMany();
  await prisma.user.deleteMany();

  // ---- Demo user ----
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      fullName: 'Demo User',
      email: 'demo@cybershield.dev',
      passwordHash,
    },
  });
  console.log(`👤 Created demo user: ${user.email} / password123`);

  // ---- Protected forms ----
  const contactForm = await prisma.protectedForm.create({
    data: {
      userId: user.id,
      name: 'Contact Form',
      websiteUrl: 'https://acme-demo.com/contact',
      description: 'Main website contact form.',
      apiKey: apiKey(),
      isActive: true,
    },
  });

  const smsForm = await prisma.protectedForm.create({
    data: {
      userId: user.id,
      name: 'SMS Lead Form',
      websiteUrl: 'https://acme-demo.com/leads',
      description: 'Landing page SMS lead capture form.',
      apiKey: apiKey(),
      isActive: true,
    },
  });
  console.log('📝 Created 2 protected forms');
  console.log(`   Contact Form API key:  ${contactForm.apiKey}`);
  console.log(`   SMS Lead Form API key: ${smsForm.apiKey}`);

  const forms = [contactForm, smsForm];

  // ---- Blocklist ----
  await prisma.blockItem.createMany({
    data: [
      { userId: user.id, type: 'WORD', value: 'crypto', reason: 'Common spam keyword' },
      { userId: user.id, type: 'WORD', value: 'casino', reason: 'Common spam keyword' },
      { userId: user.id, type: 'WORD', value: 'loan', reason: 'Common spam keyword' },
      { userId: user.id, type: 'WORD', value: 'viagra', reason: 'Adult / pharma spam' },
      { userId: user.id, type: 'WORD', value: 'free money', reason: 'Scam phrase' },
      { userId: user.id, type: 'IP', value: '185.220.101.7', reason: 'Known Tor exit / abuse' },
      { userId: user.id, type: 'IP', value: '45.155.205.233', reason: 'Repeated spam source' },
      {
        userId: user.id,
        type: 'EMAIL',
        value: 'spammer@mailinator.com',
        reason: 'Disposable spam account',
      },
      { userId: user.id, type: 'PHONE', value: '+10000000000', reason: 'Fake number' },
    ],
  });
  console.log('🚫 Created blocklist items');

  // ---- Allowlist ----
  await prisma.allowItem.createMany({
    data: [
      { userId: user.id, type: 'EMAIL', value: 'vip@trusted-client.com', reason: 'Trusted client' },
      { userId: user.id, type: 'IP', value: '8.8.8.8', reason: 'Office IP' },
      { userId: user.id, type: 'PHONE', value: '+995555000111', reason: 'Sales team phone' },
    ],
  });
  console.log('✅ Created allowlist items');

  // ---- Submissions (spread across the last 14 days) ----
  const submissions = [];

  // Helper to push a submission record.
  const make = (form, { ip, email, phone, message, score, status, reasons, name, createdAt }) => {
    submissions.push({
      formId: form.id,
      ipAddress: ip,
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      name: name ?? 'Visitor',
      email: email ?? null,
      phone: phone ?? null,
      message: message ?? null,
      rawPayload: { name: name ?? 'Visitor', email, phone, message },
      spamScore: score,
      status,
      reasons,
      createdAt,
    });
  };

  // ~18 allowed
  for (let i = 0; i < 18; i++) {
    make(pick(forms), {
      ip: pick(['102.45.12.9', '203.0.113.5', '8.8.8.8', '198.51.100.23']),
      email: `lead${i}@example.com`,
      phone: `+99555512${String(3000 + i).slice(-4)}`,
      message: pick(ALLOWED_MESSAGES),
      score: Math.floor(Math.random() * 25),
      status: 'ALLOWED',
      reasons: ['Normal submission'],
      name: `Lead ${i}`,
      createdAt: daysAgo(Math.floor(Math.random() * 14)),
    });
  }

  // ~8 suspicious
  for (let i = 0; i < 8; i++) {
    make(pick(forms), {
      ip: pick(['102.45.12.9', '209.85.231.104', '5.188.10.180']),
      email: `promo${i}@temp-mail.org`,
      phone: `+44770090012${i}`,
      message: pick(SUSPICIOUS_MESSAGES),
      score: 40 + Math.floor(Math.random() * 25),
      status: 'SUSPICIOUS',
      reasons: ['Disposable email domain', 'Suspicious keyword'],
      name: `Unknown ${i}`,
      createdAt: daysAgo(Math.floor(Math.random() * 14)),
    });
  }

  // ~10 blocked
  for (let i = 0; i < 10; i++) {
    const ip = pick(['185.220.101.7', '45.155.205.233', '102.45.12.9']);
    make(pick(forms), {
      ip,
      email: pick(['spammer@mailinator.com', `bot${i}@guerrillamail.com`]),
      phone: '+10000000000',
      message: pick(BLOCKED_MESSAGES),
      score: 80 + Math.floor(Math.random() * 40),
      status: 'BLOCKED',
      reasons: ['Contains blocked word: crypto', 'IP is blocked', 'Disposable email domain'],
      name: `Bot ${i}`,
      createdAt: daysAgo(Math.floor(Math.random() * 14)),
    });
  }

  await prisma.submission.createMany({ data: submissions });
  console.log(`📨 Created ${submissions.length} submissions`);

  console.log('\n✅ Seed complete!');
  console.log('   Login at /login with:');
  console.log('   Email:    demo@cybershield.dev');
  console.log('   Password: password123\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
