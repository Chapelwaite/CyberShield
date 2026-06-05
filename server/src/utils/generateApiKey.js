import crypto from 'crypto';

/**
 * Generate a CyberShield API key.
 * Format: cs_live_<32 hex chars>  (e.g. cs_live_7f8a9d3e2c1b4f6a8e9d0c1b2a3f4e5d)
 *
 * Uses crypto.randomBytes for cryptographically strong randomness.
 */
export function generateApiKey() {
  const random = crypto.randomBytes(16).toString('hex'); // 32 hex chars
  return `cs_live_${random}`;
}

export default generateApiKey;
