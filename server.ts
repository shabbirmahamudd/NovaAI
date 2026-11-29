import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import crypto from 'crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface RegistrationInput {
  fullName?: unknown;
  email?: unknown;
  phone?: unknown;
  departmentTrack?: unknown;
  dailyStruggle?: unknown;
  preferredMode?: unknown;
  purpose?: unknown;
}

export type RegistrationStatus = 'pending' | 'confirmed' | 'contacted';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';
export type DeliveryZone = 'dhaka_metro' | 'dhaka_suburb' | 'outside_dhaka' | 'international';
export type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'rocket' | 'card';
export type PaymentStatus =
  | 'pending_cod'
  | 'verification_submitted'
  | 'awaiting_payment'
  | 'paid'
  | 'refunded';
export type OrderCurrency = 'BDT' | 'USD';

export interface OrderTimelineEntry {
  status: OrderStatus;
  label: string;
  timestamp: string;
}

export interface StoredRegistration {
  submissionId: string;
  submittedAt: string;
  updatedAt: string;
  status: RegistrationStatus;
  brand: string;
  product: string;
  model: string;
  priceUsd: number;
  priceBdt: number;
  fullName: string;
  email: string;
  phone: string;
  departmentTrack: string;
  dailyStruggle: string;
  preferredMode: string;
  purpose: string;
  source: string;
  webhookSynced: boolean;
}

export interface StoredOrder {
  orderId: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  product: string;
  model: string;
  strapEdition: string;
  preferredMode: string;
  quantity: number;
  currency: OrderCurrency;
  unitPrice: number;
  shippingFee: number;
  giftWrap: boolean;
  totalAmount: number;
  deliveryZone: DeliveryZone;
  division: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  trxId: string;
  senderNumber: string;
  courierName: string;
  trackingCode: string;
  adminNote: string;
  customerName: string;
  phone: string;
  altPhone: string;
  email: string;
  city: string;
  shippingAddress: string;
  notes: string;
  timeline: OrderTimelineEntry[];
  webhookSynced: boolean;
}

const ALLOWED_MODES = new Set([
  'Study Mode',
  'Office Meeting Mode',
  'Desi Mom Mode',
]);

const ALLOWED_STATUSES = new Set<RegistrationStatus>([
  'pending',
  'confirmed',
  'contacted',
]);

const ALLOWED_ORDER_STATUSES = new Set<OrderStatus>([
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]);

const ALLOWED_PAYMENT_STATUSES = new Set<PaymentStatus>([
  'pending_cod',
  'verification_submitted',
  'awaiting_payment',
  'paid',
  'refunded',
]);

const ALLOWED_STRAP_EDITIONS = new Set([
  'Graphite Ribbed Strap',
  'Midnight Cobalt Strap',
]);

const DELIVERY_SHIPPING: Record<DeliveryZone, { bdt: number; usd: number; label: string }> = {
  dhaka_metro: { bdt: 60, usd: 2, label: 'Dhaka Metro (24h Express)' },
  dhaka_suburb: { bdt: 100, usd: 3, label: 'Dhaka Suburbs (1–2 Days)' },
  outside_dhaka: { bdt: 130, usd: 4, label: 'Outside Dhaka, Bangladesh (2–4 Days)' },
  international: { bdt: 2100, usd: 18, label: 'International Courier (5–8 Days)' },
};

const ALLOWED_PAYMENT_METHODS = new Set<PaymentMethod>([
  'cod',
  'bkash',
  'nagad',
  'rocket',
  'card',
]);

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Order placed and awaiting verification',
  confirmed: 'Order confirmed by NovaTech dispatch desk',
  processing: 'NW-01 unit packed & calibrated for courier',
  shipped: 'Handed over to delivery courier',
  delivered: 'Delivered to customer',
  cancelled: 'Order cancelled',
};

// Salted scrypt verification digests used only when ADMIN_USERNAME / ADMIN_PASSWORD env vars are unset
const FALLBACK_ADMIN_USER_DIGEST =
  '55546069785205e02d42ae6a6586aa9f:8e0cfd281b47652e8b0bbad965efc4b115226e9927dd0dc535580fb82455b9e2';
const FALLBACK_ADMIN_PASS_DIGEST =
  '856ab7b2d5f3e5ec3df72805bbda435b:f5b4ac1033f67054c878e7c05ceeedad318ac8c759ee460e551ce824d5e88898';

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

const DATA_DIR = path.resolve(__dirname, 'data');
const REGISTRATIONS_FILE = path.resolve(DATA_DIR, 'registrations.json');
const ORDERS_FILE = path.resolve(DATA_DIR, 'orders.json');

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

const NOVAWATCH_SYSTEM_INSTRUCTION = `You are the official NovaWatch AI Product Assistant for NovaTech Wearables Ltd.
Help prospective buyers, students, and professionals understand NovaWatch AI (Model NW-01).

Verified product facts (never invent unverified specs, fake warranties, or unauthorized discounts):
- Brand: NovaTech Wearables Ltd.
- Product & Model: NovaWatch AI — Model NW-01
- Launch Price: $149 USD / ৳17,500 BDT (Early-Bird priority allocation; no card payment collected on the registration form)
- Case & Glass: Aerospace-grade Titanium Case + Domed Sapphire Crystal Glass
- Display: 1.45-inch LTPO AMOLED Display (1Hz–60Hz adaptive refresh)
- Battery & Charging: Up to 12 Days Battery Life on a single charge + Magnetic Fast Charging Puck (0–80% in ~35 minutes, included in the box)
- Durability: IP68 Water Resistance (rain, sweat, dust, and everyday submersion)
- Core AI Features:
  1. Excuse Detector & AI Roast Engine: Bilingual Bangla & English voice alerts across three modes — Study Mode, Office Meeting Mode, and Desi Mom Mode.
  2. Smart Meeting & Lecture Summarizer: Buffers spoken audio and generates crisp bullet-point summaries and action items.
  3. Bio-Focus & Nap Blocker: Detects wrist stillness, slump posture, and heart-rate dips to prevent micro-naps and restore focus.
- Compatibility: Android 10+ and iOS 15+ via Bluetooth 5.3 companion app.
- Website navigation tips: Users can test the three roast modes live in the AI Simulator section, filter specs in Capabilities, read FAQs in Pricing & FAQ, or reserve priority batch access in the Early-Bird Registration section.

Tone & Formatting Rules:
- Be concise, helpful, clear, and polite (typically 2–4 short sentences or a brief bullet list).
- Support English, Bangla (বাংলা), or Banglish depending on the language the user writes in.
- Never use emojis or raw markdown asterisks (**). Use plain, clean sentences or simple hyphen bullets. Never fabricate shipping dates, hidden fees, or unverified features.
- If asked something outside NovaWatch AI / productivity wearables, politely steer back to how NW-01 can help.`;

interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  text: string;
}

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-().]/g, '');
  return /^\+?\d{8,15}$/.test(digits);
}

function verifyScryptDigest(candidate: string, storedDigest: string): boolean {
  const [salt, expectedHex] = storedDigest.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(candidate, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function verifyAdminCredentials(username: string, password: string): boolean {
  const envUser = process.env.ADMIN_USERNAME?.trim();
  const envPass = process.env.ADMIN_PASSWORD?.trim();

  if (envUser && envPass) {
    return timingSafeTextEqual(username, envUser) && timingSafeTextEqual(password, envPass);
  }

  return (
    verifyScryptDigest(username, FALLBACK_ADMIN_USER_DIGEST) &&
    verifyScryptDigest(password, FALLBACK_ADMIN_PASS_DIGEST)
  );
}

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SESSION_SECRET;
}

function issueAdminToken(username: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ sub: username, role: 'admin', exp: expiresAt })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

function verifyAdminToken(token: string): { username: string; expiresAt: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  if (!payload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: unknown;
      role?: unknown;
      exp?: unknown;
    };
    if (
      parsed.role !== 'admin' ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return { username: parsed.sub, expiresAt: parsed.exp };
  } catch {
    return null;
  }
}

interface AuthenticatedRequest extends Request {
  adminUser?: string;
}

function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ ok: false, error: 'Admin authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const session = verifyAdminToken(token);
  if (!session) {
    res.status(401).json({ ok: false, error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminUser = session.username;
  next();
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readRegistrations(): StoredRegistration[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(REGISTRATIONS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(REGISTRATIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredRegistration[]) : [];
  } catch {
    return [];
  }
}

function writeRegistrations(items: StoredRegistration[]) {
  ensureDataDir();
  const tempFile = `${REGISTRATIONS_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(items, null, 2), 'utf8');
  fs.renameSync(tempFile, REGISTRATIONS_FILE);
}

function readOrders(): StoredOrder[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(ORDERS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredOrder[]) : [];
  } catch {
    return [];
  }
}

function writeOrders(items: StoredOrder[]) {
  ensureDataDir();
  const tempFile = `${ORDERS_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(items, null, 2), 'utf8');
  fs.renameSync(tempFile, ORDERS_FILE);
}

function sanitizeConversationHistory(
  rawHistory: unknown
): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> {
  const list = Array.isArray(rawHistory) ? rawHistory : [];
  const valid = list
    .slice(-12)
    .filter(
      (item): item is ChatHistoryMessage =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as ChatHistoryMessage).role === 'user' ||
          (item as ChatHistoryMessage).role === 'assistant') &&
        typeof (item as ChatHistoryMessage).text === 'string' &&
        (item as ChatHistoryMessage).text.trim().length > 0
    )
    .map((item) => ({
      role: (item.role === 'assistant' ? 'model' : 'user') as 'user' | 'model',
      parts: [{ text: item.text.trim().slice(0, 1000) }],
    }));

  // Ensure strictly alternating user -> model turns before the final user message
  const normalized: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const turn of valid) {
    if (normalized.length === 0) {
      if (turn.role === 'user') normalized.push(turn);
      continue;
    }
    const last = normalized[normalized.length - 1];
    if (last.role === turn.role) {
      normalized[normalized.length - 1] = turn;
    } else {
      normalized.push(turn);
    }
  }
  if (normalized.length > 0 && normalized[normalized.length - 1].role === 'user') {
    normalized.pop();
  }
  return normalized;
}

function isFatalApiError(err: unknown): { status: number; message: string } | null {
  const apiStatus =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : undefined;
  const message = err instanceof Error ? err.message : 'Unexpected assistant error.';

  if (
    apiStatus === 403 ||
    apiStatus === 400 ||
    message.includes('API_KEY_INVALID') ||
    message.includes('API key not valid') ||
    message.includes('PERMISSION_DENIED')
  ) {
    return {
      status: apiStatus === 400 ? 400 : 403,
      message: 'Assistant API key validation failed. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (apiStatus === 429 || message.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Assistant rate limit reached momentarily. Please wait a few seconds and try again.',
    };
  }
  return null;
}

async function generateChatWithFallback(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>
): Promise<string> {
  const candidates: Array<{ model: string; thinkingLevel: ThinkingLevel; timeoutMs: number }> = [
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 12000 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, timeoutMs: 18000 },
  ];

  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: candidate.model,
          contents,
          config: {
            systemInstruction: NOVAWATCH_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('MODEL_TIMEOUT')), candidate.timeoutMs)
        ),
      ]);
      const text = response.text?.trim();
      if (text) return text;
      lastError = new Error('EMPTY_MODEL_RESPONSE');
    } catch (err) {
      const fatal = isFatalApiError(err);
      if (fatal) throw err;
      lastError = err;
    }
  }
  throw lastError ?? new Error('All model attempts failed.');
}

async function forwardWebhook(
  url: string,
  payload: Record<string, unknown>
): Promise<{ target: string; ok: boolean; status?: number; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'NovaWatch-Launch-Server/1.0',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return {
      target: new URL(url).hostname,
      ok: response.ok,
      status: response.status,
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      target: 'webhook',
      ok: false,
      error: err instanceof Error ? err.message : 'Request failed',
    };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      integrations: {
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
        n8nConfigured: Boolean(process.env.N8N_WEBHOOK_URL?.trim()),
        googleSheetsConfigured: Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim()),
      },
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        ok: false,
        error:
          'The AI Assistant is currently unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body || {}) as {
      message?: unknown;
      history?: unknown;
      stream?: unknown;
    };

    const userMessage = cleanString(body.message, 1000);
    if (!userMessage) {
      res.status(400).json({
        ok: false,
        error: 'Please enter a question before sending.',
      });
      return;
    }

    const formattedHistory = sanitizeConversationHistory(body.history);
    const contents = [
      ...formattedHistory,
      { role: 'user' as const, parts: [{ text: userMessage }] },
    ];
    const ai = getGeminiClient();

    if (body.stream === true) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const writeEvent = (event: string, data: Record<string, unknown>) => {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      try {
        let streamedText = '';
        const streamModels: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
          { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
          { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
        ];

        for (const candidate of streamModels) {
          try {
            const stream = await ai.models.generateContentStream({
              model: candidate.model,
              contents,
              config: {
                systemInstruction: NOVAWATCH_SYSTEM_INSTRUCTION,
                thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
              },
            });

            for await (const chunk of stream) {
              const delta = chunk.text;
              if (delta) {
                streamedText += delta;
                writeEvent('chunk', { text: delta });
              }
            }
            if (streamedText.trim()) break;
          } catch (err) {
            const fatal = isFatalApiError(err);
            if (fatal || streamedText.length > 0) {
              throw err;
            }
          }
        }

        if (!streamedText.trim()) {
          writeEvent('error', {
            error: 'The assistant returned an empty response. Please try again.',
          });
        } else {
          writeEvent('done', { ok: true });
        }
      } catch (err) {
        const fatal = isFatalApiError(err);
        console.error('Gemini stream /api/chat error:', err);
        writeEvent('error', {
          error:
            fatal?.message ||
            'Unable to reach the NovaWatch Assistant right now. Please try again.',
        });
      } finally {
        res.end();
      }
      return;
    }

    try {
      const replyText = await generateChatWithFallback(ai, contents);
      res.json({
        ok: true,
        reply: replyText,
      });
    } catch (err) {
      const fatal = isFatalApiError(err);
      const message = err instanceof Error ? err.message : 'Unexpected assistant error.';
      console.error('Gemini /api/chat error:', message);

      if (fatal) {
        res.status(fatal.status).json({ ok: false, error: fatal.message });
        return;
      }

      if (message.includes('NOT_FOUND')) {
        res.status(404).json({
          ok: false,
          error: 'Assistant model endpoint was not found. Please verify model configuration.',
        });
        return;
      }

      res.status(502).json({
        ok: false,
        error: 'Unable to reach the NovaWatch Assistant right now. Please try again.',
      });
    }
  });

  app.post('/api/registrations', async (req: Request, res: Response) => {
    const body = (req.body || {}) as RegistrationInput;

    const fullName = cleanString(body.fullName, 120);
    const email = cleanString(body.email, 160).toLowerCase();
    const phone = cleanString(body.phone, 32);
    const departmentTrack = cleanString(body.departmentTrack, 120);
    const dailyStruggle = cleanString(body.dailyStruggle, 160);
    const preferredMode = cleanString(body.preferredMode, 60);
    const purpose = cleanString(body.purpose, 600);

    const fieldErrors: Record<string, string> = {};

    if (fullName.length < 2) {
      fieldErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!isValidEmail(email)) {
      fieldErrors.email = 'Please provide a valid email address.';
    }
    if (!isValidPhone(phone)) {
      fieldErrors.phone = 'Please enter a valid phone number (8 to 15 digits).';
    }
    if (!departmentTrack) {
      fieldErrors.departmentTrack = 'Please select or enter your department or skill track.';
    }
    if (!dailyStruggle) {
      fieldErrors.dailyStruggle = 'Please select your biggest daily productivity struggle.';
    }
    if (!ALLOWED_MODES.has(preferredMode)) {
      fieldErrors.preferredMode = 'Please choose a valid Watch AI Mode.';
    }
    if (purpose.length < 10) {
      fieldErrors.purpose = 'Please describe your purpose in at least 10 characters.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        ok: false,
        message: 'Validation failed. Please review the highlighted fields.',
        fieldErrors,
      });
      return;
    }

    const submissionId = `NW01-${Date.now().toString(36).toUpperCase()}`;
    const submittedAt = new Date().toISOString();

    const webhookPayload = {
      submissionId,
      submittedAt,
      brand: 'NovaTech Wearables Ltd.',
      product: 'NovaWatch AI',
      model: 'NW-01',
      priceUsd: 149,
      priceBdt: 17500,
      fullName,
      email,
      phone,
      departmentTrack,
      dailyStruggle,
      preferredMode,
      purpose,
      source: 'novawatch-early-bird-web',
    };

    const n8nUrl = process.env.N8N_WEBHOOK_URL?.trim();
    const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();

    const deliveryResults: Array<{
      channel: 'n8n' | 'google_sheets';
      ok: boolean;
      status?: number;
      error?: string;
    }> = [];

    if (n8nUrl) {
      const result = await forwardWebhook(n8nUrl, webhookPayload);
      deliveryResults.push({
        channel: 'n8n',
        ok: result.ok,
        status: result.status,
        error: result.error,
      });
    }

    if (sheetsUrl) {
      const result = await forwardWebhook(sheetsUrl, webhookPayload);
      deliveryResults.push({
        channel: 'google_sheets',
        ok: result.ok,
        status: result.status,
        error: result.error,
      });
    }

    const anyConfigured = Boolean(n8nUrl || sheetsUrl);
    const anySucceeded = deliveryResults.some((item) => item.ok);

    // Save to server registration store for the Admin Panel
    const storedRecord: StoredRegistration = {
      ...webhookPayload,
      status: 'pending',
      updatedAt: submittedAt,
      webhookSynced: anySucceeded,
    };
    const existing = readRegistrations();
    writeRegistrations([storedRecord, ...existing]);

    if (anyConfigured && !anySucceeded) {
      res.status(200).json({
        ok: true,
        persisted: true,
        integrationStatus: 'webhook_failed',
        message:
          'Saved to the NovaWatch Admin Panel, though the external n8n/Google Sheets webhook did not respond.',
        deliveryResults,
        webhookPayload,
      });
      return;
    }

    res.status(200).json({
      ok: true,
      persisted: true,
      integrationStatus: anySucceeded ? 'synced_to_webhook' : 'validated_preview_only',
      message: anySucceeded
        ? 'Early-bird registration saved to the NovaWatch Admin Panel and synced to your connected webhook.'
        : 'Early-bird registration saved to the NovaWatch Admin Panel. Connect N8N_WEBHOOK_URL or GOOGLE_SHEETS_WEBHOOK_URL anytime for external sheet syncing.',
      deliveryResults,
      webhookPayload,
    });
  });

  // --- Admin Panel Routes ---
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    const record = loginAttempts.get(clientIp);
    if (record && now < record.resetAt && record.count >= 12) {
      res.status(429).json({
        ok: false,
        error: 'Too many failed login attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = (req.body || {}) as { username?: unknown; password?: unknown };
    const username = cleanString(body.username, 80);
    const password = typeof body.password === 'string' ? body.password.slice(0, 128) : '';

    if (!username || !password || !verifyAdminCredentials(username, password)) {
      const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
      loginAttempts.set(clientIp, { count: nextCount, resetAt: now + 10 * 60 * 1000 });
      res.status(401).json({
        ok: false,
        error: 'Invalid admin username or password.',
      });
      return;
    }

    loginAttempts.delete(clientIp);
    const { token, expiresAt } = issueAdminToken(username);
    res.json({
      ok: true,
      token,
      username,
      expiresAt,
    });
  });

  app.get('/api/admin/session', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({
      ok: true,
      username: req.adminUser,
    });
  });

  app.get('/api/admin/registrations', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const registrations = readRegistrations();
    const byMode: Record<string, number> = {
      'Study Mode': 0,
      'Office Meeting Mode': 0,
      'Desi Mom Mode': 0,
    };
    const byStatus: Record<RegistrationStatus, number> = {
      pending: 0,
      confirmed: 0,
      contacted: 0,
    };

    for (const item of registrations) {
      if (item.preferredMode in byMode) {
        byMode[item.preferredMode] += 1;
      }
      if (item.status in byStatus) {
        byStatus[item.status] += 1;
      }
    }

    res.json({
      ok: true,
      adminUser: req.adminUser,
      registrations,
      stats: {
        total: registrations.length,
        byMode,
        byStatus,
      },
      integrations: {
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
        n8nConfigured: Boolean(process.env.N8N_WEBHOOK_URL?.trim()),
        googleSheetsConfigured: Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim()),
      },
    });
  });

  app.patch('/api/admin/registrations/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const submissionId = cleanString(req.params.id, 64);
    const body = (req.body || {}) as { status?: unknown };
    const status = cleanString(body.status, 32) as RegistrationStatus;

    if (!ALLOWED_STATUSES.has(status)) {
      res.status(400).json({ ok: false, error: 'Invalid status value.' });
      return;
    }

    const registrations = readRegistrations();
    const idx = registrations.findIndex((r) => r.submissionId === submissionId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'Registration record not found.' });
      return;
    }

    registrations[idx] = {
      ...registrations[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    writeRegistrations(registrations);

    res.json({
      ok: true,
      registration: registrations[idx],
    });
  });

  app.delete('/api/admin/registrations/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const submissionId = cleanString(req.params.id, 64);
    const registrations = readRegistrations();
    const next = registrations.filter((r) => r.submissionId !== submissionId);

    if (next.length === registrations.length) {
      res.status(404).json({ ok: false, error: 'Registration record not found.' });
      return;
    }

    writeRegistrations(next);
    res.json({ ok: true, deletedId: submissionId });
  });

  // --- Customer Order Placement, Payment Proof, Cancel & Tracking Routes ---
  const matchesOrderOwner = (order: StoredOrder, rawContact: string): boolean => {
    const contact = rawContact.trim().toLowerCase();
    if (!contact) return false;
    const normalizePhone = (v: string) => v.replace(/[\s\-().+]/g, '');
    const normalizedContactPhone = normalizePhone(contact);
    const emailMatch = order.email.toLowerCase() === contact;
    const primaryMatch =
      normalizedContactPhone.length >= 6 &&
      normalizePhone(order.phone).endsWith(normalizedContactPhone.slice(-8));
    const altMatch =
      Boolean(order.altPhone) &&
      normalizedContactPhone.length >= 6 &&
      normalizePhone(order.altPhone).endsWith(normalizedContactPhone.slice(-8));
    return emailMatch || primaryMatch || altMatch;
  };

  app.get('/api/orders/payment-config', (_req: Request, res: Response) => {
    const bkashEnv = process.env.MERCHANT_BKASH_NUMBER?.trim();
    const nagadEnv = process.env.MERCHANT_NAGAD_NUMBER?.trim();
    const rocketEnv = process.env.MERCHANT_ROCKET_NUMBER?.trim();
    res.json({
      ok: true,
      wallets: {
        bkash: {
          accountNumber: bkashEnv || '01700-000001',
          accountType: bkashEnv ? 'Merchant' : 'Preview Merchant',
          isConfigured: Boolean(bkashEnv),
        },
        nagad: {
          accountNumber: nagadEnv || '01700-000002',
          accountType: nagadEnv ? 'Merchant' : 'Preview Merchant',
          isConfigured: Boolean(nagadEnv),
        },
        rocket: {
          accountNumber: rocketEnv || '01700-0000039',
          accountType: rocketEnv ? 'Merchant' : 'Preview Merchant',
          isConfigured: Boolean(rocketEnv),
        },
      },
    });
  });

  app.post('/api/orders', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;

    const customerName = cleanString(body.customerName, 120);
    const phone = cleanString(body.phone, 32);
    const altPhone = cleanString(body.altPhone, 32);
    const email = cleanString(body.email, 160).toLowerCase();
    const division = cleanString(body.division, 60) || 'Dhaka';
    const city = cleanString(body.city, 80);
    const shippingAddress = cleanString(body.shippingAddress, 300);
    const notes = cleanString(body.notes, 300);
    const giftWrap = body.giftWrap === true;

    const strapEdition = cleanString(body.strapEdition, 60) || 'Graphite Ribbed Strap';
    const preferredMode = cleanString(body.preferredMode, 60) || 'Study Mode';
    const currency: OrderCurrency = body.currency === 'USD' ? 'USD' : 'BDT';
    const deliveryZone = cleanString(body.deliveryZone, 32) as DeliveryZone;
    const paymentMethod = cleanString(body.paymentMethod, 32) as PaymentMethod;
    const trxId = cleanString(body.trxId, 40).toUpperCase();
    const senderNumber = cleanString(body.senderNumber, 32);
    const rawQty = Number(body.quantity);
    const quantity = Number.isInteger(rawQty) ? rawQty : 0;

    const fieldErrors: Record<string, string> = {};

    if (customerName.length < 2) {
      fieldErrors.customerName = 'Please enter your full name (at least 2 characters).';
    }
    if (!isValidPhone(phone)) {
      fieldErrors.phone = 'Please enter a valid primary phone number (8–15 digits).';
    }
    if (altPhone && !isValidPhone(altPhone)) {
      fieldErrors.altPhone = 'Alternative phone must be 8–15 digits or left empty.';
    }
    if (!isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address for order invoice & updates.';
    }
    if (city.length < 2) {
      fieldErrors.city = 'Please enter your area, thana, or district.';
    }
    if (shippingAddress.length < 8) {
      fieldErrors.shippingAddress = 'Please enter your complete house, road, and area address.';
    }
    if (quantity < 1 || quantity > 10) {
      fieldErrors.quantity = 'Order quantity must be between 1 and 10 units.';
    }
    if (!(deliveryZone in DELIVERY_SHIPPING)) {
      fieldErrors.deliveryZone = 'Please select a valid delivery zone.';
    }
    if (!ALLOWED_PAYMENT_METHODS.has(paymentMethod)) {
      fieldErrors.paymentMethod = 'Please choose a payment method.';
    }
    if (!ALLOWED_MODES.has(preferredMode)) {
      fieldErrors.preferredMode = 'Please choose a valid Watch AI Mode.';
    }
    if (!ALLOWED_STRAP_EDITIONS.has(strapEdition)) {
      fieldErrors.strapEdition = 'Please select a valid strap finish.';
    }
    if (trxId && !/^[A-Z0-9]{6,30}$/.test(trxId)) {
      fieldErrors.trxId = 'Transaction ID must be 6–30 letters/numbers (e.g., BKH7A9X21M).';
    }
    if (senderNumber && !isValidPhone(senderNumber)) {
      fieldErrors.senderNumber = 'Enter a valid sender wallet mobile number.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        ok: false,
        message: 'Please fix the highlighted checkout details.',
        fieldErrors,
      });
      return;
    }

    // Authoritative server-side pricing calculation
    const unitPrice = currency === 'USD' ? 149 : 17500;
    const shippingFee =
      currency === 'USD'
        ? DELIVERY_SHIPPING[deliveryZone].usd
        : DELIVERY_SHIPPING[deliveryZone].bdt;
    const totalAmount = unitPrice * quantity + shippingFee;

    let paymentStatus: PaymentStatus = 'pending_cod';
    if (paymentMethod === 'cod') {
      paymentStatus = 'pending_cod';
    } else if (paymentMethod === 'card') {
      paymentStatus = 'awaiting_payment';
    } else {
      paymentStatus = trxId ? 'verification_submitted' : 'awaiting_payment';
    }

    const randomCode = crypto.randomBytes(2).toString('hex').toUpperCase();
    const orderId = `ORD-NW01-${Date.now().toString(36).toUpperCase()}-${randomCode}`;
    const nowIso = new Date().toISOString();

    const newOrder: StoredOrder = {
      orderId,
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'pending',
      product: 'NovaWatch AI',
      model: 'NW-01',
      strapEdition,
      preferredMode,
      quantity,
      currency,
      unitPrice,
      shippingFee,
      giftWrap,
      totalAmount,
      deliveryZone,
      division,
      paymentMethod,
      paymentStatus,
      trxId,
      senderNumber,
      courierName: '',
      trackingCode: '',
      adminNote: '',
      customerName,
      phone,
      altPhone,
      email,
      city,
      shippingAddress,
      notes,
      timeline: [
        {
          status: 'pending',
          label: ORDER_STATUS_LABELS.pending,
          timestamp: nowIso,
        },
      ],
      webhookSynced: false,
    };

    const webhookPayload = {
      recordType: 'customer_order',
      ...newOrder,
    };

    const n8nUrl = process.env.N8N_WEBHOOK_URL?.trim();
    const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
    let webhookSynced = false;

    if (n8nUrl) {
      const r = await forwardWebhook(n8nUrl, webhookPayload);
      if (r.ok) webhookSynced = true;
    }
    if (sheetsUrl) {
      const r = await forwardWebhook(sheetsUrl, webhookPayload);
      if (r.ok) webhookSynced = true;
    }

    newOrder.webhookSynced = webhookSynced;
    const existingOrders = readOrders();
    writeOrders([newOrder, ...existingOrders]);

    res.status(201).json({
      ok: true,
      message: 'Order placed successfully. Save your Order ID to track delivery anytime.',
      order: newOrder,
    });
  });

  app.get('/api/orders/track', (req: Request, res: Response) => {
    const orderId = cleanString(req.query.orderId, 64).toUpperCase();
    const contact = cleanString(req.query.contact, 160);

    if (!orderId || !contact) {
      res.status(400).json({
        ok: false,
        error: 'Enter both your Order ID and matching phone number or email address.',
      });
      return;
    }

    const orders = readOrders();
    const match = orders.find(
      (o) => o.orderId.toUpperCase() === orderId && matchesOrderOwner(o, contact)
    );

    if (!match) {
      res.status(404).json({
        ok: false,
        error: 'No order found matching that Order ID and phone/email.',
      });
      return;
    }

    res.json({
      ok: true,
      order: {
        orderId: match.orderId,
        createdAt: match.createdAt,
        updatedAt: match.updatedAt,
        status: match.status,
        product: match.product,
        model: match.model,
        strapEdition: match.strapEdition,
        preferredMode: match.preferredMode,
        quantity: match.quantity,
        currency: match.currency,
        unitPrice: match.unitPrice,
        shippingFee: match.shippingFee,
        giftWrap: match.giftWrap,
        totalAmount: match.totalAmount,
        deliveryZone: match.deliveryZone,
        division: match.division,
        paymentMethod: match.paymentMethod,
        paymentStatus: match.paymentStatus,
        trxId: match.trxId,
        courierName: match.courierName,
        trackingCode: match.trackingCode,
        adminNote: match.adminNote,
        city: match.city,
        customerName: match.customerName,
        timeline: match.timeline,
      },
    });
  });

  app.post('/api/orders/:id/payment-proof', (req: Request, res: Response) => {
    const orderId = cleanString(req.params.id, 64).toUpperCase();
    const body = (req.body || {}) as Record<string, unknown>;
    const contact = cleanString(body.contact, 160);
    const trxId = cleanString(body.trxId, 40).toUpperCase();
    const senderNumber = cleanString(body.senderNumber, 32);

    if (!contact) {
      res.status(400).json({ ok: false, error: 'Matching phone or email is required.' });
      return;
    }
    if (!/^[A-Z0-9]{6,30}$/.test(trxId)) {
      res.status(400).json({
        ok: false,
        error: 'Enter a valid Transaction ID (6–30 letters or digits).',
      });
      return;
    }
    if (!isValidPhone(senderNumber)) {
      res.status(400).json({
        ok: false,
        error: 'Enter the wallet mobile number used for this transaction.',
      });
      return;
    }

    const orders = readOrders();
    const idx = orders.findIndex(
      (o) => o.orderId.toUpperCase() === orderId && matchesOrderOwner(o, contact)
    );
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'Matching order not found.' });
      return;
    }
    if (orders[idx].status === 'cancelled') {
      res.status(400).json({ ok: false, error: 'Cannot submit payment for a cancelled order.' });
      return;
    }

    orders[idx] = {
      ...orders[idx],
      trxId,
      senderNumber,
      paymentStatus: 'verification_submitted',
      updatedAt: new Date().toISOString(),
    };
    writeOrders(orders);

    res.json({
      ok: true,
      message: 'Payment TrxID submitted. Our verification desk will confirm it shortly.',
      order: orders[idx],
    });
  });

  app.post('/api/orders/:id/switch-payment', (req: Request, res: Response) => {
    const orderId = cleanString(req.params.id, 64).toUpperCase();
    const body = (req.body || {}) as Record<string, unknown>;
    const contact = cleanString(body.contact, 160);
    const paymentMethod = cleanString(body.paymentMethod, 32) as PaymentMethod;

    if (!contact) {
      res.status(400).json({ ok: false, error: 'Matching phone or email is required.' });
      return;
    }
    if (!ALLOWED_PAYMENT_METHODS.has(paymentMethod)) {
      res.status(400).json({ ok: false, error: 'Invalid payment method.' });
      return;
    }

    const orders = readOrders();
    const idx = orders.findIndex(
      (o) => o.orderId.toUpperCase() === orderId && matchesOrderOwner(o, contact)
    );
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'Matching order not found.' });
      return;
    }
    if (orders[idx].status === 'cancelled' || orders[idx].paymentStatus === 'paid') {
      res.status(400).json({
        ok: false,
        error: 'Payment method cannot be changed for this order.',
      });
      return;
    }

    const nextPaymentStatus: PaymentStatus =
      paymentMethod === 'cod' ? 'pending_cod' : 'awaiting_payment';

    orders[idx] = {
      ...orders[idx],
      paymentMethod,
      paymentStatus: nextPaymentStatus,
      trxId: '',
      senderNumber: '',
      updatedAt: new Date().toISOString(),
    };
    writeOrders(orders);

    res.json({
      ok: true,
      message:
        paymentMethod === 'cod'
          ? 'Switched to Cash on Delivery.'
          : `Payment method updated to ${paymentMethod.toUpperCase()}.`,
      order: orders[idx],
    });
  });

  app.post('/api/orders/:id/cancel', (req: Request, res: Response) => {
    const orderId = cleanString(req.params.id, 64).toUpperCase();
    const body = (req.body || {}) as Record<string, unknown>;
    const contact = cleanString(body.contact, 160);

    if (!contact) {
      res.status(400).json({ ok: false, error: 'Matching phone or email is required.' });
      return;
    }

    const orders = readOrders();
    const idx = orders.findIndex(
      (o) => o.orderId.toUpperCase() === orderId && matchesOrderOwner(o, contact)
    );
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'Matching order not found.' });
      return;
    }
    if (orders[idx].status !== 'pending') {
      res.status(400).json({
        ok: false,
        error: `Orders already marked "${orders[idx].status}" cannot be self-cancelled online.`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    orders[idx] = {
      ...orders[idx],
      status: 'cancelled',
      updatedAt: nowIso,
      timeline: [
        ...(orders[idx].timeline || []),
        {
          status: 'cancelled',
          label: 'Cancelled by customer before dispatch confirmation',
          timestamp: nowIso,
        },
      ],
    };
    writeOrders(orders);

    res.json({ ok: true, status: 'cancelled', timeline: orders[idx].timeline });
  });

  app.get('/api/admin/orders', requireAdminAuth, (_req: AuthenticatedRequest, res: Response) => {
    const orders = readOrders();
    const byStatus: Record<OrderStatus, number> = {
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    const byPaymentStatus: Record<PaymentStatus, number> = {
      pending_cod: 0,
      verification_submitted: 0,
      awaiting_payment: 0,
      paid: 0,
      refunded: 0,
    };
    let totalUnits = 0;
    let totalBdt = 0;
    let totalUsd = 0;
    let paidBdt = 0;
    let paidUsd = 0;

    for (const order of orders) {
      if (order.status in byStatus) byStatus[order.status] += 1;
      if (order.paymentStatus in byPaymentStatus) byPaymentStatus[order.paymentStatus] += 1;

      if (order.status !== 'cancelled') {
        totalUnits += order.quantity;
        if (order.currency === 'USD') {
          totalUsd += order.totalAmount;
          if (order.paymentStatus === 'paid') paidUsd += order.totalAmount;
        } else {
          totalBdt += order.totalAmount;
          if (order.paymentStatus === 'paid') paidBdt += order.totalAmount;
        }
      }
    }

    res.json({
      ok: true,
      orders,
      stats: {
        total: orders.length,
        totalUnits,
        totalBdt,
        totalUsd,
        paidBdt,
        paidUsd,
        byStatus,
        byPaymentStatus,
      },
    });
  });

  app.patch('/api/admin/orders/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const orderId = cleanString(req.params.id, 64);
    const body = (req.body || {}) as {
      status?: unknown;
      paymentStatus?: unknown;
      courierName?: unknown;
      trackingCode?: unknown;
      adminNote?: unknown;
    };

    const orders = readOrders();
    const idx = orders.findIndex((o) => o.orderId === orderId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'Order not found.' });
      return;
    }

    const current = orders[idx];
    const nextStatus =
      body.status !== undefined ? (cleanString(body.status, 32) as OrderStatus) : current.status;
    const nextPaymentStatus =
      body.paymentStatus !== undefined
        ? (cleanString(body.paymentStatus, 32) as PaymentStatus)
        : current.paymentStatus;

    if (!ALLOWED_ORDER_STATUSES.has(nextStatus)) {
      res.status(400).json({ ok: false, error: 'Invalid order status.' });
      return;
    }
    if (!ALLOWED_PAYMENT_STATUSES.has(nextPaymentStatus)) {
      res.status(400).json({ ok: false, error: 'Invalid payment status.' });
      return;
    }

    const courierName =
      body.courierName !== undefined ? cleanString(body.courierName, 80) : current.courierName;
    const trackingCode =
      body.trackingCode !== undefined
        ? cleanString(body.trackingCode, 80)
        : current.trackingCode;
    const adminNote =
      body.adminNote !== undefined ? cleanString(body.adminNote, 240) : current.adminNote;

    const nowIso = new Date().toISOString();
    const timeline = Array.isArray(current.timeline) ? [...current.timeline] : [];
    if (nextStatus !== current.status) {
      timeline.push({
        status: nextStatus,
        label: ORDER_STATUS_LABELS[nextStatus],
        timestamp: nowIso,
      });
    }

    orders[idx] = {
      ...current,
      status: nextStatus,
      paymentStatus: nextPaymentStatus,
      courierName,
      trackingCode,
      adminNote,
      timeline,
      updatedAt: nowIso,
    };
    writeOrders(orders);

    res.json({ ok: true, order: orders[idx] });
  });

  app.delete('/api/admin/orders/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
    const orderId = cleanString(req.params.id, 64);
    const orders = readOrders();
    const next = orders.filter((o) => o.orderId !== orderId);

    if (next.length === orders.length) {
      res.status(404).json({ ok: false, error: 'Order not found.' });
      return;
    }

    writeOrders(next);
    res.json({ ok: true, deletedId: orderId });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`NovaWatch AI server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
