import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'client' | 'admin';

export type PackTier =
  | 'consultation'
  | 'pack1'
  | 'pack2'
  | 'pack3'
  | 'rp_plus_carriere';

export type ImmigrationTrack =
  | 'carriere_seule'
  | 'entree_express'
  | 'pnp_provincial'
  | 'deja_au_canada';

export type BookingType = 'consultation' | 'masterclass' | 'workshop_waitlist';
export type BookingScope = 'carriere' | 'rp_carriere' | 'masterclass' | 'workshop';
export type PaymentMethod = 'card' | 'interac' | 'calendar' | 'stripe' | 'waitlist';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type ApplicationChannel =
  | 'ats_direct'
  | 'marche_cache'
  | 'linkedin_decideur'
  | 'reference';

export type ApplicationStage =
  | 'cible'
  | 'cv_ats_envoye'
  | 'entretien_rh'
  | 'entretien_final'
  | 'offre_recue'
  | 'signe'
  | 'cloture';

export type SessionStatus = 'scheduled' | 'completed' | 'cancelled';

export type CurrencyCode = 'CAD' | 'USD' | 'EUR';
export type CustomerAccountStatus = 'active' | 'suspended';
export type ProductSlug = 'masterclass' | 'workshop' | 'consultation';
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';
export type PaymentLifecycleStatus = 'pending' | 'succeeded' | 'failed' | 'refunded';
export type RefundStatus = 'none' | 'partial' | 'refunded';
export type PaymentProvider = 'stripe' | 'interac' | 'calendar';
export type EmailType =
  | 'thank_you'
  | 'order_confirmation'
  | 'payment_receipt'
  | 'masterclass_access'
  | 'workshop_access'
  | 'consultation_confirmation';
export type EmailDeliveryStatus =
  | 'pending'
  | 'sent'
  | 'delivered'
  | 'bounced'
  | 'opened'
  | 'clicked'
  | 'failed'
  | 'retried';
export type EmailWebhookEventType =
  | 'sent'
  | 'delivered'
  | 'bounced'
  | 'opened'
  | 'clicked'
  | 'failed';
export type AdminNotificationType =
  | 'payment_succeeded'
  | 'customer_registered'
  | 'email_failed'
  | 'refund_occurred'
  | 'consultation_booked';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  country: string;
  targetRole: string;
  targetSalary: string;
  packTier: PackTier;
  immigrationTrack: ImmigrationTrack;
  crsScore: number;
  readinessPercent: number;
  coachNotes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CustomerRecord {
  uid: string;
  email: string;
  fullName: string;
  country: string;
  accountStatus: CustomerAccountStatus;
  totalPurchases: number;
  totalSpentCad: number;
  purchasedProductIds: string[];
  consultationCount: number;
  registeredAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProductRecord {
  id: string;
  slug: ProductSlug;
  name: string;
  description: string;
  priceCad: number;
  currency: CurrencyCode;
  stripeProductId: string;
  stripePriceId: string;
  accessUrl: string;
  bookingUrl: string;
  isActive: boolean;
  updatedAt?: Timestamp;
}

export interface OrderRecord {
  id: string;
  orderReference: string;
  clientId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  amountCad: number;
  currency: CurrencyCode;
  status: OrderStatus;
  paymentStatus: PaymentLifecycleStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  clientId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  amountCad: number;
  currency: CurrencyCode;
  paymentProvider: PaymentProvider;
  stripePaymentId: string;
  stripeSessionId: string;
  paymentStatus: PaymentLifecycleStatus;
  refundStatus: RefundStatus;
  receiptUrl: string;
  failureReason: string;
  paidAt: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PaymentEventRecord {
  id: string;
  paymentId: string;
  orderId: string;
  clientId: string;
  stripeEventId: string;
  eventType: string;
  paymentStatus: PaymentLifecycleStatus;
  signatureVerified: boolean;
  rawSummary: string;
  createdAt?: Timestamp;
}

export interface EntitlementRecord {
  id: string;
  clientId: string;
  productId: string;
  productName: string;
  orderId: string;
  paymentId: string;
  active: boolean;
  accessUrl: string;
  resourcesNote: string;
  grantedAt: string;
  revokedAt: string;
  updatedAt?: Timestamp;
}

export interface EmailLogRecord {
  id: string;
  clientId: string;
  recipientName: string;
  recipientEmail: string;
  subject: string;
  emailType: EmailType;
  relatedTransactionId: string;
  productName: string;
  bodyPreview: string;
  deliveryStatus: EmailDeliveryStatus;
  providerMessageId: string;
  errorDetails: string;
  retryCount: number;
  sentAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface EmailEventRecord {
  id: string;
  emailLogId: string;
  clientId: string;
  providerMessageId: string;
  eventType: EmailWebhookEventType;
  webhookVerified: boolean;
  eventDetail: string;
  occurredAt?: Timestamp;
}

export interface ConsultationRecord {
  id: string;
  clientId: string;
  customerName: string;
  customerEmail: string;
  orderId: string;
  paymentId: string;
  bookingDate: string;
  consultationDate: string;
  paymentStatus: PaymentLifecycleStatus;
  bookingStatus: BookingStatus;
  meetingLink: string;
  instructions: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: 'admin' | 'client' | 'system';
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
  createdAt?: Timestamp;
}

export interface AdminNotificationRecord {
  id: string;
  type: AdminNotificationType;
  title: string;
  message: string;
  relatedUserId: string;
  relatedEntityId: string;
  isRead: boolean;
  createdAt?: Timestamp;
}

export interface BookingRecord {
  id: string;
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
  status: BookingStatus;
  meetLink: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface JobApplicationRecord {
  id: string;
  clientId: string;
  company: string;
  roleTitle: string;
  province: string;
  channel: ApplicationChannel;
  salaryRange: string;
  stage: ApplicationStage;
  atsScore: number;
  notes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CoachingSessionRecord {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  packCode: PackTier;
  scheduledAt: string;
  meetLink: string;
  status: SessionStatus;
  actionItems: string;
  clientPrepDone: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface FrameworkWorkbookRecord {
  clientId: string;
  targetRoleProfile: string;
  transferableSkills: string;
  skillsGapAssessment: string;
  careerRoadmap: string;
  positioningStatement: string;
  existingScore: number;
  gapClosedScore: number;
  updatedAt?: Timestamp;
}

export interface PlatformSettingsRecord {
  masterclassDateLabel: string;
  masterclassPriceCad: number;
  masterclassSeatsLeft: number;
  workshopStatus: 'open' | 'closed';
  workshopPriceCad: number;
  workshopStripeUrl: string;
  consultationPriceCad: number;
  updatedAt?: Timestamp;
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettingsRecord = {
  masterclassDateLabel: '18 décembre 2026 · 12 h 00 · Toronto',
  masterclassPriceCad: 97,
  masterclassSeatsLeft: 20,
  workshopStatus: 'closed',
  workshopPriceCad: 290,
  workshopStripeUrl: '',
  consultationPriceCad: 150,
};

export const DEFAULT_PRODUCTS_CATALOG: Array<Omit<ProductRecord, 'updatedAt'>> = [
  {
    id: 'masterclass',
    slug: 'masterclass',
    name: 'Masterclass +100K Canadian',
    description: '90 minutes en direct sur Google Meet : les 5 piliers exécutables pour accéder aux postes qualifiés au Canada.',
    priceCad: 97,
    currency: 'CAD',
    stripeProductId: '',
    stripePriceId: '',
    accessUrl: 'https://meet.google.com/aziz-masterclass-100k',
    bookingUrl: '#masterclass',
    isActive: true,
  },
  {
    id: 'workshop',
    slug: 'workshop',
    name: 'Workshop The 60% to Market-Ready Experience',
    description: '180 minutes de travail guidé avec 7 modules et 5 frameworks exécutifs pour transformer votre expérience.',
    priceCad: 290,
    currency: 'CAD',
    stripeProductId: '',
    stripePriceId: '',
    accessUrl: 'https://meet.google.com/aziz-workshop-60pct',
    bookingUrl: '#workshop',
    isActive: false,
  },
  {
    id: 'consultation',
    slug: 'consultation',
    name: 'Consultation Stratégique 1-on-1',
    description: 'Séance privée de 60 minutes avec Aziz Chafi pour auditer votre stratégie carrière et/ou résidence permanente.',
    priceCad: 150,
    currency: 'CAD',
    stripeProductId: '',
    stripePriceId: '',
    accessUrl: 'https://meet.google.com/aziz-consultation-1on1',
    bookingUrl: 'https://calendar.google.com',
    isActive: true,
  },
];

export const PACK_LABELS: Record<PackTier, string> = {
  consultation: 'Consultation Stratégique',
  pack1: 'Pack 1 — Positionnement',
  pack2: 'Pack 2 — Accès Marché',
  pack3: 'Pack 3 — Signature Contrat',
  rp_plus_carriere: 'RP + Carrière Élite',
};

export const TRACK_LABELS: Record<ImmigrationTrack, string> = {
  carriere_seule: 'Coaching carrière seul',
  entree_express: 'Entrée Express',
  pnp_provincial: 'Programme Provincial (PNP)',
  deja_au_canada: 'Déjà au Canada',
};

export const BOOKING_TYPE_LABELS: Record<BookingType, string> = {
  consultation: 'Consultation (1h)',
  masterclass: 'Masterclass +100K',
  workshop_waitlist: 'Liste d’attente Workshop',
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentLifecycleStatus, string> = {
  pending: 'En attente',
  succeeded: 'Réussi',
  failed: 'Échoué',
  refunded: 'Remboursé',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'En attente',
  paid: 'Payée',
  failed: 'Échouée',
  refunded: 'Remboursée',
  cancelled: 'Annulée',
};

export const REFUND_STATUS_LABELS: Record<RefundStatus, string> = {
  none: 'Aucun',
  partial: 'Partiel',
  refunded: 'Remboursé',
};

export const EMAIL_TYPE_LABELS: Record<EmailType, string> = {
  thank_you: 'Email de remerciement',
  order_confirmation: 'Confirmation de commande',
  payment_receipt: 'Reçu de paiement',
  masterclass_access: 'Accès Masterclass',
  workshop_access: 'Accès Workshop',
  consultation_confirmation: 'Confirmation Consultation',
};

export const EMAIL_DELIVERY_LABELS: Record<EmailDeliveryStatus, string> = {
  pending: 'En file d’attente',
  sent: 'Envoyé (API)',
  delivered: 'Livré (Webhook)',
  bounced: 'Rebond (Bounced)',
  opened: 'Ouvert (Webhook)',
  clicked: 'Cliqué (Webhook)',
  failed: 'Échoué',
  retried: 'Relancé',
};

export const NOTIFICATION_TYPE_LABELS: Record<AdminNotificationType, string> = {
  payment_succeeded: 'Nouveau paiement',
  customer_registered: 'Nouveau client',
  email_failed: 'Échec courriel',
  refund_occurred: 'Remboursement',
  consultation_booked: 'Consultation réservée',
};

export const CHANNEL_LABELS: Record<ApplicationChannel, string> = {
  ats_direct: 'ATS Direct',
  marche_cache: 'Marché caché',
  linkedin_decideur: 'Décideur LinkedIn',
  reference: 'Référence interne',
};

export const STAGE_LABELS: Record<ApplicationStage, string> = {
  cible: 'Poste ciblé',
  cv_ats_envoye: 'CV ATS envoyé',
  entretien_rh: 'Entretien RH',
  entretien_final: 'Entretien final',
  offre_recue: 'Offre reçue',
  signe: 'Contrat signé',
  cloture: 'Clôturé',
};

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  scheduled: 'Planifiée',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function generateSafeDocId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
