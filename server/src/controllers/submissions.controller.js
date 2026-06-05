import { asyncHandler } from '../utils/asyncHandler.js';
import prisma from '../config/prisma.js';
import { ApiError } from '../middleware/errorHandler.js';
import { analyzeSubmission } from '../services/spamDetection.service.js';
import { submissionsToCsv } from '../services/csv.service.js';
import {
  getClientIp,
  normalizeEmail,
  normalizePhone,
  normalizeMessage,
} from '../utils/normalize.js';

/**
 * POST /api/protect/submit  (public — authenticated by x-api-key)
 * Runs the spam engine, persists the submission, and returns the verdict.
 */
export const protectSubmit = asyncHandler(async (req, res) => {
  const form = req.form; // set by apiKeyMiddleware
  const { name, email, phone, message } = req.body || {};

  // IP is derived from the connection / proxy header — never from the body —
  // so a submitter cannot spoof it past your trusted proxy.
  const ipAddress = getClientIp(req);
  // User agent is metadata only (not used for scoring), so the dashboard test
  // tool may override it via the body; otherwise use the real request header.
  const userAgent = req.body?.userAgent || req.headers['user-agent'] || null;

  const verdict = await analyzeSubmission({
    userId: form.userId,
    formId: form.id,
    ipAddress,
    email,
    phone,
    message,
    userAgent,
  });

  const submission = await prisma.submission.create({
    data: {
      formId: form.id,
      ipAddress,
      userAgent,
      name: name?.trim() || null,
      email: normalizeEmail(email),
      phone: normalizePhone(phone),
      message: normalizeMessage(message),
      rawPayload: req.body || {},
      spamScore: verdict.spamScore,
      status: verdict.status,
      reasons: verdict.reasons,
    },
  });

  res.status(201).json({
    status: verdict.status,
    spamScore: verdict.spamScore,
    reasons: verdict.reasons,
    submissionId: submission.id,
  });
});

/** Build a Prisma `where` clause from log query filters (scoped to the user). */
function buildLogWhere(req) {
  const { search, status, formId, startDate, endDate } = req.query;
  const where = { form: { userId: req.user.id } };

  if (status && ['ALLOWED', 'SUSPICIOUS', 'BLOCKED'].includes(status)) {
    where.status = status;
  }
  if (formId) {
    where.formId = formId;
  }
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) {
      // include the whole end day
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }
  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { ipAddress: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q, mode: 'insensitive' } },
      { message: { contains: q, mode: 'insensitive' } },
      { name: { contains: q, mode: 'insensitive' } },
    ];
  }
  return where;
}

/** GET /api/logs (protected) — paginated, filterable submission logs. */
export const listLogs = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const where = buildLogWhere(req);

  const [total, data] = await Promise.all([
    prisma.submission.count({ where }),
    prisma.submission.findMany({
      where,
      include: { form: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  res.json({
    data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
});

/** GET /api/logs/:id (protected) — full details of one submission. */
export const getLog = asyncHandler(async (req, res) => {
  const submission = await prisma.submission.findUnique({
    where: { id: req.params.id },
    include: { form: { select: { id: true, name: true, userId: true } } },
  });

  if (!submission || submission.form.userId !== req.user.id) {
    throw new ApiError(404, 'Log not found');
  }

  res.json(submission);
});

/** GET /api/logs/export/csv (protected) — export filtered logs as CSV. */
export const exportCsv = asyncHandler(async (req, res) => {
  const where = buildLogWhere(req);
  const submissions = await prisma.submission.findMany({
    where,
    include: { form: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 10000, // safety cap
  });

  const csv = submissionsToCsv(submissions);

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="cybershield-logs.csv"');
  res.send(csv);
});

export default { protectSubmit, listLogs, getLog, exportCsv };
