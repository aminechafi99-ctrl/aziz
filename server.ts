import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const BOOTSTRAPPED_ADMIN_EMAIL = 'aminechafi99@gmail.com';

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseConfig(): FirebaseAppletConfig {
  const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
  const raw = fs.readFileSync(cfgPath, 'utf-8');
  return JSON.parse(raw) as FirebaseAppletConfig;
}

const firebaseConfig = loadFirebaseConfig();
const FIREBASE_PROJECT_ID = firebaseConfig.projectId;

// Runtime-only webhook / proof secrets (generated ephemerally if external secrets are not injected)
const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
function getStripeWebhookSecret(): string {
  return process.env.STRIPE_WEBHOOK_SECRET || RUNTIME_FALLBACK_SECRET;
}
function getEmailWebhookSecret(): string {
  return process.env.EMAIL_WEBHOOK_SECRET || RUNTIME_FALLBACK_SECRET;
}

interface VerifiedAuthUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  name: string;
  isAdmin: boolean;
}

interface AuthenticatedRequest extends Request {
  authUser?: VerifiedAuthUser;
}

// --- Google Public Key Cache for Firebase ID Token Verification ---
let cachedCerts: Record<string, string> = {};
let cachedCertsExpiresAt = 0;

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (now < cachedCertsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
  );
  if (!resp.ok) {
    throw new Error(`Unable to fetch Firebase public keys (${resp.status})`);
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = (await resp.json()) as Record<string, string>;
  cachedCertsExpiresAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf-8')) as T;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedAuthUser> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerB64);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token algorithm or missing key ID');
  }

  const certs = await fetchGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Unknown Firebase signing key ID');
  }

  const signingInput = `${headerB64}.${payloadB64}`;
  const sigNorm = sigB64.replace(/-/g, '+').replace(/_/g, '/');
  const sigPadded = sigNorm.padEnd(sigNorm.length + ((4 - (sigNorm.length % 4)) % 4), '=');
  const sigBuf = Buffer.from(sigPadded, 'base64');

  const isSignatureValid = crypto.verify(
    'RSA-SHA256',
    Buffer.from(signingInput, 'utf-8'),
    certPem,
    sigBuf,
  );
  if (!isSignatureValid) {
    throw new Error('Invalid Firebase token signature');
  }

  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
    name?: string;
  }>(payloadB64);

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;

  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error('Token audience mismatch');
  }
  if (payload.iss !== expectedIssuer) {
    throw new Error('Token issuer mismatch');
  }
  if (!payload.sub || payload.sub.length > 128) {
    throw new Error('Invalid token subject');
  }
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('Expired Firebase ID token');
  }
  if (!payload.iat || payload.iat > nowSec + 300) {
    throw new Error('Token issued in the future');
  }
  if (payload.email_verified !== true) {
    throw new Error('Verified email required');
  }

  const email = (payload.email || '').trim().toLowerCase();
  return {
    uid: payload.sub,
    email,
    emailVerified: true,
    name: payload.name || email.split('@')[0] || 'Client',
    isAdmin: email === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
  };
}

async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication Bearer token required' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: 'Empty authentication token' });
    return;
  }
  try {
    req.authUser = await verifyFirebaseIdToken(token);
    next();
  } catch (err) {
    res.status(401).json({
      error: err instanceof Error ? err.message : 'Invalid Firebase ID token',
    });
  }
}

function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  if (!req.authUser.isAdmin) {
    res.status(403).json({ error: 'Administrator privileges required' });
    return;
  }
  next();
}

// --- Cryptographic Webhook Signature Verification ---

export function signStripePayload(rawPayload: string, secret: string, timestampSec?: number): string {
  const ts = timestampSec ?? Math.floor(Date.now() / 1000);
  const digest = crypto
    .createHmac('sha256', secret)
    .update(`${ts}.${rawPayload}`, 'utf-8')
    .digest('hex');
  return `t=${ts},v1=${digest}`;
}

export function verifyStripeSignature(
  rawBody: Buffer,
  sigHeader: string | undefined,
  secret: string,
): boolean {
  if (!sigHeader || !secret) return false;
  const parts = sigHeader.split(',').map((p) => p.trim());
  const tsPart = parts.find((p) => p.startsWith('t='));
  const v1Parts = parts.filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  if (!tsPart || v1Parts.length === 0) return false;

  const ts = Number(tsPart.slice(2));
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(ts) || Math.abs(nowSec - ts) > 300) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(`${ts}.${rawBody.toString('utf-8')}`, 'utf-8')
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  return v1Parts.some((candidate) => {
    try {
      const candidateBuf = Buffer.from(candidate, 'hex');
      return (
        candidateBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(candidateBuf, expectedBuf)
      );
    } catch {
      return false;
    }
  });
}

export function signEmailWebhookPayload(
  rawPayload: string,
  secret: string,
  svixId: string,
  timestampSec?: number,
): string {
  const ts = timestampSec ?? Math.floor(Date.now() / 1000);
  const keyBytes = secret.startsWith('whsec_')
    ? Buffer.from(secret.slice(6), 'base64')
    : Buffer.from(secret, 'utf-8');
  const digestB64 = crypto
    .createHmac('sha256', keyBytes)
    .update(`${svixId}.${ts}.${rawPayload}`, 'utf-8')
    .digest('base64');
  return `v1,${digestB64}`;
}

export function verifyEmailWebhookSignature(
  rawBody: Buffer,
  secret: string,
  headers: {
    svixId?: string;
    svixTimestamp?: string;
    svixSignature?: string;
    fallbackSignature?: string;
  },
): boolean {
  if (!secret) return false;

  // Resend / Svix verification
  if (headers.svixId && headers.svixTimestamp && headers.svixSignature) {
    const ts = Number(headers.svixTimestamp);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(ts) || Math.abs(nowSec - ts) > 300) return false;

    const keyBytes = secret.startsWith('whsec_')
      ? Buffer.from(secret.slice(6), 'base64')
      : Buffer.from(secret, 'utf-8');
    const expectedB64 = crypto
      .createHmac('sha256', keyBytes)
      .update(`${headers.svixId}.${ts}.${rawBody.toString('utf-8')}`, 'utf-8')
      .digest('base64');
    const expectedBuf = Buffer.from(expectedB64, 'utf-8');

    const signatures = headers.svixSignature.split(' ').map((s) => s.trim());
    return signatures.some((entry) => {
      const [, sigValue] = entry.split(',');
      if (!sigValue) return false;
      const candBuf = Buffer.from(sigValue, 'utf-8');
      return (
        candBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(candBuf, expectedBuf)
      );
    });
  }

  // Fallback generic HMAC format (t=...,v1=...)
  return verifyStripeSignature(rawBody, headers.fallbackSignature, secret);
}

// --- Authoritative Sync Queue & Idempotency Tracking ---
export interface ServerSyncEvent {
  syncId: string;
  kind: 'stripe_webhook' | 'email_webhook';
  externalEventId: string;
  eventType: string;
  signatureVerified: boolean;
  receivedAt: string;
  acknowledged: boolean;
  payload: Record<string, unknown>;
}

const processedStripeEventIds = new Set<string>();
const processedEmailEventIds = new Set<string>();
const syncEventsQueue: ServerSyncEvent[] = [];

function enqueueSyncEvent(event: Omit<ServerSyncEvent, 'syncId' | 'receivedAt' | 'acknowledged'>): ServerSyncEvent {
  const created: ServerSyncEvent = {
    ...event,
    syncId: `sync_${crypto.randomBytes(6).toString('hex')}`,
    receivedAt: new Date().toISOString(),
    acknowledged: false,
  };
  syncEventsQueue.unshift(created);
  if (syncEventsQueue.length > 200) {
    syncEventsQueue.length = 200;
  }
  return created;
}

// --- Authoritative Product Price Defaults (CAD) ---
const PRODUCT_CATALOG_PRICES: Record<string, { name: string; defaultPriceCad: number }> = {
  consultation: { name: 'Consultation Stratégique 1-on-1', defaultPriceCad: 150 },
  masterclass: { name: 'Masterclass +100K Canadian', defaultPriceCad: 97 },
  workshop: { name: 'The 60% to Market-Ready Experience', defaultPriceCad: 290 },
};

async function dispatchResendEmail(params: {
  toEmail: string;
  toName: string;
  subject: string;
  htmlBody: string;
  textBody: string;
}): Promise<{
  ok: boolean;
  deliveryStatus: 'sent' | 'failed';
  providerMessageId: string;
  errorDetails: string;
}> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const fromAddress = (process.env.EMAIL_FROM || 'Aziz Chafi <onboarding@resend.dev>').trim();

  if (!apiKey) {
    return {
      ok: false,
      deliveryStatus: 'failed',
      providerMessageId: '',
      errorDetails:
        'RESEND_API_KEY non configuré sur le serveur. Ajoutez RESEND_API_KEY puis cliquez sur Réessayer.',
    };
  }

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [`${params.toName} <${params.toEmail}>`],
        subject: params.subject,
        html: params.htmlBody,
        text: params.textBody,
      }),
    });

    const data = (await resp.json()) as { id?: string; message?: string; name?: string };
    if (!resp.ok || !data.id) {
      return {
        ok: false,
        deliveryStatus: 'failed',
        providerMessageId: '',
        errorDetails: data.message || `Resend HTTP ${resp.status}`,
      };
    }

    // IMPORTANT: Resend API acceptance means 'sent', NEVER 'delivered' or 'opened'.
    // 'delivered' / 'opened' / 'bounced' / 'clicked' arrive solely via verified webhook.
    return {
      ok: true,
      deliveryStatus: 'sent',
      providerMessageId: data.id,
      errorDetails: '',
    };
  } catch (err) {
    return {
      ok: false,
      deliveryStatus: 'failed',
      providerMessageId: '',
      errorDetails: err instanceof Error ? err.message : 'Network error calling email provider',
    };
  }
}

export function createApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);

  // 1. Webhooks MUST receive raw unparsed bytes BEFORE express.json()
  app.post(
    '/api/webhooks/stripe',
    express.raw({ type: 'application/json', limit: '512kb' }),
    async (req: Request, res: Response) => {
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(JSON.stringify(req.body || {}), 'utf-8');
      const sigHeader = req.headers['stripe-signature'];
      const stripeSignature = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;

      if (!verifyStripeSignature(rawBody, stripeSignature, getStripeWebhookSecret())) {
        res.status(401).json({ error: 'Invalid Stripe webhook signature' });
        return;
      }

      let eventPayload: {
        id?: string;
        type?: string;
        data?: { object?: Record<string, unknown> };
      };
      try {
        eventPayload = JSON.parse(rawBody.toString('utf-8'));
      } catch {
        res.status(400).json({ error: 'Malformed Stripe JSON payload' });
        return;
      }

      const eventId = String(eventPayload.id || '');
      const eventType = String(eventPayload.type || '');
      const obj = eventPayload.data?.object || {};

      if (!eventId || !eventType) {
        res.status(400).json({ error: 'Missing Stripe event id or type' });
        return;
      }

      // Idempotency protection: ignore already processed Stripe event IDs
      if (processedStripeEventIds.has(eventId)) {
        res.status(200).json({ received: true, duplicate: true, eventId });
        return;
      }
      processedStripeEventIds.add(eventId);

      const metadata = (obj.metadata as Record<string, unknown> | undefined) || {};
      const paymentStatus =
        eventType === 'checkout.session.completed' || eventType === 'payment_intent.succeeded'
          ? 'succeeded'
          : eventType === 'payment_intent.payment_failed'
            ? 'failed'
            : eventType === 'charge.refunded'
              ? 'refunded'
              : 'pending';

      const customerEmail = String(obj.customer_email || metadata.customerEmail || '').trim();
      const customerName = String(metadata.customerName || 'Client').trim();
      const productName = String(metadata.productName || 'Programme Aziz Chafi').trim();
      const amountCad = Number(
        obj.amount_total ? Number(obj.amount_total) / 100 : metadata.amountCad || 0,
      );

      let receiptDispatchResult:
        | {
            deliveryStatus: 'sent' | 'failed';
            providerMessageId: string;
            errorDetails: string;
          }
        | undefined;

      if (
        paymentStatus === 'succeeded' &&
        customerEmail &&
        Boolean((process.env.RESEND_API_KEY || '').trim())
      ) {
        const subject = `Reçu officiel de paiement (${amountCad} $ CAD) & Merci — Aziz Chafi`;
        const textBody = `Bonjour ${customerName}, merci pour votre achat (${productName} · ${amountCad} $ CAD). Votre paiement est confirmé et vos accès sont désormais débloqués dans votre Espace Client.`;
        receiptDispatchResult = await dispatchResendEmail({
          toEmail: customerEmail,
          toName: customerName,
          subject,
          htmlBody: `<div style="font-family:Inter,Arial,sans-serif;color:#1B1D29;line-height:1.6;"><p>Bonjour <strong>${customerName}</strong>,</p><p>Merci pour votre confiance. Votre paiement de <strong>${amountCad} $ CAD</strong> pour <strong>${productName}</strong> est confirmé.</p><p>Vos accès et ressources sont disponibles dès maintenant dans votre <strong>Espace Client</strong>.</p><p style="margin-top:16px;">— Aziz Chafi</p></div>`,
          textBody,
        });
      }

      const syncEvent = enqueueSyncEvent({
        kind: 'stripe_webhook',
        externalEventId: eventId,
        eventType,
        signatureVerified: true,
        payload: {
          orderId: String(metadata.orderId || obj.client_reference_id || ''),
          paymentId: String(metadata.paymentId || ''),
          clientId: String(metadata.clientId || obj.client_reference_id || ''),
          productId: String(metadata.productId || 'masterclass'),
          productName,
          customerEmail,
          customerName,
          amountCad,
          stripePaymentId: String(obj.payment_intent || obj.id || ''),
          stripeSessionId: String(obj.id || ''),
          receiptUrl: String(obj.receipt_url || ''),
          failureReason:
            typeof (obj.last_payment_error as { message?: string } | undefined)?.message === 'string'
              ? String((obj.last_payment_error as { message?: string }).message)
              : paymentStatus === 'failed'
                ? 'Paiement refusé par l’émetteur de la carte.'
                : '',
          paymentStatus,
          ...(receiptDispatchResult ? { receiptDispatchResult } : {}),
        },
      });

      res.status(200).json({
        received: true,
        duplicate: false,
        syncId: syncEvent.syncId,
        paymentStatus,
      });
    },
  );

  app.post(
    '/api/webhooks/email',
    express.raw({ type: 'application/json', limit: '512kb' }),
    (req: Request, res: Response) => {
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(JSON.stringify(req.body || {}), 'utf-8');

      const svixId = req.headers['svix-id'] as string | undefined;
      const svixTimestamp = req.headers['svix-timestamp'] as string | undefined;
      const svixSignature = req.headers['svix-signature'] as string | undefined;
      const fallbackSignature = req.headers['x-webhook-signature'] as string | undefined;

      const verified = verifyEmailWebhookSignature(rawBody, getEmailWebhookSecret(), {
        svixId,
        svixTimestamp,
        svixSignature,
        fallbackSignature,
      });

      if (!verified) {
        res.status(401).json({ error: 'Invalid email webhook signature' });
        return;
      }

      let body: {
        id?: string;
        type?: string;
        data?: {
          email_id?: string;
          emailLogId?: string;
          clientId?: string;
          to?: string[];
          reason?: string;
        };
      };
      try {
        body = JSON.parse(rawBody.toString('utf-8'));
      } catch {
        res.status(400).json({ error: 'Malformed email webhook JSON' });
        return;
      }

      const eventId = String(svixId || body.id || `ee_${crypto.randomBytes(6).toString('hex')}`);
      if (processedEmailEventIds.has(eventId)) {
        res.status(200).json({ received: true, duplicate: true, eventId });
        return;
      }
      processedEmailEventIds.add(eventId);

      const rawType = String(body.type || 'email.delivered');
      const mappedStatus =
        rawType === 'email.delivered'
          ? 'delivered'
          : rawType === 'email.bounced'
            ? 'bounced'
            : rawType === 'email.opened'
              ? 'opened'
              : rawType === 'email.clicked'
                ? 'clicked'
                : rawType === 'email.sent'
                  ? 'sent'
                  : 'failed';

      const syncEvent = enqueueSyncEvent({
        kind: 'email_webhook',
        externalEventId: eventId,
        eventType: rawType,
        signatureVerified: true,
        payload: {
          emailLogId: String(body.data?.emailLogId || ''),
          clientId: String(body.data?.clientId || ''),
          providerMessageId: String(body.data?.email_id || ''),
          deliveryStatus: mappedStatus,
          detail: String(body.data?.reason || `Webhook vérifié (${rawType})`),
        },
      });

      res.status(200).json({
        received: true,
        duplicate: false,
        syncId: syncEvent.syncId,
        deliveryStatus: mappedStatus,
      });
    },
  );

  // Standard JSON parser for all remaining routes
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      emailConfigured: Boolean(process.env.RESEND_API_KEY),
      projectId: FIREBASE_PROJECT_ID,
    });
  });

  // Create Stripe Checkout Session (or safe pending verification metadata when Stripe key is unset)
  app.post(
    '/api/payments/create-checkout',
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      void requireAuth(req, res, next);
    },
    async (req: AuthenticatedRequest, res: Response) => {
      const authUser = req.authUser!;
      const body = req.body as {
        orderId?: string;
        paymentId?: string;
        items?: Array<{ id: string; title?: string; priceCad?: number }>;
        customerName?: string;
        customerEmail?: string;
        returnOrigin?: string;
      };

      const items = Array.isArray(body.items) ? body.items : [];
      if (items.length === 0) {
        res.status(400).json({ error: 'At least one catalog item is required' });
        return;
      }

      const stripeSecret = (process.env.STRIPE_SECRET_KEY || '').trim();
      const firstItem = items[0];
      const canonical = PRODUCT_CATALOG_PRICES[firstItem.id] || {
        name: firstItem.title || 'Accompagnement Aziz Chafi',
        defaultPriceCad: Number(firstItem.priceCad || 0),
      };

      if (!stripeSecret) {
        res.json({
          stripeConfigured: false,
          checkoutUrl: '',
          sessionId: '',
          paymentStatus: 'pending',
          message:
            'STRIPE_SECRET_KEY non configuré : commande enregistrée en attente de vérification.',
        });
        return;
      }

      try {
        const origin =
          (typeof body.returnOrigin === 'string' && body.returnOrigin.startsWith('http')
            ? body.returnOrigin
            : process.env.APP_URL) || 'http://localhost:3000';

        const params = new URLSearchParams();
        params.append('mode', 'payment');
        params.append(
          'success_url',
          `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}#dashboard`,
        );
        params.append('cancel_url', `${origin}/?checkout=cancel#accueil`);
        params.append('client_reference_id', authUser.uid);
        params.append('customer_email', body.customerEmail || authUser.email);

        items.forEach((item, index) => {
          const info = PRODUCT_CATALOG_PRICES[item.id] || {
            name: item.title || item.id,
            defaultPriceCad: Number(item.priceCad || canonical.defaultPriceCad),
          };
          const unitAmountCents = Math.max(100, Math.round(info.defaultPriceCad * 100));
          params.append(`line_items[${index}][price_data][currency]`, 'cad');
          params.append(
            `line_items[${index}][price_data][product_data][name]`,
            info.name,
          );
          params.append(
            `line_items[${index}][price_data][unit_amount]`,
            String(unitAmountCents),
          );
          params.append(`line_items[${index}][quantity]`, '1');
        });

        params.append('metadata[orderId]', String(body.orderId || ''));
        params.append('metadata[paymentId]', String(body.paymentId || ''));
        params.append('metadata[clientId]', authUser.uid);
        params.append('metadata[productId]', String(firstItem.id));
        params.append('metadata[productName]', canonical.name);
        params.append('metadata[customerName]', String(body.customerName || authUser.name));

        const stripeResp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeSecret}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });

        const stripeData = (await stripeResp.json()) as {
          id?: string;
          url?: string;
          error?: { message?: string };
        };
        if (!stripeResp.ok || !stripeData.url) {
          res.status(502).json({
            error: stripeData.error?.message || 'Stripe Checkout session error',
          });
          return;
        }

        res.json({
          stripeConfigured: true,
          sessionId: stripeData.id || '',
          checkoutUrl: stripeData.url,
          paymentStatus: 'pending',
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Stripe integration failure',
        });
      }
    },
  );

  // Server-authoritative Stripe Checkout return verification
  app.get(
    '/api/payments/verify-session',
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      void requireAuth(req, res, next);
    },
    async (req: AuthenticatedRequest, res: Response) => {
      const sessionId = String(req.query.session_id || '').trim();
      const stripeSecret = (process.env.STRIPE_SECRET_KEY || '').trim();
      if (!sessionId || !stripeSecret) {
        res.status(400).json({ error: 'Stripe session_id or server secret unavailable' });
        return;
      }

      try {
        const resp = await fetch(
          `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
          {
            headers: { Authorization: `Bearer ${stripeSecret}` },
          },
        );
        const session = (await resp.json()) as {
          id?: string;
          client_reference_id?: string;
          payment_status?: string;
          payment_intent?: string;
          amount_total?: number;
          metadata?: Record<string, string>;
          error?: { message?: string };
        };

        if (!resp.ok) {
          res.status(400).json({ error: session.error?.message || 'Unable to verify session' });
          return;
        }

        if (
          !req.authUser!.isAdmin &&
          session.client_reference_id !== req.authUser!.uid
        ) {
          res.status(403).json({ error: 'Session belongs to another customer' });
          return;
        }

        const isPaid = session.payment_status === 'paid';
        res.json({
          verified: isPaid,
          paymentStatus: isPaid ? 'succeeded' : 'pending',
          sessionId: session.id,
          stripePaymentId: String(session.payment_intent || ''),
          orderId: session.metadata?.orderId || '',
          paymentId: session.metadata?.paymentId || '',
          amountCad: session.amount_total ? session.amount_total / 100 : 0,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Stripe verification error',
        });
      }
    },
  );

  // Admin Refund API
  app.post(
    '/api/payments/refund',
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      void requireAuth(req, res, next);
    },
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as { stripePaymentId?: string; paymentId?: string };
      const stripePaymentId = String(body.stripePaymentId || '').trim();
      const stripeSecret = (process.env.STRIPE_SECRET_KEY || '').trim();

      if (stripeSecret && stripePaymentId.startsWith('pi_')) {
        const params = new URLSearchParams();
        params.append('payment_intent', stripePaymentId);
        const resp = await fetch('https://api.stripe.com/v1/refunds', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeSecret}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });
        const data = (await resp.json()) as { id?: string; error?: { message?: string } };
        if (!resp.ok) {
          res.status(502).json({ error: data.error?.message || 'Stripe refund failed' });
          return;
        }
        res.json({ refunded: true, refundId: data.id || '', provider: 'stripe' });
        return;
      }

      res.json({
        refunded: true,
        refundId: `re_local_${crypto.randomBytes(5).toString('hex')}`,
        provider: 'manual_ledger',
      });
    },
  );

  // Email Dispatch & Retry API (strictly returns 'sent' or 'failed' — never fakes 'delivered'/'opened')
  app.post(
    '/api/emails/dispatch',
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      void requireAuth(req, res, next);
    },
    async (req: AuthenticatedRequest, res: Response) => {
      const authUser = req.authUser!;
      const body = req.body as {
        clientId?: string;
        recipientName?: string;
        recipientEmail?: string;
        subject?: string;
        emailType?: string;
        htmlBody?: string;
        textBody?: string;
      };

      const targetClientId = String(body.clientId || authUser.uid);
      if (!authUser.isAdmin && targetClientId !== authUser.uid) {
        res.status(403).json({ error: 'Cross-tenant email dispatch denied' });
        return;
      }
      if (
        !authUser.isAdmin &&
        (body.emailType === 'masterclass_access' || body.emailType === 'workshop_access')
      ) {
        res.status(403).json({ error: 'Access emails require verified payment confirmation' });
        return;
      }

      const recipientEmail = String(body.recipientEmail || authUser.email).trim();
      const recipientName = String(body.recipientName || authUser.name).trim();
      const subject = String(body.subject || 'Notification Aziz Chafi').trim();
      const textBody = String(body.textBody || subject);
      const htmlBody = String(body.htmlBody || `<p>${textBody}</p>`);

      const result = await dispatchResendEmail({
        toEmail: recipientEmail,
        toName: recipientName,
        subject,
        htmlBody,
        textBody,
      });

      res.json(result);
    },
  );

  // Admin Sync Queue & Verified Webhook Verification Harness
  app.get(
    '/api/sync/events',
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      void requireAuth(req, res, next);
    },
    requireAdmin,
    (_req: AuthenticatedRequest, res: Response) => {
      res.json({
        events: syncEventsQueue.filter((e) => !e.acknowledged),
        totalQueued: syncEventsQueue.length,
      });
    },
  );

  app.post(
    '/api/sync/ack',
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      void requireAuth(req, res, next);
    },
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { syncIds } = req.body as { syncIds?: string[] };
      if (Array.isArray(syncIds)) {
        syncEventsQueue.forEach((evt) => {
          if (syncIds.includes(evt.syncId)) {
            evt.acknowledged = true;
          }
        });
      }
      res.json({ acknowledged: true });
    },
  );

  // Admin-only signed webhook verification dispatcher (exercises REAL HMAC-SHA256 webhook verification)
  app.post(
    '/api/admin/webhooks/simulate',
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      void requireAuth(req, res, next);
    },
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as {
        channel: 'stripe' | 'email';
        eventType: string;
        payload: Record<string, unknown>;
      };

      const portUrl = `http://127.0.0.1:${PORT}`;
      if (body.channel === 'stripe') {
        const eventId = String(body.payload.eventId || `evt_test_${crypto.randomBytes(6).toString('hex')}`);
        const stripeEnvelope = JSON.stringify({
          id: eventId,
          type: body.eventType,
          data: {
            object: body.payload,
          },
        });
        const sig = signStripePayload(stripeEnvelope, getStripeWebhookSecret());
        const resp = await fetch(`${portUrl}/api/webhooks/stripe`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Stripe-Signature': sig,
          },
          body: stripeEnvelope,
        });
        const data = await resp.json();
        res.status(resp.status).json(data);
        return;
      }

      const svixId = String(body.payload.eventId || `msg_${crypto.randomBytes(6).toString('hex')}`);
      const svixTs = String(Math.floor(Date.now() / 1000));
      const emailEnvelope = JSON.stringify({
        id: svixId,
        type: body.eventType,
        data: body.payload,
      });
      const svixSig = signEmailWebhookPayload(
        emailEnvelope,
        getEmailWebhookSecret(),
        svixId,
        Number(svixTs),
      );
      const resp = await fetch(`${portUrl}/api/webhooks/email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'svix-id': svixId,
          'svix-timestamp': svixTs,
          'svix-signature': svixSig,
        },
        body: emailEnvelope,
      });
      const data = await resp.json();
      res.status(resp.status).json(data);
    },
  );

  return app;
}

async function startServer() {
  const app = createApp();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMainModule) {
  void startServer();
}
