import prisma from '../config/prisma.js';

const ownerWhere = (userId) => ({ form: { userId } });

/** Top-line dashboard statistics for a user. */
export async function getStats(userId) {
  const where = ownerWhere(userId);

  const [total, blocked, allowed, suspicious, avg, activeForms, topBlocked] = await Promise.all([
    prisma.submission.count({ where }),
    prisma.submission.count({ where: { ...where, status: 'BLOCKED' } }),
    prisma.submission.count({ where: { ...where, status: 'ALLOWED' } }),
    prisma.submission.count({ where: { ...where, status: 'SUSPICIOUS' } }),
    prisma.submission.aggregate({ where, _avg: { spamScore: true } }),
    prisma.protectedForm.count({ where: { userId, isActive: true } }),
    prisma.submission.groupBy({
      by: ['ipAddress'],
      where: { ...where, status: 'BLOCKED' },
      _count: { ipAddress: true },
      orderBy: { _count: { ipAddress: 'desc' } },
      take: 1,
    }),
  ]);

  return {
    totalSubmissions: total,
    blockedSubmissions: blocked,
    allowedSubmissions: allowed,
    suspiciousSubmissions: suspicious,
    averageSpamScore: Math.round(avg._avg.spamScore || 0),
    activeForms,
    topBlockedIp: topBlocked[0]?.ipAddress || null,
  };
}

/** Chart-ready aggregates for a user. */
export async function getCharts(userId) {
  const where = ownerWhere(userId);

  const submissions = await prisma.submission.findMany({
    where,
    select: {
      status: true,
      spamScore: true,
      ipAddress: true,
      phone: true,
      reasons: true,
      createdAt: true,
    },
  });

  // ---- Submissions per day (last 14 days) ----
  const days = [];
  const dayIndex = new Map();
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const bucket = { date: key, allowed: 0, blocked: 0, suspicious: 0, total: 0 };
    days.push(bucket);
    dayIndex.set(key, bucket);
  }

  // ---- Blocked vs allowed totals ----
  const blockedVsAllowed = { allowed: 0, blocked: 0, suspicious: 0 };

  // ---- Spam score distribution buckets ----
  const distribution = [
    { range: '0-19', count: 0 },
    { range: '20-39', count: 0 },
    { range: '40-59', count: 0 },
    { range: '60-79', count: 0 },
    { range: '80+', count: 0 },
  ];

  const ipCounts = new Map();
  const phoneCounts = new Map();
  const wordCounts = new Map();

  for (const s of submissions) {
    const key = new Date(s.createdAt).toISOString().slice(0, 10);
    const bucket = dayIndex.get(key);
    if (bucket) {
      bucket.total += 1;
      if (s.status === 'ALLOWED') bucket.allowed += 1;
      else if (s.status === 'BLOCKED') bucket.blocked += 1;
      else if (s.status === 'SUSPICIOUS') bucket.suspicious += 1;
    }

    if (s.status === 'ALLOWED') blockedVsAllowed.allowed += 1;
    else if (s.status === 'BLOCKED') blockedVsAllowed.blocked += 1;
    else if (s.status === 'SUSPICIOUS') blockedVsAllowed.suspicious += 1;

    const score = s.spamScore || 0;
    if (score < 20) distribution[0].count += 1;
    else if (score < 40) distribution[1].count += 1;
    else if (score < 60) distribution[2].count += 1;
    else if (score < 80) distribution[3].count += 1;
    else distribution[4].count += 1;

    if (s.status === 'BLOCKED' && s.ipAddress) {
      ipCounts.set(s.ipAddress, (ipCounts.get(s.ipAddress) || 0) + 1);
    }
    if ((s.status === 'BLOCKED' || s.status === 'SUSPICIOUS') && s.phone) {
      phoneCounts.set(s.phone, (phoneCounts.get(s.phone) || 0) + 1);
    }
    for (const reason of s.reasons || []) {
      const match = reason.match(/^(?:Contains blocked word|Suspicious keyword):\s*(.+)$/i);
      if (match) {
        const word = match[1].trim().toLowerCase();
        wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
      }
    }
  }

  const topN = (map, labelKey) =>
    [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([value, count]) => ({ [labelKey]: value, count }));

  return {
    submissionsPerDay: days,
    blockedVsAllowed,
    spamScoreDistribution: distribution,
    topBlockedIps: topN(ipCounts, 'ip'),
    topSpamPhones: topN(phoneCounts, 'phone'),
    topSpamWords: topN(wordCounts, 'word'),
  };
}

export default { getStats, getCharts };
