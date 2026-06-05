import prisma from '../config/prisma.js';
import {
  normalizeEmail,
  normalizePhone,
  normalizeMessage,
  normalizeText,
  UNTRACKABLE_IP,
} from '../utils/normalize.js';

/**
 * Suspicious keywords / phrases. Each match adds points.
 * Lowercase; matched as substrings against the normalized message.
 */
const SUSPICIOUS_KEYWORDS = [
  'crypto',
  'casino',
  'loan',
  'free money',
  'investment',
  'winner',
  'click here',
  'telegram',
  'whatsapp only',
  'viagra',
  'adult',
  'forex',
];

/**
 * A small, illustrative list of disposable / throwaway email domains.
 * In production this would be a larger maintained list.
 */
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'trashmail.com',
  'yopmail.com',
  'discard.email',
  'getnada.com',
  'sharklasers.com',
  'fakeinbox.com',
  'maildrop.cc',
]);

// Decision thresholds
const BLOCK_THRESHOLD = 70;
const SUSPICIOUS_THRESHOLD = 40;
const HARD_BLOCK_POINTS = 100;
const ALLOWLIST_DISCOUNT = 50;
// Even an allowlisted value cannot rescue a submission this toxic.
const EXTREME_SCORE = 120;

const STATUS = {
  ALLOWED: 'ALLOWED',
  SUSPICIOUS: 'SUSPICIOUS',
  BLOCKED: 'BLOCKED',
};

/** Count URL-like tokens in a string. */
function countLinks(message) {
  const matches = message.match(/(https?:\/\/|www\.)\S+/gi);
  return matches ? matches.length : 0;
}

/** True when the message is mostly SHOUTING. */
function hasTooMuchUppercase(message) {
  const letters = message.replace(/[^a-zA-Z]/g, '');
  if (letters.length < 10) return false;
  const upper = message.replace(/[^A-Z]/g, '').length;
  return upper / letters.length > 0.6;
}

/** Extract a lowercased email domain, or null. */
function emailDomain(email) {
  if (!email || !email.includes('@')) return null;
  return email.split('@')[1]?.toLowerCase() || null;
}

/**
 * Analyze a single submission and return a spam verdict.
 *
 * @param {Object} input
 * @param {string} input.userId   Owner of the form (scopes block/allow lists + repeat checks)
 * @param {string} input.ipAddress
 * @param {string} [input.email]
 * @param {string} [input.phone]
 * @param {string} [input.message]
 * @param {string} [input.userAgent]
 * @returns {Promise<{ spamScore: number, status: 'ALLOWED'|'SUSPICIOUS'|'BLOCKED', reasons: string[] }>}
 */
export async function analyzeSubmission({ userId, ipAddress, email, phone, message }) {
  const reasons = [];
  let score = 0;
  let hardBlock = false;
  let allowlisted = false;

  const normEmail = normalizeEmail(email);
  const normPhone = normalizePhone(phone);
  const normMessage = normalizeMessage(message);

  // ---- Load the user's block + allow lists once ----
  const [blockItems, allowItems] = await Promise.all([
    prisma.blockItem.findMany({ where: { userId } }),
    prisma.allowItem.findMany({ where: { userId } }),
  ]);

  const blocked = { IP: new Set(), EMAIL: new Set(), PHONE: new Set(), WORD: [] };
  for (const item of blockItems) {
    if (item.type === 'WORD') blocked.WORD.push(normalizeText(item.value));
    else blocked[item.type].add(normalizeText(item.value));
  }

  const allowed = { IP: new Set(), EMAIL: new Set(), PHONE: new Set() };
  for (const item of allowItems) {
    allowed[item.type].add(normalizeText(item.value));
  }

  // ---- Hard blocklist checks ----
  if (ipAddress && blocked.IP.has(normalizeText(ipAddress))) {
    score += HARD_BLOCK_POINTS;
    hardBlock = true;
    reasons.push('IP is blocked');
  }
  if (normEmail && blocked.EMAIL.has(normEmail)) {
    score += HARD_BLOCK_POINTS;
    hardBlock = true;
    reasons.push('Email is blocked');
  }
  if (normPhone && blocked.PHONE.has(normalizeText(normPhone))) {
    score += HARD_BLOCK_POINTS;
    hardBlock = true;
    reasons.push('Phone is blocked');
  }
  if (normMessage && blocked.WORD.length) {
    const lowerMsg = normMessage.toLowerCase();
    for (const word of blocked.WORD) {
      if (word && lowerMsg.includes(word)) {
        score += 40;
        reasons.push(`Contains blocked word: ${word}`);
      }
    }
  }

  // ---- Repeated submission checks (scoped to this user's forms) ----
  const now = Date.now();
  const tenMinAgo = new Date(now - 10 * 60 * 1000);
  const dayAgo = new Date(now - 24 * 60 * 60 * 1000);
  const ownerFilter = { form: { userId } };
  // Only count IP velocity for a real, identifiable IP — never for the
  // "unknown" sentinel, which would otherwise lump unrelated clients together.
  const trackableIp = ipAddress && ipAddress !== UNTRACKABLE_IP;

  const [ipCount, phoneCount, emailCount, messageCount] = await Promise.all([
    trackableIp
      ? prisma.submission.count({
          where: { ...ownerFilter, ipAddress, createdAt: { gte: tenMinAgo } },
        })
      : Promise.resolve(0),
    normPhone
      ? prisma.submission.count({
          where: { ...ownerFilter, phone: normPhone, createdAt: { gte: dayAgo } },
        })
      : Promise.resolve(0),
    normEmail
      ? prisma.submission.count({
          where: { ...ownerFilter, email: normEmail, createdAt: { gte: dayAgo } },
        })
      : Promise.resolve(0),
    normMessage
      ? prisma.submission.count({
          where: { ...ownerFilter, message: normMessage, createdAt: { gte: dayAgo } },
        })
      : Promise.resolve(0),
  ]);

  if (ipCount > 5) {
    score += 40;
    reasons.push('Repeated submissions from this IP');
  }
  if (phoneCount > 3) {
    score += 50;
    reasons.push('Repeated submissions from this phone');
  }
  if (emailCount > 3) {
    score += 50;
    reasons.push('Repeated submissions from this email');
  }
  if (messageCount > 2) {
    score += 35;
    reasons.push('Repeated identical message');
  }

  // ---- Content heuristics ----
  if (!normMessage) {
    score += 15;
    reasons.push('Missing message');
  } else {
    if (normMessage.length < 5) {
      score += 20;
      reasons.push('Message is too short');
    }
    if (countLinks(normMessage) >= 3) {
      score += 40;
      reasons.push('Message contains multiple links');
    }
    for (const keyword of SUSPICIOUS_KEYWORDS) {
      if (normMessage.toLowerCase().includes(keyword)) {
        score += 20;
        reasons.push(`Suspicious keyword: ${keyword}`);
      }
    }
    if (hasTooMuchUppercase(normMessage)) {
      score += 15;
      reasons.push('Excessive uppercase');
    }
    if (!/[a-zA-Z]/.test(normMessage)) {
      score += 20;
      reasons.push('Message contains only numbers/symbols');
    }
  }

  if (normEmail) {
    const domain = emailDomain(normEmail);
    if (domain && DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
      score += 25;
      reasons.push('Disposable email domain');
    }
  }

  if (normPhone) {
    const digits = normPhone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      score += 20;
      reasons.push('Phone number length looks invalid');
    }
  }

  if (!normEmail && !normPhone) {
    score += 25;
    reasons.push('Missing both email and phone');
  }

  // ---- Allowlist discount (cannot go below 0) ----
  const ipAllowed = ipAddress && allowed.IP.has(normalizeText(ipAddress));
  const emailAllowed = normEmail && allowed.EMAIL.has(normEmail);
  const phoneAllowed = normPhone && allowed.PHONE.has(normalizeText(normPhone));
  if (ipAllowed || emailAllowed || phoneAllowed) {
    allowlisted = true;
    score = Math.max(0, score - ALLOWLIST_DISCOUNT);
    reasons.push('Trusted allowlist match');
  }

  // ---- Decide status ----
  let status;
  if (hardBlock && allowlisted && score < EXTREME_SCORE) {
    // Allowlist overrides the hard block for trusted senders…
    reasons.push('Allowlist overrides blocklist');
    status = mapScoreToStatus(score);
  } else if (hardBlock) {
    // …unless there is no allowlist match (or the score is extreme).
    status = STATUS.BLOCKED;
  } else {
    status = mapScoreToStatus(score);
  }

  if (reasons.length === 0) {
    reasons.push('Normal submission');
  }

  return { spamScore: score, status, reasons };
}

function mapScoreToStatus(score) {
  if (score >= BLOCK_THRESHOLD) return STATUS.BLOCKED;
  if (score >= SUSPICIOUS_THRESHOLD) return STATUS.SUSPICIOUS;
  return STATUS.ALLOWED;
}

export const spamConfig = {
  SUSPICIOUS_KEYWORDS,
  DISPOSABLE_EMAIL_DOMAINS: [...DISPOSABLE_EMAIL_DOMAINS],
  BLOCK_THRESHOLD,
  SUSPICIOUS_THRESHOLD,
};

export default { analyzeSubmission, spamConfig };
