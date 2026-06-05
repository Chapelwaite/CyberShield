/**
 * Minimal, dependency-free CSV generator.
 * Escapes values per RFC 4180 (wrap in quotes, double internal quotes).
 */

function escapeCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toRow(cells) {
  return cells.map(escapeCell).join(',');
}

/**
 * Convert submissions (each including its `form`) into a CSV string.
 * Columns: Date, Form Name, IP Address, Email, Phone, Message, Spam Score, Status, Reasons
 */
export function submissionsToCsv(submissions) {
  const header = [
    'Date',
    'Form Name',
    'IP Address',
    'Email',
    'Phone',
    'Message',
    'Spam Score',
    'Status',
    'Reasons',
  ];

  const rows = submissions.map((s) =>
    toRow([
      new Date(s.createdAt).toISOString(),
      s.form?.name ?? '',
      s.ipAddress,
      s.email ?? '',
      s.phone ?? '',
      s.message ?? '',
      s.spamScore,
      s.status,
      Array.isArray(s.reasons) ? s.reasons.join('; ') : '',
    ])
  );

  return [toRow(header), ...rows].join('\r\n');
}

export default { submissionsToCsv };
