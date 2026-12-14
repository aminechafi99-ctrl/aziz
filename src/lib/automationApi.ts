import { auth } from './firebase';
import type { EmailType, PaymentLifecycleStatus } from './saasTypes';

async function getBearerHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Authentification requise pour cette opération.');
  }
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export interface CreateCheckoutResponse {
  stripeConfigured: boolean;
  sessionId: string;
  checkoutUrl: string;
  paymentStatus: PaymentLifecycleStatus;
  message?: string;
}

export async function createServerCheckoutSession(input: {
  orderId: string;
  paymentId: string;
  items: Array<{ id: string; title: string; priceCad: number }>;
  customerName: string;
  customerEmail: string;
}): Promise<CreateCheckoutResponse> {
  const headers = await getBearerHeaders();
  const resp = await fetch('/api/payments/create-checkout', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      ...input,
      returnOrigin: window.location.origin,
    }),
  });
  const data = (await resp.json()) as CreateCheckoutResponse & { error?: string };
  if (!resp.ok) {
    throw new Error(data.error || 'Échec de l’initialisation du paiement');
  }
  return data;
}

export async function verifyServerStripeSession(sessionId: string): Promise<{
  verified: boolean;
  paymentStatus: PaymentLifecycleStatus;
  sessionId: string;
  stripePaymentId: string;
  orderId: string;
  paymentId: string;
  amountCad: number;
}> {
  const headers = await getBearerHeaders();
  const resp = await fetch(
    `/api/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`,
    { headers },
  );
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || 'Vérification Stripe impossible');
  }
  return data;
}

export async function triggerServerRefund(input: {
  paymentId: string;
  stripePaymentId: string;
}): Promise<{ refunded: boolean; refundId: string; provider: string }> {
  const headers = await getBearerHeaders();
  const resp = await fetch('/api/payments/refund', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || 'Échec du remboursement Stripe');
  }
  return data;
}

export async function dispatchServerEmail(input: {
  clientId: string;
  recipientName: string;
  recipientEmail: string;
  subject: string;
  emailType: EmailType;
  htmlBody: string;
  textBody: string;
}): Promise<{
  ok: boolean;
  deliveryStatus: 'sent' | 'failed';
  providerMessageId: string;
  errorDetails: string;
}> {
  const headers = await getBearerHeaders();
  const resp = await fetch('/api/emails/dispatch', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const data = await resp.json();
  if (!resp.ok) {
    return {
      ok: false,
      deliveryStatus: 'failed',
      providerMessageId: '',
      errorDetails: data.error || `HTTP ${resp.status}`,
    };
  }
  return data;
}

export interface QueuedSyncEvent {
  syncId: string;
  kind: 'stripe_webhook' | 'email_webhook';
  externalEventId: string;
  eventType: string;
  signatureVerified: boolean;
  receivedAt: string;
  acknowledged: boolean;
  payload: Record<string, unknown>;
}

export async function fetchPendingWebhookSyncEvents(): Promise<QueuedSyncEvent[]> {
  const headers = await getBearerHeaders();
  const resp = await fetch('/api/sync/events', { headers });
  if (!resp.ok) return [];
  const data = (await resp.json()) as { events?: QueuedSyncEvent[] };
  return data.events || [];
}

export async function ackWebhookSyncEvents(syncIds: string[]): Promise<void> {
  if (syncIds.length === 0) return;
  const headers = await getBearerHeaders();
  await fetch('/api/sync/ack', {
    method: 'POST',
    headers,
    body: JSON.stringify({ syncIds }),
  });
}

export async function triggerAdminSignedWebhookTest(input: {
  channel: 'stripe' | 'email';
  eventType: string;
  payload: Record<string, unknown>;
}): Promise<{ received?: boolean; duplicate?: boolean; syncId?: string; error?: string }> {
  const headers = await getBearerHeaders();
  const resp = await fetch('/api/admin/webhooks/simulate', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || `Webhook simulation error (${resp.status})`);
  }
  return data;
}
