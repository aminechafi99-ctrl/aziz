import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  ensureFirestoreOnline,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  clampNumber,
  clampString,
  DEFAULT_PLATFORM_SETTINGS,
  DEFAULT_PRODUCTS_CATALOG,
  generateSafeDocId,
  type AdminNotificationRecord,
  type AdminNotificationType,
  type ApplicationChannel,
  type ApplicationStage,
  type AuditLogRecord,
  type BookingRecord,
  type BookingScope,
  type BookingStatus,
  type BookingType,
  type CoachingSessionRecord,
  type ConsultationRecord,
  type CustomerAccountStatus,
  type CustomerRecord,
  type EmailDeliveryStatus,
  type EmailEventRecord,
  type EmailLogRecord,
  type EmailType,
  type EmailWebhookEventType,
  type EntitlementRecord,
  type FrameworkWorkbookRecord,
  type ImmigrationTrack,
  type JobApplicationRecord,
  type OrderRecord,
  type OrderStatus,
  type PackTier,
  type PaymentEventRecord,
  type PaymentLifecycleStatus,
  type PaymentMethod,
  type PaymentProvider,
  type PaymentRecord,
  type PlatformSettingsRecord,
  type ProductRecord,
  type RefundStatus,
  type SessionStatus,
  type UserProfile,
  type UserRole,
} from './saasTypes';
import {
  createServerCheckoutSession,
  dispatchServerEmail,
  type QueuedSyncEvent,
} from './automationApi';

function sanitizeIdPart(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
}

export async function checkIsAdminUser(user: User): Promise<boolean> {
  if (
    user.emailVerified &&
    user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  ) {
    return true;
  }

  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureCustomerRecord(
  uid: string,
  email: string,
  fullName: string,
  country: string,
): Promise<CustomerRecord> {
  const customerRef = doc(db, 'customers', uid);
  const path = `customers/${uid}`;
  try {
    const snap = await getDoc(customerRef);
    if (snap.exists()) {
      return snap.data() as CustomerRecord;
    }

    const payload = {
      uid,
      email: clampString(email || 'client@exemple.ca', 160),
      fullName: clampString(fullName || 'Client', 120),
      country: clampString(country || 'Canada', 60),
      accountStatus: 'active' as CustomerAccountStatus,
      totalPurchases: 0,
      totalSpentCad: 0,
      purchasedProductIds: [] as string[],
      consultationCount: 0,
      registeredAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(customerRef, payload);

    // Notify Admin of new customer registration (non-blocking)
    const notifId = sanitizeIdPart(`ntf_reg_${uid}`);
    await setDoc(doc(db, 'admin_notifications', notifId), {
      id: notifId,
      type: 'customer_registered' as AdminNotificationType,
      title: 'Nouveau client inscrit',
      message: clampString(`${payload.fullName} (${payload.email}) a créé un compte.`, 400),
      relatedUserId: uid,
      relatedEntityId: uid,
      isRead: false,
      createdAt: serverTimestamp(),
    }).catch(() => {});

    const createdSnap = await getDoc(customerRef);
    return createdSnap.data() as CustomerRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function ensureUserProfile(
  user: User,
  isAdmin: boolean,
): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;

  try {
    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message : String(firstErr);
      if (msg.includes('offline') || msg.includes('unavailable')) {
        await ensureFirestoreOnline();
        await new Promise((resolve) => window.setTimeout(resolve, 1000));
        snap = await getDoc(userRef);
      } else {
        throw firstErr;
      }
    }

    if (snap.exists()) {
      const existing = snap.data() as UserProfile;
      await ensureCustomerRecord(
        user.uid,
        existing.email,
        existing.displayName,
        existing.country,
      );
      if (isAdmin && existing.role !== 'admin') {
        await updateDoc(userRef, {
          role: 'admin',
          updatedAt: serverTimestamp(),
        });
        return { ...existing, role: 'admin' };
      }
      return existing;
    }

    const initialRole: UserRole = isAdmin ? 'admin' : 'client';
    const initialPack: PackTier = isAdmin ? 'rp_plus_carriere' : 'consultation';
    const displayName = clampString(
      user.displayName || user.email?.split('@')[0] || 'Client',
      120,
    );
    const email = clampString(user.email || 'client@exemple.ca', 160);
    const initialPayload = {
      uid: user.uid,
      email,
      displayName,
      role: initialRole,
      country: 'Canada',
      targetRole: isAdmin ? 'Executive Career Strategist' : 'Poste qualifié (+100K CAD)',
      targetSalary: '120K – 150K CAD',
      packTier: initialPack,
      immigrationTrack: 'entree_express' as ImmigrationTrack,
      crsScore: 470,
      readinessPercent: 60,
      coachNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(userRef, initialPayload);
    await ensureCustomerRecord(user.uid, email, displayName, 'Canada');
    const createdSnap = await getDoc(userRef);
    return createdSnap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPlatformSettings(): Promise<PlatformSettingsRecord> {
  try {
    const snap = await getDoc(doc(db, 'platformSettings', 'programs'));
    if (snap.exists()) {
      return snap.data() as PlatformSettingsRecord;
    }
    return DEFAULT_PLATFORM_SETTINGS;
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

export async function savePlatformSettings(
  settings: Omit<PlatformSettingsRecord, 'updatedAt'>,
): Promise<void> {
  const path = 'platformSettings/programs';
  try {
    await setDoc(doc(db, 'platformSettings', 'programs'), {
      masterclassDateLabel:
        clampString(settings.masterclassDateLabel, 120) ||
        '18 décembre 2026 · 12 h 00 · Toronto',
      masterclassPriceCad: clampNumber(settings.masterclassPriceCad, 0, 2000),
      masterclassSeatsLeft: clampNumber(settings.masterclassSeatsLeft, 0, 500),
      workshopStatus: settings.workshopStatus === 'open' ? 'open' : 'closed',
      workshopPriceCad: clampNumber(settings.workshopPriceCad, 0, 5000),
      workshopStripeUrl: clampString(settings.workshopStripeUrl, 300),
      consultationPriceCad: clampNumber(settings.consultationPriceCad, 0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Audit Logging ---
export async function recordAuditLog(input: {
  actorUid: string;
  actorEmail: string;
  actorRole: 'admin' | 'client' | 'system';
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const logId = generateSafeDocId('aud');
  try {
    await setDoc(doc(db, 'audit_logs', logId), {
      id: logId,
      actorUid: sanitizeIdPart(input.actorUid),
      actorEmail: clampString(input.actorEmail, 160),
      actorRole: input.actorRole,
      action: clampString(input.action, 100),
      targetCollection: clampString(input.targetCollection, 64),
      targetId: clampString(input.targetId, 128),
      summary: clampString(input.summary, 400),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit record helper
  }
}

export async function listAuditLogsAdmin(): Promise<AuditLogRecord[]> {
  const path = 'audit_logs';
  try {
    const q = query(collection(db, 'audit_logs'), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AuditLogRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// --- Admin Notifications ---
export async function createAdminNotification(input: {
  type: AdminNotificationType;
  title: string;
  message: string;
  relatedUserId: string;
  relatedEntityId: string;
}): Promise<void> {
  const notifId = generateSafeDocId('ntf');
  try {
    await setDoc(doc(db, 'admin_notifications', notifId), {
      id: notifId,
      type: input.type,
      title: clampString(input.title, 140),
      message: clampString(input.message, 400),
      relatedUserId: clampString(input.relatedUserId, 128),
      relatedEntityId: clampString(input.relatedEntityId, 128),
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Best-effort notification creation
  }
}

export async function listAdminNotifications(): Promise<AdminNotificationRecord[]> {
  const path = 'admin_notifications';
  try {
    const q = query(collection(db, 'admin_notifications'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminNotificationRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markAdminNotificationRead(notifId: string): Promise<void> {
  const path = `admin_notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'admin_notifications', notifId), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Catalog Products Management (Admin Only) ---
export async function listProductsAdmin(): Promise<ProductRecord[]> {
  const path = 'products';
  try {
    const q = query(collection(db, 'products'), limit(20));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_PRODUCTS_CATALOG as ProductRecord[];
    }
    const existing = snap.docs.map((d) => d.data() as ProductRecord);
    const merged = DEFAULT_PRODUCTS_CATALOG.map(
      (def) => existing.find((item) => item.id === def.id) || (def as ProductRecord),
    );
    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertProductAdmin(
  product: Omit<ProductRecord, 'updatedAt'>,
): Promise<void> {
  const path = `products/${product.id}`;
  try {
    await setDoc(doc(db, 'products', product.id), {
      id: sanitizeIdPart(product.id),
      slug: product.slug,
      name: clampString(product.name, 140),
      description: clampString(product.description, 1000),
      priceCad: clampNumber(product.priceCad, 0, 10000),
      currency: product.currency,
      stripeProductId: clampString(product.stripeProductId, 120),
      stripePriceId: clampString(product.stripePriceId, 120),
      accessUrl: clampString(product.accessUrl, 300),
      bookingUrl: clampString(product.bookingUrl, 300),
      isActive: Boolean(product.isActive),
      updatedAt: serverTimestamp(),
    });

    // Keep public pricing synchronized in platformSettings
    const currentSettings = await fetchPlatformSettings();
    const patchSettings = { ...currentSettings };
    if (product.slug === 'masterclass') {
      patchSettings.masterclassPriceCad = clampNumber(product.priceCad, 0, 2000);
    } else if (product.slug === 'workshop') {
      patchSettings.workshopPriceCad = clampNumber(product.priceCad, 0, 5000);
      patchSettings.workshopStatus = product.isActive ? 'open' : 'closed';
      if (product.bookingUrl) {
        patchSettings.workshopStripeUrl = clampString(product.bookingUrl, 300);
      }
    } else if (product.slug === 'consultation') {
      patchSettings.consultationPriceCad = clampNumber(product.priceCad, 0, 2000);
    }
    await savePlatformSettings(patchSettings);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Complete Automated Checkout Creation (Pending-First Security Model) ---
export interface CheckoutItemInput {
  id: 'consultation' | 'masterclass' | 'workshop';
  title: string;
  priceCad: number;
  projectScope?: 'carriere' | 'rp_carriere';
  scheduledSlot?: string;
}

export async function submitCheckoutTransaction(input: {
  clientId: string;
  customerName: string;
  customerEmail: string;
  country: string;
  paymentProvider: PaymentProvider;
  items: CheckoutItemInput[];
}): Promise<{
  orderRefs: string[];
  paymentIds: string[];
  stripeCheckoutUrl: string;
  emailStatuses: Array<{ type: EmailType; status: 'sent' | 'failed' }>;
}> {
  const safeName = clampString(input.customerName, 120);
  const safeEmail = clampString(input.customerEmail, 160);
  const safeCountry = clampString(input.country || 'Canada', 60);

  await ensureCustomerRecord(input.clientId, safeEmail, safeName, safeCountry);

  const orderIds: string[] = [];
  const orderRefs: string[] = [];
  const paymentIds: string[] = [];
  const emailStatuses: Array<{ type: EmailType; status: 'sent' | 'failed' }> = [];

  for (const item of input.items) {
    const orderId = generateSafeDocId('ord');
    const paymentId = generateSafeDocId('pay');
    const bookingId = generateSafeDocId('bk');
    const orderReference = `AZ-${Date.now().toString().slice(-6)}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`;

    const amountCad = clampNumber(item.priceCad, 0, 20000);
    const slotLabel =
      item.scheduledSlot ||
      (item.id === 'masterclass'
        ? DEFAULT_PLATFORM_SETTINGS.masterclassDateLabel
        : item.id === 'workshop'
          ? 'Cohorte Workshop 60%'
          : 'À planifier');

    const batch = writeBatch(db);

    // 1. Order record (pending — cannot spoof paid on frontend)
    batch.set(doc(db, 'orders', orderId), {
      id: orderId,
      orderReference,
      clientId: input.clientId,
      customerName: safeName,
      customerEmail: safeEmail,
      productId: item.id,
      productName: clampString(item.title, 160),
      amountCad,
      currency: 'CAD',
      status: 'pending' as OrderStatus,
      paymentStatus: 'pending' as PaymentLifecycleStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 2. Payment ledger record (pending — Stripe webhook or Admin confirms)
    batch.set(doc(db, 'payments', paymentId), {
      id: paymentId,
      orderId,
      clientId: input.clientId,
      customerName: safeName,
      customerEmail: safeEmail,
      productId: item.id,
      productName: clampString(item.title, 160),
      amountCad,
      currency: 'CAD',
      paymentProvider: input.paymentProvider,
      stripePaymentId: '',
      stripeSessionId: '',
      paymentStatus: 'pending' as PaymentLifecycleStatus,
      refundStatus: 'none' as RefundStatus,
      receiptUrl: '',
      failureReason: '',
      paidAt: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 3. Consultation lifecycle record if product is consultation
    if (item.id === 'consultation') {
      const consultId = generateSafeDocId('con');
      batch.set(doc(db, 'consultations', consultId), {
        id: consultId,
        clientId: input.clientId,
        customerName: safeName,
        customerEmail: safeEmail,
        orderId,
        paymentId,
        bookingDate: new Date().toISOString().slice(0, 10),
        consultationDate: clampString(slotLabel, 120),
        paymentStatus: 'pending' as PaymentLifecycleStatus,
        bookingStatus: 'pending' as BookingStatus,
        meetingLink: '',
        instructions:
          'Préparez votre CV actuel, votre profil LinkedIn et votre objectif Canada (RP / Carrière).',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const consultNotifId = generateSafeDocId('ntf');
      batch.set(doc(db, 'admin_notifications', consultNotifId), {
        id: consultNotifId,
        type: 'consultation_booked' as AdminNotificationType,
        title: 'Consultation demandée',
        message: clampString(`${safeName} a réservé le créneau ${slotLabel}.`, 400),
        relatedUserId: input.clientId,
        relatedEntityId: consultId,
        isRead: false,
        createdAt: serverTimestamp(),
      });
    }

    // 4. Legacy booking record compatibility
    batch.set(doc(db, 'bookings', bookingId), {
      clientId: input.clientId,
      clientName: safeName,
      clientEmail: safeEmail,
      country: safeCountry,
      type:
        item.id === 'consultation'
          ? ('consultation' as BookingType)
          : item.id === 'masterclass'
            ? ('masterclass' as BookingType)
            : ('workshop_waitlist' as BookingType),
      projectScope:
        item.id === 'consultation'
          ? (item.projectScope ?? 'rp_carriere')
          : item.id === 'masterclass'
            ? 'masterclass'
            : 'workshop',
      paymentMethod: input.paymentProvider === 'stripe' ? 'stripe' : input.paymentProvider,
      amountCad,
      scheduledSlot: clampString(slotLabel, 120),
      packInterest: clampString(item.title, 120),
      status: 'pending' as BookingStatus,
      meetLink: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    orderIds.push(orderId);
    orderRefs.push(orderReference);
    paymentIds.push(paymentId);

    // 5. Dispatch automatic Confirmation Email + Thank-You Email to buyer
    const confirmationEmailType: EmailType =
      item.id === 'consultation' ? 'consultation_confirmation' : 'order_confirmation';
    const confirmationSubject =
      item.id === 'consultation'
        ? `Confirmation de votre consultation (${orderReference}) — Aziz Chafi`
        : `Confirmation de votre commande ${orderReference} — Aziz Chafi`;
    const confirmationText =
      item.id === 'consultation'
        ? `Bonjour ${safeName}, votre demande de Consultation Stratégique (${slotLabel}) est confirmée sous la référence ${orderReference} (${amountCad} $ CAD). Le lien Google Meet sera débloqué dans votre Espace Client dès validation du règlement.`
        : `Bonjour ${safeName}, votre commande ${orderReference} pour ${item.title} (${amountCad} $ CAD — ${slotLabel}) est confirmée. Vos accès et ressources sont préparés dans votre Espace Client.`;
    const confirmationHtml = `<div style="font-family:Inter,Arial,sans-serif;color:#1B1D29;line-height:1.6;"><p>Bonjour <strong>${safeName}</strong>,</p><p>${confirmationText}</p><p>Référence commande : <strong>${orderReference}</strong><br/>Programme : <strong>${item.title}</strong><br/>Montant : <strong>${amountCad} $ CAD</strong></p><p>— Équipe Aziz Chafi</p></div>`;

    const confirmDispatch = await dispatchServerEmail({
      clientId: input.clientId,
      recipientName: safeName,
      recipientEmail: safeEmail,
      subject: confirmationSubject,
      emailType: confirmationEmailType,
      htmlBody: confirmationHtml,
      textBody: confirmationText,
    });

    const confirmEmailId = generateSafeDocId('eml');
    await setDoc(doc(db, 'email_logs', confirmEmailId), {
      id: confirmEmailId,
      clientId: input.clientId,
      recipientName: safeName,
      recipientEmail: safeEmail,
      subject: clampString(confirmationSubject, 200),
      emailType: confirmationEmailType,
      relatedTransactionId: paymentId,
      productName: clampString(item.title, 160),
      bodyPreview: clampString(confirmationText, 2000),
      deliveryStatus: confirmDispatch.deliveryStatus as EmailDeliveryStatus,
      providerMessageId: clampString(confirmDispatch.providerMessageId, 140),
      errorDetails: clampString(confirmDispatch.errorDetails, 500),
      retryCount: 0,
      sentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    emailStatuses.push({ type: confirmationEmailType, status: confirmDispatch.deliveryStatus });

    const thankYouSubject = `Merci ${safeName} pour votre confiance — Aziz Chafi`;
    const thankYouText = `Bonjour ${safeName}, merci sincèrement pour votre achat (${item.title} · réf. ${orderReference}). Vous avez fait le bon choix pour accélérer votre positionnement au Canada. Retrouvez toutes vos confirmations et étapes dans votre Espace Client. — Aziz Chafi`;
    const thankYouHtml = `<div style="font-family:Inter,Arial,sans-serif;color:#1B1D29;line-height:1.6;"><p>Bonjour <strong>${safeName}</strong>,</p><p>Merci sincèrement pour votre confiance et votre commande <strong>${orderReference}</strong> (${item.title}).</p><p>Toute notre équipe prépare la suite de votre parcours. Vous pouvez suivre votre dossier, vos reçus et vos accès à tout moment dans votre <strong>Espace Client</strong>.</p><p style="margin-top:16px;">À très bientôt,<br/><strong>Aziz Chafi</strong></p></div>`;

    const thankYouDispatch = await dispatchServerEmail({
      clientId: input.clientId,
      recipientName: safeName,
      recipientEmail: safeEmail,
      subject: thankYouSubject,
      emailType: 'thank_you',
      htmlBody: thankYouHtml,
      textBody: thankYouText,
    });

    const thankYouEmailId = generateSafeDocId('eml');
    await setDoc(doc(db, 'email_logs', thankYouEmailId), {
      id: thankYouEmailId,
      clientId: input.clientId,
      recipientName: safeName,
      recipientEmail: safeEmail,
      subject: clampString(thankYouSubject, 200),
      emailType: 'thank_you',
      relatedTransactionId: paymentId,
      productName: clampString(item.title, 160),
      bodyPreview: clampString(thankYouText, 2000),
      deliveryStatus: thankYouDispatch.deliveryStatus as EmailDeliveryStatus,
      providerMessageId: clampString(thankYouDispatch.providerMessageId, 140),
      errorDetails: clampString(thankYouDispatch.errorDetails, 500),
      retryCount: 0,
      sentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    emailStatuses.push({ type: 'thank_you', status: thankYouDispatch.deliveryStatus });
  }

  // 6. Initialize Stripe Checkout Session if using Stripe
  let stripeCheckoutUrl = '';
  if (input.paymentProvider === 'stripe' && orderIds.length > 0) {
    try {
      const checkout = await createServerCheckoutSession({
        orderId: orderIds[0],
        paymentId: paymentIds[0],
        items: input.items.map((i) => ({ id: i.id, title: i.title, priceCad: i.priceCad })),
        customerName: safeName,
        customerEmail: safeEmail,
      });
      if (checkout.stripeConfigured && checkout.checkoutUrl) {
        stripeCheckoutUrl = checkout.checkoutUrl;
      }
    } catch {
      // Fall back to pending state cleanly if server checkout creation errors
    }
  }

  return { orderRefs, paymentIds, stripeCheckoutUrl, emailStatuses };
}

// --- Customer Spend Recalculation Helper ---
export async function recomputeCustomerLedgerAdmin(clientId: string): Promise<void> {
  const paymentsSnap = await getDocs(
    query(collection(db, 'payments'), where('clientId', '==', clientId), limit(100)),
  );
  const consultationsSnap = await getDocs(
    query(collection(db, 'consultations'), where('clientId', '==', clientId), limit(50)),
  );

  const succeededPayments = paymentsSnap.docs
    .map((d) => d.data() as PaymentRecord)
    .filter((p) => p.paymentStatus === 'succeeded' && p.refundStatus !== 'refunded');

  const totalPurchases = succeededPayments.length;
  const totalSpentCad = succeededPayments.reduce((sum, p) => sum + (p.amountCad || 0), 0);
  const purchasedProductIds = Array.from(
    new Set(succeededPayments.map((p) => p.productId)),
  ).slice(0, 20);

  const customerRef = doc(db, 'customers', clientId);
  const custSnap = await getDoc(customerRef);
  if (custSnap.exists()) {
    await updateDoc(customerRef, {
      totalPurchases,
      totalSpentCad,
      purchasedProductIds,
      consultationCount: consultationsSnap.size,
      updatedAt: serverTimestamp(),
    });
  }
}

// --- Authoritative Admin / Webhook Payment Lifecycle Reconciliation (Idempotent) ---
export async function reconcilePaymentStatusAdmin(input: {
  payment: PaymentRecord;
  nextStatus: PaymentLifecycleStatus;
  stripeEventId?: string;
  stripePaymentId?: string;
  stripeSessionId?: string;
  receiptUrl?: string;
  failureReason?: string;
  receiptDispatchOverride?: {
    deliveryStatus: 'sent' | 'failed';
    providerMessageId: string;
    errorDetails: string;
  };
  actorEmail: string;
  actorUid: string;
}): Promise<{ alreadyProcessed: boolean }> {
  const { payment, nextStatus } = input;
  const eventKey = input.stripeEventId
    ? sanitizeIdPart(`pe_${input.stripeEventId}`)
    : generateSafeDocId('pe');

  if (input.stripeEventId) {
    const existingEvent = await getDoc(doc(db, 'payment_events', eventKey));
    if (existingEvent.exists()) {
      return { alreadyProcessed: true };
    }
  }

  const nowIso = new Date().toISOString();
  const batch = writeBatch(db);

  // 1. Immutable payment_events log
  batch.set(doc(db, 'payment_events', eventKey), {
    id: eventKey,
    paymentId: payment.id,
    orderId: payment.orderId,
    clientId: payment.clientId,
    stripeEventId: clampString(input.stripeEventId || eventKey, 140),
    eventType:
      nextStatus === 'succeeded'
        ? 'payment_intent.succeeded'
        : nextStatus === 'failed'
          ? 'payment_intent.payment_failed'
          : nextStatus === 'refunded'
            ? 'charge.refunded'
            : 'payment_intent.created',
    paymentStatus: nextStatus,
    signatureVerified: true,
    rawSummary: clampString(
      `${payment.productName} · ${payment.amountCad} CAD · ${nextStatus}`,
      500,
    ),
    createdAt: serverTimestamp(),
  });

  // 2. Update payment record
  const nextRefundStatus: RefundStatus =
    nextStatus === 'refunded' ? 'refunded' : payment.refundStatus;
  batch.update(doc(db, 'payments', payment.id), {
    paymentStatus: nextStatus,
    refundStatus: nextRefundStatus,
    stripePaymentId: clampString(
      input.stripePaymentId || payment.stripePaymentId || `pi_${payment.id.slice(0, 12)}`,
      140,
    ),
    stripeSessionId: clampString(
      input.stripeSessionId || payment.stripeSessionId,
      160,
    ),
    receiptUrl: clampString(
      input.receiptUrl || payment.receiptUrl || (nextStatus === 'succeeded' ? `#receipt-${payment.id}` : ''),
      300,
    ),
    failureReason: clampString(
      nextStatus === 'failed'
        ? input.failureReason || 'Paiement refusé par l’émetteur.'
        : '',
      300,
    ),
    paidAt: nextStatus === 'succeeded' ? payment.paidAt || nowIso : payment.paidAt,
    updatedAt: serverTimestamp(),
  });

  // 3. Update order record
  const nextOrderStatus: OrderStatus =
    nextStatus === 'succeeded'
      ? 'paid'
      : nextStatus === 'failed'
        ? 'failed'
        : nextStatus === 'refunded'
          ? 'refunded'
          : 'pending';
  batch.update(doc(db, 'orders', payment.orderId), {
    status: nextOrderStatus,
    paymentStatus: nextStatus,
    updatedAt: serverTimestamp(),
  });

  // 4. Entitlements strictly gated on confirmed payment
  const products = await listProductsAdmin();
  const matchedProduct = products.find((p) => p.id === payment.productId);
  const accessUrl =
    matchedProduct?.accessUrl ||
    (payment.productId === 'masterclass'
      ? 'https://meet.google.com/aziz-masterclass-100k'
      : payment.productId === 'workshop'
        ? 'https://meet.google.com/aziz-workshop-60pct'
        : 'https://meet.google.com/aziz-consultation-1on1');

  const entId = sanitizeIdPart(`ent_${payment.clientId}_${payment.productId}`);
  const entRef = doc(db, 'entitlements', entId);
  const existingEnt = await getDoc(entRef);

  if (nextStatus === 'succeeded') {
    if (existingEnt.exists()) {
      batch.update(entRef, {
        orderId: payment.orderId,
        paymentId: payment.id,
        active: true,
        accessUrl: clampString(accessUrl, 300),
        resourcesNote:
          payment.productId === 'workshop'
            ? 'Accès Workshop 180 min + 5 frameworks exécutifs débloqués.'
            : payment.productId === 'masterclass'
              ? 'Accès Masterclass +100K Canadian (90 min) débloqué.'
              : 'Séance 1-on-1 confirmée · lien Google Meet disponible.',
        grantedAt: nowIso,
        revokedAt: '',
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(entRef, {
        id: entId,
        clientId: payment.clientId,
        productId: payment.productId,
        productName: payment.productName,
        orderId: payment.orderId,
        paymentId: payment.id,
        active: true,
        accessUrl: clampString(accessUrl, 300),
        resourcesNote:
          payment.productId === 'workshop'
            ? 'Accès Workshop 180 min + 5 frameworks exécutifs débloqués.'
            : payment.productId === 'masterclass'
              ? 'Accès Masterclass +100K Canadian (90 min) débloqué.'
              : 'Séance 1-on-1 confirmée · lien Google Meet disponible.',
        grantedAt: nowIso,
        revokedAt: '',
        updatedAt: serverTimestamp(),
      });
    }

    const payNotifId = generateSafeDocId('ntf');
    batch.set(doc(db, 'admin_notifications', payNotifId), {
      id: payNotifId,
      type: 'payment_succeeded' as AdminNotificationType,
      title: `Paiement confirmé · ${payment.amountCad} $ CAD`,
      message: clampString(
        `${payment.customerName} a payé ${payment.productName} (${payment.amountCad} $ CAD).`,
        400,
      ),
      relatedUserId: payment.clientId,
      relatedEntityId: payment.id,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } else if (nextStatus === 'refunded') {
    if (existingEnt.exists()) {
      batch.update(entRef, {
        active: false,
        revokedAt: nowIso,
        updatedAt: serverTimestamp(),
      });
    }
    const refundNotifId = generateSafeDocId('ntf');
    batch.set(doc(db, 'admin_notifications', refundNotifId), {
      id: refundNotifId,
      type: 'refund_occurred' as AdminNotificationType,
      title: `Remboursement · ${payment.amountCad} $ CAD`,
      message: clampString(
        `Remboursement effectué pour ${payment.customerName} (${payment.productName}). Accès révoqué.`,
        400,
      ),
      relatedUserId: payment.clientId,
      relatedEntityId: payment.id,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  }

  await batch.commit();

  // 5. Sync consultation if applicable
  if (payment.productId === 'consultation') {
    const consultSnaps = await getDocs(
      query(collection(db, 'consultations'), where('orderId', '==', payment.orderId), limit(5)),
    );
    for (const cDoc of consultSnaps.docs) {
      await updateDoc(cDoc.ref, {
        paymentStatus: nextStatus,
        bookingStatus:
          nextStatus === 'succeeded'
            ? 'confirmed'
            : nextStatus === 'refunded' || nextStatus === 'failed'
              ? 'cancelled'
              : 'pending',
        meetingLink: nextStatus === 'succeeded' ? accessUrl : '',
        updatedAt: serverTimestamp(),
      });
    }
  }

  // 6. Recompute customer spend totals
  await recomputeCustomerLedgerAdmin(payment.clientId);

  // 7. Dispatch automated emails strictly idempotently on payment success
  if (nextStatus === 'succeeded') {
    const receiptEmailId = sanitizeIdPart(`eml_rcpt_${payment.id}`);
    const existingReceipt = await getDoc(doc(db, 'email_logs', receiptEmailId));
    if (!existingReceipt.exists()) {
      const receiptSubject = `Reçu officiel de paiement (${payment.amountCad} $ CAD) — Aziz Chafi`;
      const receiptBody = `Bonjour ${payment.customerName}, votre paiement de ${payment.amountCad} $ CAD pour ${payment.productName} a été confirmé. Référence transaction : ${payment.id}.`;
      const receiptDispatch =
        input.receiptDispatchOverride ??
        (await dispatchServerEmail({
          clientId: payment.clientId,
          recipientName: payment.customerName,
          recipientEmail: payment.customerEmail,
          subject: receiptSubject,
          emailType: 'payment_receipt',
          htmlBody: `<p>${receiptBody}</p>`,
          textBody: receiptBody,
        }));
      await setDoc(doc(db, 'email_logs', receiptEmailId), {
        id: receiptEmailId,
        clientId: payment.clientId,
        recipientName: payment.customerName,
        recipientEmail: payment.customerEmail,
        subject: receiptSubject,
        emailType: 'payment_receipt',
        relatedTransactionId: payment.id,
        productName: payment.productName,
        bodyPreview: receiptBody,
        deliveryStatus: receiptDispatch.deliveryStatus,
        providerMessageId: clampString(receiptDispatch.providerMessageId, 140),
        errorDetails: clampString(receiptDispatch.errorDetails, 500),
        retryCount: 0,
        sentAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (receiptDispatch.deliveryStatus === 'failed') {
        await createAdminNotification({
          type: 'email_failed',
          title: 'Échec envoi reçu paiement',
          message: `Échec pour ${payment.customerEmail} : ${receiptDispatch.errorDetails}`,
          relatedUserId: payment.clientId,
          relatedEntityId: receiptEmailId,
        });
      }
    }

    const accessEmailId = sanitizeIdPart(`eml_acc_${payment.id}`);
    const existingAccess = await getDoc(doc(db, 'email_logs', accessEmailId));
    if (!existingAccess.exists()) {
      const accessEmailType: EmailType =
        payment.productId === 'masterclass'
          ? 'masterclass_access'
          : payment.productId === 'workshop'
            ? 'workshop_access'
            : 'consultation_confirmation';
      const accessSubject =
        payment.productId === 'consultation'
          ? `Lien Google Meet confirmé — Consultation Stratégique`
          : `Votre accès immédiat : ${payment.productName}`;
      const accessBody = `Bonjour ${payment.customerName}, votre accès à ${payment.productName} est désormais actif. Lien d’accès direct : ${accessUrl}`;
      const accessDispatch = await dispatchServerEmail({
        clientId: payment.clientId,
        recipientName: payment.customerName,
        recipientEmail: payment.customerEmail,
        subject: accessSubject,
        emailType: accessEmailType,
        htmlBody: `<p>${accessBody}</p>`,
        textBody: accessBody,
      });
      await setDoc(doc(db, 'email_logs', accessEmailId), {
        id: accessEmailId,
        clientId: payment.clientId,
        recipientName: payment.customerName,
        recipientEmail: payment.customerEmail,
        subject: accessSubject,
        emailType: accessEmailType,
        relatedTransactionId: payment.id,
        productName: payment.productName,
        bodyPreview: accessBody,
        deliveryStatus: accessDispatch.deliveryStatus,
        providerMessageId: clampString(accessDispatch.providerMessageId, 140),
        errorDetails: clampString(accessDispatch.errorDetails, 500),
        retryCount: 0,
        sentAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  // 8. Immutable audit entry
  await recordAuditLog({
    actorUid: input.actorUid,
    actorEmail: input.actorEmail,
    actorRole: 'admin',
    action: `payment_${nextStatus}`,
    targetCollection: 'payments',
    targetId: payment.id,
    summary: `Statut paiement ${payment.id} mis à jour vers ${nextStatus} (${payment.amountCad} $ CAD).`,
  });

  return { alreadyProcessed: false };
}

// --- Process Queued Verified Webhooks in Admin Dashboard ---
export async function applyWebhookSyncQueueAdmin(
  events: QueuedSyncEvent[],
  adminUid: string,
  adminEmail: string,
): Promise<{ appliedCount: number; ackIds: string[] }> {
  let appliedCount = 0;
  const ackIds: string[] = [];

  for (const evt of events) {
    if (!evt.signatureVerified) continue;

    if (evt.kind === 'stripe_webhook') {
      const paymentId = String(evt.payload.paymentId || '');
      if (paymentId) {
        const paySnap = await getDoc(doc(db, 'payments', paymentId));
        if (paySnap.exists()) {
          const payment = paySnap.data() as PaymentRecord;
          const nextStatus = (evt.payload.paymentStatus || 'pending') as PaymentLifecycleStatus;
          const receiptOverride = evt.payload.receiptDispatchResult as
            | {
                deliveryStatus: 'sent' | 'failed';
                providerMessageId: string;
                errorDetails: string;
              }
            | undefined;
          await reconcilePaymentStatusAdmin({
            payment,
            nextStatus,
            stripeEventId: evt.externalEventId,
            stripePaymentId: String(evt.payload.stripePaymentId || ''),
            stripeSessionId: String(evt.payload.stripeSessionId || ''),
            receiptUrl: String(evt.payload.receiptUrl || ''),
            failureReason: String(evt.payload.failureReason || ''),
            receiptDispatchOverride: receiptOverride,
            actorUid: adminUid,
            actorEmail: adminEmail,
          });
          appliedCount += 1;
        }
      }
      ackIds.push(evt.syncId);
    } else if (evt.kind === 'email_webhook') {
      const emailLogId = String(evt.payload.emailLogId || '');
      const deliveryStatus = (evt.payload.deliveryStatus || 'delivered') as EmailDeliveryStatus;
      const eventType = deliveryStatus as EmailWebhookEventType;
      if (emailLogId) {
        const emailSnap = await getDoc(doc(db, 'email_logs', emailLogId));
        if (emailSnap.exists()) {
          const emailDoc = emailSnap.data() as EmailLogRecord;
          const eeId = sanitizeIdPart(`ee_${evt.externalEventId}`);
          const existingEe = await getDoc(doc(db, 'email_events', eeId));
          if (!existingEe.exists()) {
            await setDoc(doc(db, 'email_events', eeId), {
              id: eeId,
              emailLogId: emailDoc.id,
              clientId: emailDoc.clientId,
              providerMessageId: clampString(
                String(evt.payload.providerMessageId || emailDoc.providerMessageId),
                140,
              ),
              eventType,
              webhookVerified: true,
              eventDetail: clampString(String(evt.payload.detail || evt.eventType), 300),
              occurredAt: serverTimestamp(),
            });

            await updateDoc(doc(db, 'email_logs', emailDoc.id), {
              deliveryStatus,
              errorDetails:
                deliveryStatus === 'bounced' || deliveryStatus === 'failed'
                  ? clampString(String(evt.payload.detail || 'Bounced by recipient server'), 500)
                  : emailDoc.errorDetails,
              updatedAt: serverTimestamp(),
            });

            if (deliveryStatus === 'bounced' || deliveryStatus === 'failed') {
              await createAdminNotification({
                type: 'email_failed',
                title: 'Rebond / Échec courriel',
                message: `${emailDoc.recipientEmail} : ${String(evt.payload.detail || deliveryStatus)}`,
                relatedUserId: emailDoc.clientId,
                relatedEntityId: emailDoc.id,
              });
            }
            appliedCount += 1;
          }
        }
      }
      ackIds.push(evt.syncId);
    }
  }

  return { appliedCount, ackIds };
}

// --- Retry / Manual Resend Email ---
export async function retryOrResendEmailAdmin(
  emailLog: EmailLogRecord,
  mode: 'retry' | 'resend',
  adminUid: string,
  adminEmail: string,
): Promise<EmailDeliveryStatus> {
  const dispatchResult = await dispatchServerEmail({
    clientId: emailLog.clientId,
    recipientName: emailLog.recipientName,
    recipientEmail: emailLog.recipientEmail,
    subject: emailLog.subject,
    emailType: emailLog.emailType,
    htmlBody: `<p>${emailLog.bodyPreview}</p>`,
    textBody: emailLog.bodyPreview,
  });

  const nextStatus: EmailDeliveryStatus =
    dispatchResult.deliveryStatus === 'sent'
      ? mode === 'retry'
        ? 'retried'
        : 'sent'
      : 'failed';

  await updateDoc(doc(db, 'email_logs', emailLog.id), {
    deliveryStatus: nextStatus,
    providerMessageId: clampString(
      dispatchResult.providerMessageId || emailLog.providerMessageId,
      140,
    ),
    errorDetails: clampString(dispatchResult.errorDetails, 500),
    retryCount: clampNumber((emailLog.retryCount || 0) + 1, 0, 50),
    updatedAt: serverTimestamp(),
  });

  const eeId = generateSafeDocId('ee');
  await setDoc(doc(db, 'email_events', eeId), {
    id: eeId,
    emailLogId: emailLog.id,
    clientId: emailLog.clientId,
    providerMessageId: clampString(dispatchResult.providerMessageId, 140),
    eventType: dispatchResult.deliveryStatus,
    webhookVerified: false,
    eventDetail: clampString(
      dispatchResult.ok
        ? `Renvoi ${mode} accepté par API`
        : dispatchResult.errorDetails,
      300,
    ),
    occurredAt: serverTimestamp(),
  });

  await recordAuditLog({
    actorUid: adminUid,
    actorEmail: adminEmail,
    actorRole: 'admin',
    action: mode === 'retry' ? 'email_retry' : 'email_resend',
    targetCollection: 'email_logs',
    targetId: emailLog.id,
    summary: `Courriel (${emailLog.emailType}) à ${emailLog.recipientEmail} -> ${nextStatus}.`,
  });

  return nextStatus;
}

// --- Portal Read & Write Operations ---
export async function listAllCustomersAdmin(): Promise<CustomerRecord[]> {
  const path = 'customers';
  try {
    const q = query(collection(db, 'customers'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CustomerRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateCustomerStatusAdmin(
  customerId: string,
  accountStatus: CustomerAccountStatus,
): Promise<void> {
  const path = `customers/${customerId}`;
  try {
    await updateDoc(doc(db, 'customers', customerId), {
      accountStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listClientOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), where('clientId', '==', uid), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllOrdersAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listClientPayments(uid: string): Promise<PaymentRecord[]> {
  const path = 'payments';
  try {
    const q = query(collection(db, 'payments'), where('clientId', '==', uid), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PaymentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllPaymentsAdmin(): Promise<PaymentRecord[]> {
  const path = 'payments';
  try {
    const q = query(collection(db, 'payments'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PaymentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllPaymentEventsAdmin(): Promise<PaymentEventRecord[]> {
  const path = 'payment_events';
  try {
    const q = query(collection(db, 'payment_events'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PaymentEventRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listClientEntitlements(uid: string): Promise<EntitlementRecord[]> {
  const path = 'entitlements';
  try {
    const q = query(collection(db, 'entitlements'), where('clientId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as EntitlementRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllEntitlementsAdmin(): Promise<EntitlementRecord[]> {
  const path = 'entitlements';
  try {
    const q = query(collection(db, 'entitlements'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as EntitlementRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listClientEmailLogs(uid: string): Promise<EmailLogRecord[]> {
  const path = 'email_logs';
  try {
    const q = query(collection(db, 'email_logs'), where('clientId', '==', uid), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as EmailLogRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllEmailLogsAdmin(): Promise<EmailLogRecord[]> {
  const path = 'email_logs';
  try {
    const q = query(collection(db, 'email_logs'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as EmailLogRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllEmailEventsAdmin(): Promise<EmailEventRecord[]> {
  const path = 'email_events';
  try {
    const q = query(collection(db, 'email_events'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as EmailEventRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listClientConsultations(uid: string): Promise<ConsultationRecord[]> {
  const path = 'consultations';
  try {
    const q = query(collection(db, 'consultations'), where('clientId', '==', uid), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ConsultationRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllConsultationsAdmin(): Promise<ConsultationRecord[]> {
  const path = 'consultations';
  try {
    const q = query(collection(db, 'consultations'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ConsultationRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateConsultationAdmin(
  consultationId: string,
  patch: {
    consultationDate: string;
    bookingStatus: BookingStatus;
    meetingLink: string;
    instructions: string;
  },
): Promise<void> {
  const path = `consultations/${consultationId}`;
  try {
    await updateDoc(doc(db, 'consultations', consultationId), {
      consultationDate: clampString(patch.consultationDate, 120),
      bookingStatus: patch.bookingStatus,
      meetingLink: clampString(patch.meetingLink, 300),
      instructions: clampString(patch.instructions, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Safe CSV Export Utility (Formula-Injection Guarded) ---
function csvSafeCell(value: unknown): string {
  const str = String(value ?? '');
  const guarded = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${guarded.replace(/"/g, '""')}"`;
}

export function buildTransactionsCsv(payments: PaymentRecord[]): string {
  const headers = [
    'Customer Full Name',
    'Customer Email',
    'Product/Service',
    'Amount',
    'Currency',
    'Payment Provider',
    'Stripe Payment ID',
    'Payment Status',
    'Payment Date',
    'Refund Status',
    'Customer ID',
    'Transaction ID',
  ];
  const rows = payments.map((p) => {
    const dateIso = p.paidAt || (p.createdAt ? p.createdAt.toDate().toISOString() : '');
    return [
      csvSafeCell(p.customerName),
      csvSafeCell(p.customerEmail),
      csvSafeCell(p.productName),
      csvSafeCell(p.amountCad),
      csvSafeCell(p.currency),
      csvSafeCell(p.paymentProvider),
      csvSafeCell(p.stripePaymentId),
      csvSafeCell(p.paymentStatus),
      csvSafeCell(dateIso),
      csvSafeCell(p.refundStatus),
      csvSafeCell(p.clientId),
      csvSafeCell(p.id),
    ].join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}

// --- Legacy Booking, Applications, Coaching Sessions & Framework Workbook Operations (Preserved) ---
export async function createBookingRecord(input: {
  clientId: string;
  clientName: string;
  clientEmail: string;
  country: string;
  type: BookingType;
  projectScope: BookingScope;
  paymentMethod: PaymentMethod;
  amountCad: number;
  scheduledSlot: string;
  packInterest: string;
}): Promise<{
  bookingId: string;
  emailStatuses: Array<{ type: EmailType; status: 'sent' | 'failed' }>;
}> {
  const bookingId = generateSafeDocId('bk');
  const path = `bookings/${bookingId}`;
  try {
    await setDoc(doc(db, 'bookings', bookingId), {
      clientId: input.clientId,
      clientName: clampString(input.clientName, 120),
      clientEmail: clampString(input.clientEmail, 160),
      country: clampString(input.country || 'Canada', 60),
      type: input.type,
      projectScope: input.projectScope,
      paymentMethod: input.paymentMethod,
      amountCad: clampNumber(input.amountCad, 0, 10000),
      scheduledSlot: clampString(input.scheduledSlot, 120),
      packInterest: clampString(input.packInterest, 120),
      status: 'pending' as BookingStatus,
      meetLink: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Send automatic confirmation + thank-you email for direct bookings / waitlist
    const safeName = clampString(input.clientName, 120);
    const safeEmail = clampString(input.clientEmail, 160);
    const confirmSubject = `Confirmation d’inscription (${input.packInterest}) — Aziz Chafi`;
    const confirmText = `Bonjour ${safeName}, votre inscription (${input.packInterest} · ${input.scheduledSlot}) est enregistrée sous la référence ${bookingId}.`;
    const confirmRes = await dispatchServerEmail({
      clientId: input.clientId,
      recipientName: safeName,
      recipientEmail: safeEmail,
      subject: confirmSubject,
      emailType: 'order_confirmation',
      htmlBody: `<p>${confirmText}</p>`,
      textBody: confirmText,
    });
    const confirmEmailId = generateSafeDocId('eml');
    await setDoc(doc(db, 'email_logs', confirmEmailId), {
      id: confirmEmailId,
      clientId: input.clientId,
      recipientName: safeName,
      recipientEmail: safeEmail,
      subject: clampString(confirmSubject, 200),
      emailType: 'order_confirmation',
      relatedTransactionId: bookingId,
      productName: clampString(input.packInterest, 160),
      bodyPreview: clampString(confirmText, 2000),
      deliveryStatus: confirmRes.deliveryStatus as EmailDeliveryStatus,
      providerMessageId: clampString(confirmRes.providerMessageId, 140),
      errorDetails: clampString(confirmRes.errorDetails, 500),
      retryCount: 0,
      sentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const thankSubject = `Merci ${safeName} — Aziz Chafi`;
    const thankText = `Bonjour ${safeName}, merci pour votre inscription à ${input.packInterest}. Vous recevrez vos accès et mises à jour directement par courriel et dans votre Espace Client.`;
    const thankRes = await dispatchServerEmail({
      clientId: input.clientId,
      recipientName: safeName,
      recipientEmail: safeEmail,
      subject: thankSubject,
      emailType: 'thank_you',
      htmlBody: `<p>${thankText}</p>`,
      textBody: thankText,
    });
    const thankEmailId = generateSafeDocId('eml');
    await setDoc(doc(db, 'email_logs', thankEmailId), {
      id: thankEmailId,
      clientId: input.clientId,
      recipientName: safeName,
      recipientEmail: safeEmail,
      subject: clampString(thankSubject, 200),
      emailType: 'thank_you',
      relatedTransactionId: bookingId,
      productName: clampString(input.packInterest, 160),
      bodyPreview: clampString(thankText, 2000),
      deliveryStatus: thankRes.deliveryStatus as EmailDeliveryStatus,
      providerMessageId: clampString(thankRes.providerMessageId, 140),
      errorDetails: clampString(thankRes.errorDetails, 500),
      retryCount: 0,
      sentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      bookingId,
      emailStatuses: [
        { type: 'order_confirmation', status: confirmRes.deliveryStatus },
        { type: 'thank_you', status: thankRes.deliveryStatus },
      ],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listClientBookings(uid: string): Promise<BookingRecord[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, 'bookings'), where('clientId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllBookings(): Promise<BookingRecord[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, 'bookings'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateBookingAdmin(
  bookingId: string,
  patch: {
    status: BookingStatus;
    meetLink: string;
    scheduledSlot: string;
    packInterest: string;
    amountCad: number;
  },
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: patch.status,
      meetLink: clampString(patch.meetLink, 300),
      scheduledSlot: clampString(patch.scheduledSlot, 120),
      packInterest: clampString(patch.packInterest, 120),
      amountCad: clampNumber(patch.amountCad, 0, 10000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelClientBooking(bookingId: string): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listClientApplications(uid: string): Promise<JobApplicationRecord[]> {
  const path = 'applications';
  try {
    const q = query(collection(db, 'applications'), where('clientId', '==', uid), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<JobApplicationRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllApplications(): Promise<JobApplicationRecord[]> {
  const path = 'applications';
  try {
    const q = query(collection(db, 'applications'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<JobApplicationRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createJobApplication(input: {
  clientId: string;
  company: string;
  roleTitle: string;
  province: string;
  channel: ApplicationChannel;
  salaryRange: string;
  stage: ApplicationStage;
  atsScore: number;
  notes: string;
}): Promise<string> {
  const appId = generateSafeDocId('app');
  const path = `applications/${appId}`;
  try {
    await setDoc(doc(db, 'applications', appId), {
      clientId: input.clientId,
      company: clampString(input.company, 100),
      roleTitle: clampString(input.roleTitle, 120),
      province: clampString(input.province || 'Ontario', 60),
      channel: input.channel,
      salaryRange: clampString(input.salaryRange, 60),
      stage: input.stage,
      atsScore: clampNumber(input.atsScore, 0, 100),
      notes: clampString(input.notes, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return appId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateJobApplication(
  applicationId: string,
  patch: {
    company: string;
    roleTitle: string;
    province: string;
    channel: ApplicationChannel;
    salaryRange: string;
    stage: ApplicationStage;
    atsScore: number;
    notes: string;
  },
): Promise<void> {
  const path = `applications/${applicationId}`;
  try {
    await updateDoc(doc(db, 'applications', applicationId), {
      company: clampString(patch.company, 100),
      roleTitle: clampString(patch.roleTitle, 120),
      province: clampString(patch.province, 60),
      channel: patch.channel,
      salaryRange: clampString(patch.salaryRange, 60),
      stage: patch.stage,
      atsScore: clampNumber(patch.atsScore, 0, 100),
      notes: clampString(patch.notes, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteJobApplication(applicationId: string): Promise<void> {
  const path = `applications/${applicationId}`;
  try {
    await deleteDoc(doc(db, 'applications', applicationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listClientSessions(uid: string): Promise<CoachingSessionRecord[]> {
  const path = 'sessions';
  try {
    const q = query(collection(db, 'sessions'), where('clientId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CoachingSessionRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllSessions(): Promise<CoachingSessionRecord[]> {
  const path = 'sessions';
  try {
    const q = query(collection(db, 'sessions'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CoachingSessionRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCoachingSessionAdmin(input: {
  clientId: string;
  clientName: string;
  title: string;
  packCode: PackTier;
  scheduledAt: string;
  meetLink: string;
  actionItems: string;
}): Promise<string> {
  const sessionId = generateSafeDocId('ses');
  const path = `sessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'sessions', sessionId), {
      clientId: input.clientId,
      clientName: clampString(input.clientName, 120),
      title: clampString(input.title, 160),
      packCode: input.packCode,
      scheduledAt: clampString(input.scheduledAt, 80),
      meetLink: clampString(input.meetLink, 300),
      status: 'scheduled' as SessionStatus,
      actionItems: clampString(input.actionItems, 1500),
      clientPrepDone: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return sessionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCoachingSessionAdmin(
  sessionId: string,
  patch: {
    title: string;
    packCode: PackTier;
    scheduledAt: string;
    meetLink: string;
    status: SessionStatus;
    actionItems: string;
    clientPrepDone: boolean;
  },
): Promise<void> {
  const path = `sessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'sessions', sessionId), {
      title: clampString(patch.title, 160),
      packCode: patch.packCode,
      scheduledAt: clampString(patch.scheduledAt, 80),
      meetLink: clampString(patch.meetLink, 300),
      status: patch.status,
      actionItems: clampString(patch.actionItems, 1500),
      clientPrepDone: Boolean(patch.clientPrepDone),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleSessionPrepClient(
  sessionId: string,
  clientPrepDone: boolean,
): Promise<void> {
  const path = `sessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'sessions', sessionId), {
      clientPrepDone,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchFrameworkWorkbook(
  uid: string,
): Promise<FrameworkWorkbookRecord | null> {
  const path = `frameworks/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'frameworks', uid));
    return snap.exists() ? (snap.data() as FrameworkWorkbookRecord) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveFrameworkWorkbook(
  uid: string,
  workbook: Omit<FrameworkWorkbookRecord, 'clientId' | 'updatedAt'>,
): Promise<void> {
  const path = `frameworks/${uid}`;
  try {
    await setDoc(doc(db, 'frameworks', uid), {
      clientId: uid,
      targetRoleProfile: clampString(workbook.targetRoleProfile, 1500),
      transferableSkills: clampString(workbook.transferableSkills, 1500),
      skillsGapAssessment: clampString(workbook.skillsGapAssessment, 1500),
      careerRoadmap: clampString(workbook.careerRoadmap, 1500),
      positioningStatement: clampString(workbook.positioningStatement, 1500),
      existingScore: clampNumber(workbook.existingScore, 0, 100),
      gapClosedScore: clampNumber(workbook.gapClosedScore, 0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listAllUsersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserProfileClient(
  uid: string,
  patch: {
    displayName: string;
    country: string;
    targetRole: string;
    targetSalary: string;
    immigrationTrack: ImmigrationTrack;
    crsScore: number;
  },
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampString(patch.displayName, 120),
      country: clampString(patch.country, 60),
      targetRole: clampString(patch.targetRole, 120),
      targetSalary: clampString(patch.targetSalary, 40),
      immigrationTrack: patch.immigrationTrack,
      crsScore: clampNumber(patch.crsScore, 0, 1200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserProfileAdmin(
  uid: string,
  patch: {
    packTier: PackTier;
    crsScore: number;
    readinessPercent: number;
    coachNotes: string;
    targetRole: string;
    targetSalary: string;
  },
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      packTier: patch.packTier,
      crsScore: clampNumber(patch.crsScore, 0, 1200),
      readinessPercent: clampNumber(patch.readinessPercent, 0, 100),
      coachNotes: clampString(patch.coachNotes, 2000),
      targetRole: clampString(patch.targetRole, 120),
      targetSalary: clampString(patch.targetSalary, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Note: Initializes ONLY catalog products, program settings, and sample coaching pipeline workspace — NEVER fabricates fake financial transactions or revenue!
export async function seedDemoRecordsAdmin(
  adminUid: string,
): Promise<{ createdCount: number }> {
  const path = 'products/seed';
  try {
    const now = serverTimestamp();

    const setupWrites: Array<{
      ref: ReturnType<typeof doc>;
      data: Record<string, unknown>;
    }> = [
      ...DEFAULT_PRODUCTS_CATALOG.map((prod) => ({
        ref: doc(db, 'products', prod.id),
        data: { ...prod, updatedAt: now },
      })),
      {
        ref: doc(db, 'platformSettings', 'programs'),
        data: {
          ...DEFAULT_PLATFORM_SETTINGS,
          updatedAt: now,
        },
      },
      {
        ref: doc(db, 'applications', 'demo_app_01'),
        data: {
          clientId: adminUid,
          company: 'Salesforce',
          roleTitle: 'Account Executive — Enterprise',
          province: 'Ontario (Toronto)',
          channel: 'marche_cache',
          salaryRange: '135K CAD/an + commission',
          stage: 'entretien_final',
          atsScore: 92,
          notes:
            'Contact direct VP Sales via approche décideur LinkedIn. Dernier tour prévu jeudi.',
          createdAt: now,
          updatedAt: now,
        },
      },
    ];

    const existingSnaps = await Promise.all(setupWrites.map((item) => getDoc(item.ref)));
    const batch = writeBatch(db);
    let createdCount = 0;

    setupWrites.forEach((item, index) => {
      if (!existingSnaps[index].exists()) {
        batch.set(item.ref, item.data);
        createdCount += 1;
      }
    });

    if (createdCount > 0) {
      await batch.commit();
    }

    return { createdCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
