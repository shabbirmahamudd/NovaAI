import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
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

const ALLOWED_MODES = new Set([
  'Study Mode',
  'Office Meeting Mode',
  'Desi Mom Mode',
]);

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
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      integrations: {
        n8nConfigured: Boolean(process.env.N8N_WEBHOOK_URL?.trim()),
        googleSheetsConfigured: Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim()),
      },
    });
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

    if (anyConfigured && !anySucceeded) {
      res.status(502).json({
        ok: false,
        persisted: false,
        integrationStatus: 'webhook_failed',
        message:
          'Your inquiry passed validation, but the configured external webhook did not accept the request.',
        deliveryResults,
        webhookPayload,
      });
      return;
    }

    res.status(200).json({
      ok: true,
      persisted: anySucceeded,
      integrationStatus: anySucceeded ? 'synced_to_webhook' : 'validated_preview_only',
      message: anySucceeded
        ? 'Early-bird registration validated and delivered to connected integration webhook.'
        : 'Registration validated and formatted for n8n & Google Sheets. No live webhook URL is connected yet, so no external database record was created.',
      deliveryResults,
      webhookPayload,
    });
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
