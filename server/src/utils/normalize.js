/**
 * Normalization helpers used before storing / comparing submission values.
 * Consistent normalization is what makes block/allow lists and repeat-detection reliable.
 */

/** Lowercase + trim an email. Returns null for empty input. */
export function normalizeEmail(email) {
  if (!email || typeof email !== 'string') return null;
  const trimmed = email.trim().toLowerCase();
  return trimmed.length ? trimmed : null;
}

/**
 * Normalize a phone number to digits (keeping a single leading +).
 * "+995 555 12-34-56" -> "+99555512 3456" -> "+995555123456"
 */
export function normalizePhone(phone) {
  if (!phone || typeof phone !== 'string') return null;
  const hasPlus = phone.trim().startsWith('+');
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits.length) return null;
  return hasPlus ? `+${digits}` : digits;
}

/** Trim + collapse internal whitespace in a free-text message. */
export function normalizeMessage(message) {
  if (!message || typeof message !== 'string') return null;
  const trimmed = message.replace(/\s+/g, ' ').trim();
  return trimmed.length ? trimmed : null;
}

/** Lowercase + trim a generic string (used for word matching). */
export function normalizeText(text) {
  if (!text || typeof text !== 'string') return '';
  return text.trim().toLowerCase();
}

/**
 * Sentinel stored when a client IP genuinely cannot be determined.
 * Spam velocity (repeat-IP) checks deliberately skip this value so that
 * unrelated unidentifiable clients are never grouped together.
 */
export const UNTRACKABLE_IP = 'unknown';

/**
 * Extract the client IP from an Express request, honoring proxy headers.
 * Falls back to a clearly-labeled sentinel so a submission always has an IP
 * value for storage, without that value being used for velocity grouping.
 */
export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || UNTRACKABLE_IP;
}

export default {
  normalizeEmail,
  normalizePhone,
  normalizeMessage,
  normalizeText,
  getClientIp,
};
