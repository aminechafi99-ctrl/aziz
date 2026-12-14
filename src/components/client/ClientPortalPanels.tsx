import { useEffect, useId, useRef, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  Package,
  Printer,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import {
  getBookingStatusLabels,
  getEmailTypeLabels,
  getOrderStatusLabels,
  getPaymentStatusLabels,
  getRefundStatusLabels,
  useLanguage,
  type SiteLanguage,
} from '../../context/LanguageContext';
import type {
  ConsultationRecord,
  EmailDeliveryStatus,
  EmailLogRecord,
  EntitlementRecord,
  OrderRecord,
  PaymentLifecycleStatus,
  PaymentRecord,
} from '../../lib/saasTypes';
import { StatusLabel } from '../DashboardCharts';
import { formatDateTime, formatRecordDate } from '../admin/AdminCommercePanels';

function paymentTone(
  status: PaymentLifecycleStatus,
): 'success' | 'warning' | 'danger' | 'neutral' {
  if (status === 'succeeded') return 'success';
  if (status === 'pending') return 'warning';
  if (status === 'failed') return 'danger';
  return 'neutral';
}

function customerFriendlyEmailStatus(
  status: EmailDeliveryStatus,
  lang: SiteLanguage,
): {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
} {
  if (status === 'delivered' || status === 'opened' || status === 'clicked') {
    return { label: lang === 'en' ? 'Delivered' : 'Délivré', tone: 'success' };
  }
  if (status === 'sent' || status === 'retried') {
    return { label: lang === 'en' ? 'Sent' : 'Envoyé', tone: 'info' };
  }
  if (status === 'pending') {
    return { label: lang === 'en' ? 'Sending...' : 'En cours d’envoi', tone: 'warning' };
  }
  return {
    label: lang === 'en' ? 'Undelivered · contact support' : 'Non remis · contactez le support',
    tone: 'danger',
  };
}

// --- A. MY PURCHASES ---
export function MyPurchasesPanel({
  orders,
  onGoToContent,
  onExplorePrograms,
}: {
  orders: OrderRecord[];
  onGoToContent: () => void;
  onExplorePrograms: () => void;
}) {
  const { lang, pick } = useLanguage();
  const orderStatusLabels = getOrderStatusLabels(lang);
  const paymentStatusLabels = getPaymentStatusLabels(lang);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mercury-subtle-shadow">
        <div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
            {pick(`Mes achats (${orders.length})`, `My purchases (${orders.length})`)}
          </h2>
          <p className="text-[12px] text-[#5C676E] mt-0.5">
            {pick(
              'Historique complet de vos programmes, ateliers et consultations commandés.',
              'Complete history of all programs, workshops, and consultations you have ordered.',
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onExplorePrograms}
          className="px-3.5 py-1.5 rounded-full bg-[#0D171A] text-white text-[12px] font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {pick('Découvrir les programmes', 'Explore programs')}
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-[#F2F3F5] border border-[#E2E5E9] rounded-xl p-8 text-center space-y-2.5">
          <Package className="w-6 h-6 text-[#5C676E] mx-auto" aria-hidden="true" />
          <p className="text-[13px] font-semibold text-[#0D171A]">
            {pick('Aucun achat enregistré pour le moment', 'No purchases recorded yet')}
          </p>
          <p className="text-[12px] text-[#5C676E] max-w-md mx-auto">
            {pick(
              'Vos commandes de Masterclass, Workshop ou Consultation Stratégique apparaîtront ici avec leur référence officielle.',
              'Your Masterclass, Workshop, or Strategic Consultation orders will appear here with their official reference.',
            )}
          </p>
          <button
            type="button"
            onClick={onExplorePrograms}
            className="px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            {pick('Explorer la boutique', 'Browse programs')}
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5E9] rounded-xl overflow-hidden mercury-subtle-shadow">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12px]">
              <caption className="sr-only">
                {pick('Historique de mes commandes', 'Order purchase history')}
              </caption>
              <thead>
                <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[11.5px] text-[#5C676E]">
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">{pick('Référence', 'Reference')}</th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    {pick('Produit / Programme', 'Product / Program')}
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    {pick('Date d’achat', 'Purchase date')}
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    {pick('Montant payé', 'Amount paid')}
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">{pick('Paiement', 'Payment')}</th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">{pick('Accès', 'Access')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9]">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F2F3F5]/70">
                    <td className="py-2.5 px-3.5 font-mono font-semibold text-[#0D171A] whitespace-nowrap">
                      {ord.orderReference}
                    </td>
                    <td className="py-2.5 px-3.5">
                      <p className="font-semibold text-[#0D171A]">{ord.productName}</p>
                      <p className="text-[11px] text-[#5C676E]">
                        {pick('Commande', 'Order')}: {orderStatusLabels[ord.status]}
                      </p>
                    </td>
                    <td className="py-2.5 px-3.5 font-mono text-[#3F4A50] whitespace-nowrap">
                      {formatRecordDate(ord.createdAt, lang)}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-bold text-[#0D171A] tabular-nums whitespace-nowrap">
                      {ord.amountCad} {ord.currency}
                    </td>
                    <td className="py-2.5 px-3.5">
                      <StatusLabel
                        tone={paymentTone(ord.paymentStatus)}
                        label={paymentStatusLabels[ord.paymentStatus]}
                      />
                    </td>
                    <td className="py-2.5 px-3.5 text-right">
                      {ord.paymentStatus === 'succeeded' ? (
                        <button
                          type="button"
                          onClick={onGoToContent}
                          className="px-3 py-1 rounded-full bg-[#1D4ED8] text-white text-[11.5px] font-semibold hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
                        >
                          {pick('Accéder au contenu', 'Access content')}
                        </button>
                      ) : (
                        <span className="text-[11.5px] text-[#5C676E] whitespace-nowrap">
                          {pick('Confirmation requise', 'Confirmation pending')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// --- B. MY CONTENT (STRICTLY GATED BY CONFIRMED PAYMENT ENTITLEMENT) ---
export function MyContentPanel({
  entitlements,
  orders,
  onGoToFrameworks,
  onExplorePrograms,
}: {
  entitlements: EntitlementRecord[];
  orders: OrderRecord[];
  onGoToFrameworks: () => void;
  onExplorePrograms: () => void;
}) {
  const { lang, pick } = useLanguage();
  const paymentStatusLabels = getPaymentStatusLabels(lang);
  const activeEntitlements = entitlements.filter((e) => e.active);
  const pendingOrders = orders.filter(
    (o) =>
      o.paymentStatus !== 'succeeded' &&
      !activeEntitlements.some((ent) => ent.productId === o.productId),
  );

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mercury-subtle-shadow">
        <div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
            {pick(
              `Mes contenus & ressources débloqués (${activeEntitlements.length})`,
              `Unlocked content & resources (${activeEntitlements.length})`,
            )}
          </h2>
          <p className="text-[12px] text-[#5C676E] mt-0.5">
            {pick(
              'L’accès aux Masterclasses, Workshops et supports privés est débloqué automatiquement dès confirmation de votre paiement.',
              'Access to Masterclasses, Workshops, and private materials unlocks automatically once your payment is confirmed.',
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToFrameworks}
          className="px-3.5 py-1.5 rounded-full bg-[#F2F3F5] border border-[#E2E5E9] text-[#0D171A] text-[12px] font-semibold hover:border-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {pick('Ouvrir Workbook 60 %', 'Open 60% Workbook')}
        </button>
      </div>

      {activeEntitlements.length === 0 ? (
        <div className="bg-[#F2F3F5] border border-[#E2E5E9] rounded-xl p-8 text-center space-y-2.5">
          <Lock className="w-6 h-6 text-[#5C676E] mx-auto" aria-hidden="true" />
          <p className="text-[13px] font-semibold text-[#0D171A]">
            {pick(
              'Aucun contenu actif débloqué pour l’instant',
              'No unlocked content yet',
            )}
          </p>
          <p className="text-[12px] text-[#5C676E] max-w-md mx-auto">
            {pick(
              'Dès que votre paiement Stripe ou Interac est confirmé, vos liens d’accès Masterclass, Workshop et ressources apparaissent ici.',
              'As soon as your Stripe or Interac payment is confirmed, your Masterclass, Workshop, and resource links will appear here.',
            )}
          </p>
          <button
            type="button"
            onClick={onExplorePrograms}
            className="px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            {pick('Voir Masterclass & Workshop', 'Explore Masterclass & Workshop')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeEntitlements.map((ent) => (
            <div
              key={ent.id}
              className="rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-3 mercury-subtle-shadow flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0F766E]">
                    <Unlock className="w-3 h-3" aria-hidden="true" />
                    <span>{pick('Accès confirmé & actif', 'Confirmed & active access')}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#5C676E]">
                    {pick('Activé le', 'Unlocked')} {formatRecordDate(ent.grantedAt, lang)}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#0D171A]">
                  {ent.productName}
                </h3>
                <p className="text-[12px] text-[#3F4A50] leading-relaxed">{ent.resourcesNote}</p>
              </div>

              <div className="pt-2.5 border-t border-[#E2E5E9] flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#5C676E]">
                  {pick('Commande', 'Order')}: {ent.orderId}
                </span>
                {ent.accessUrl ? (
                  <a
                    href={ent.accessUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
                  >
                    <span>{pick('Ouvrir le programme', 'Open program')}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onGoToFrameworks}
                    className="px-3.5 py-1.5 rounded-full bg-[#0D171A] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    {pick('Accéder aux outils', 'Open tools')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingOrders.length > 0 && (
        <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-2.5">
          <h3 className="font-display text-sm font-semibold text-[#0D171A] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#B45309]" aria-hidden="true" />
            <span>
              {pick(
                `Contenus en attente de confirmation de paiement (${pendingOrders.length})`,
                `Content awaiting payment confirmation (${pendingOrders.length})`,
              )}
            </span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {pendingOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] flex items-center justify-between gap-2.5 text-[12px]"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="font-semibold text-[#0D171A] truncate">{ord.productName}</p>
                  <p className="font-mono text-[11px] text-[#5C676E]">
                    {pick('Réf.', 'Ref.')} {ord.orderReference} · {ord.amountCad} {ord.currency}
                  </p>
                </div>
                <StatusLabel
                  tone={paymentTone(ord.paymentStatus)}
                  label={paymentStatusLabels[ord.paymentStatus]}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// --- C. MY CONSULTATIONS ---
export function MyConsultationsPanel({
  consultations,
  onBookConsultation,
}: {
  consultations: ConsultationRecord[];
  onBookConsultation: () => void;
}) {
  const { lang, pick } = useLanguage();
  const paymentStatusLabels = getPaymentStatusLabels(lang);
  const bookingStatusLabels = getBookingStatusLabels(lang);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mercury-subtle-shadow">
        <div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
            {pick(
              `Mes consultations 1-on-1 (${consultations.length})`,
              `My 1-on-1 consultations (${consultations.length})`,
            )}
          </h2>
          <p className="text-[12px] text-[#5C676E] mt-0.5">
            {pick(
              'Suivez votre rendez-vous stratégique, les instructions de préparation et votre lien Google Meet.',
              'Track your strategic appointment, preparation instructions, and Google Meet link.',
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onBookConsultation}
          className="px-3.5 py-1.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {pick('+ Réserver une consultation', '+ Book a consultation')}
        </button>
      </div>

      {consultations.length === 0 ? (
        <div className="bg-[#F2F3F5] border border-[#E2E5E9] rounded-xl p-8 text-center space-y-2.5">
          <Calendar className="w-6 h-6 text-[#5C676E] mx-auto" aria-hidden="true" />
          <p className="text-[13px] font-semibold text-[#0D171A]">
            {pick(
              'Aucune consultation enregistrée sur ce compte',
              'No consultation booked on this account',
            )}
          </p>
          <p className="text-[12px] text-[#5C676E] max-w-md mx-auto">
            {pick(
              'Réservez une Consultation Stratégique 1-on-1 (150 $ CAD) pour obtenir votre plan d’action RP & Carrière personnalisé.',
              'Book a 1-on-1 Strategic Consultation ($150 CAD) for your personalized PR & Career roadmap.',
            )}
          </p>
          <button
            type="button"
            onClick={onBookConsultation}
            className="px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            {pick('Réserver une Consultation', 'Book a Consultation')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {consultations.map((c) => {
            const canJoinMeet =
              c.bookingStatus === 'confirmed' &&
              c.paymentStatus === 'succeeded' &&
              Boolean(c.meetingLink);
            return (
              <div
                key={c.id}
                className="bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-3 mercury-subtle-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="font-mono text-[11.5px] text-[#5C676E]">
                      {pick('Réservée le', 'Booked on')} {c.bookingDate} ·{' '}
                      {pick('Commande', 'Order')} {c.orderId}
                    </p>
                    <h3 className="font-display text-base font-semibold text-[#0D171A]">
                      {pick('Consultation Stratégique 1-on-1', '1-on-1 Strategic Consultation')} ·{' '}
                      {c.consultationDate}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <StatusLabel
                      tone={paymentTone(c.paymentStatus)}
                      label={`${pick('Paiement', 'Payment')}: ${paymentStatusLabels[c.paymentStatus]}`}
                    />
                    <StatusLabel
                      tone={
                        c.bookingStatus === 'confirmed' || c.bookingStatus === 'completed'
                          ? 'success'
                          : c.bookingStatus === 'cancelled'
                            ? 'danger'
                            : 'warning'
                      }
                      label={`${pick('Statut', 'Status')}: ${bookingStatusLabels[c.bookingStatus]}`}
                    />
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-[12px] text-[#3F4A50] leading-relaxed space-y-0.5">
                  <p className="font-semibold text-[#0D171A]">
                    {pick('Instructions de préparation', 'Preparation instructions')}
                  </p>
                  <p>{c.instructions}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#E2E5E9]">
                  <span className="text-[11.5px] text-[#5C676E]">
                    {canJoinMeet
                      ? pick(
                          'Votre lien Google Meet est actif pour votre créneau.',
                          'Your Google Meet link is active for your scheduled slot.',
                        )
                      : pick(
                          'Le lien Google Meet est activé après confirmation du paiement.',
                          'The Google Meet link activates once payment is confirmed.',
                        )}
                  </span>
                  {canJoinMeet && (
                    <a
                      href={c.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
                    >
                      <span>{pick('Rejoindre Google Meet', 'Join Google Meet')}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// --- D. MY PAYMENTS (+ NATIVE DIALOG RECEIPT MODAL) ---
export function MyPaymentsPanel({ payments }: { payments: PaymentRecord[] }) {
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);
  const receiptDialogRef = useRef<HTMLDialogElement>(null);
  const receiptHeadingId = useId();
  const { lang, pick } = useLanguage();
  const paymentStatusLabels = getPaymentStatusLabels(lang);
  const refundStatusLabels = getRefundStatusLabels(lang);

  useEffect(() => {
    const dialog = receiptDialogRef.current;
    if (!dialog) return;
    if (selectedReceipt) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedReceipt]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 mercury-subtle-shadow">
        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
          {pick(
            `Mes paiements & reçus officiels (${payments.length})`,
            `My payments & official receipts (${payments.length})`,
          )}
        </h2>
        <p className="text-[12px] text-[#5C676E] mt-0.5">
          {pick(
            'Consultez votre historique transactionnel complet et téléchargez vos reçus confirmés.',
            'Review your complete transaction history and download confirmed receipts.',
          )}
        </p>
      </div>

      {payments.length === 0 ? (
        <div className="bg-[#F2F3F5] border border-[#E2E5E9] rounded-xl p-8 text-center space-y-1.5">
          <FileText className="w-6 h-6 text-[#5C676E] mx-auto" aria-hidden="true" />
          <p className="text-[13px] font-semibold text-[#0D171A]">
            {pick('Aucune transaction enregistrée', 'No transactions recorded')}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5E9] rounded-xl overflow-hidden mercury-subtle-shadow">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12px]">
              <caption className="sr-only">
                {pick('Mes paiements et reçus officiels', 'Payments and official receipts')}
              </caption>
              <thead>
                <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[11.5px] text-[#5C676E]">
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">
                    {pick('Transaction & Produit', 'Transaction & Product')}
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">{pick('Date', 'Date')}</th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">{pick('Moyen', 'Method')}</th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    {pick('Montant', 'Amount')}
                  </th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold">{pick('Statut', 'Status')}</th>
                  <th scope="col" className="py-2.5 px-3.5 font-semibold text-right">
                    {pick('Reçu officiel', 'Official receipt')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9]">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F2F3F5]/70">
                    <td className="py-2.5 px-3.5">
                      <p className="font-semibold text-[#0D171A]">{p.productName}</p>
                      <p className="font-mono text-[11px] text-[#5C676E]">ID: {p.id}</p>
                    </td>
                    <td className="py-2.5 px-3.5 font-mono text-[#3F4A50] whitespace-nowrap">
                      {formatRecordDate(p.paidAt || p.createdAt, lang)}
                    </td>
                    <td className="py-2.5 px-3.5 uppercase font-mono text-[11.5px] text-[#3F4A50]">
                      {p.paymentProvider}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-bold text-[#0D171A] tabular-nums whitespace-nowrap">
                      {p.amountCad} {p.currency}
                    </td>
                    <td className="py-2.5 px-3.5">
                      <div className="space-y-0.5">
                        <StatusLabel
                          tone={paymentTone(p.paymentStatus)}
                          label={paymentStatusLabels[p.paymentStatus]}
                        />
                        {p.refundStatus !== 'none' && (
                          <p className="text-[11px] text-[#5C676E]">
                            {refundStatusLabels[p.refundStatus]}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3.5 text-right">
                      {p.paymentStatus === 'succeeded' || Boolean(p.receiptUrl) ? (
                        <div className="inline-flex items-center gap-1.5">
                          {p.receiptUrl && !p.receiptUrl.startsWith('#') && (
                            <a
                              href={p.receiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#1D4ED8] font-semibold hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <span>Stripe</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedReceipt(p)}
                            className="px-2.5 py-1 rounded-full bg-[#F2F3F5] border border-[#E2E5E9] text-[#0D171A] text-[11.5px] font-semibold hover:border-[#1D4ED8] whitespace-nowrap cursor-pointer"
                          >
                            {pick('Voir reçu', 'View receipt')}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[#5C676E]">{pick('En attente', 'Pending')}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <dialog
        ref={receiptDialogRef}
        aria-labelledby={receiptHeadingId}
        onCancel={(e) => {
          e.preventDefault();
          setSelectedReceipt(null);
        }}
        onClick={(e) => {
          if (e.target === receiptDialogRef.current) setSelectedReceipt(null);
        }}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-white border border-[#E2E5E9] p-0 mercury-shadow"
      >
        {selectedReceipt && (
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E5E9]">
              <div>
                <h3
                  id={receiptHeadingId}
                  className="font-display text-lg font-semibold text-[#0D171A]"
                >
                  {pick('Reçu officiel · Aziz Chafi', 'Official Receipt · Aziz Chafi')}
                </h3>
                <p className="text-[11.5px] font-medium text-[#1D4ED8] mt-0.5">
                  {pick('Stratégie +100K Canada', '+100K Canada Strategy')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                aria-label={pick('Fermer le reçu', 'Close receipt')}
                className="p-1.5 rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-[#F2F3F5] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#E2E5E9]">
                <span className="text-[#5C676E]">{pick('Client', 'Client')}</span>
                <span className="font-semibold text-[#0D171A] text-right">
                  {selectedReceipt.customerName} ({selectedReceipt.customerEmail})
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#E2E5E9]">
                <span className="text-[#5C676E]">{pick('Programme / Service', 'Program / Service')}</span>
                <span className="font-semibold text-[#0D171A] text-right">
                  {selectedReceipt.productName}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#E2E5E9]">
                <span className="text-[#5C676E]">
                  {pick('Référence transaction', 'Transaction reference')}
                </span>
                <span className="font-mono text-[#0D171A] text-right">{selectedReceipt.id}</span>
              </div>
              <div className="flex justify-between gap-3 py-1.5 border-b border-[#E2E5E9]">
                <span className="text-[#5C676E]">{pick('Date de règlement', 'Payment date')}</span>
                <span className="font-mono text-[#0D171A]">
                  {formatRecordDate(selectedReceipt.paidAt || selectedReceipt.createdAt, lang)}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1.5">
                <span className="text-[#5C676E]">{pick('Montant total réglé', 'Total paid')}</span>
                <span className="font-mono text-sm font-bold text-[#0F766E] tabular-nums">
                  {selectedReceipt.amountCad} {selectedReceipt.currency}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E5E9]">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#0F766E] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{pick('Paiement vérifié', 'Verified payment')}</span>
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0D171A] text-white text-[12px] font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                <Printer className="w-3 h-3" aria-hidden="true" />
                <span>{pick('Imprimer / PDF', 'Print / PDF')}</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

// --- E. MY EMAILS (CUSTOMER-SAFE NOTIFICATION HISTORY + NATIVE DIALOG) ---
export function MyEmailsPanel({ emailLogs }: { emailLogs: EmailLogRecord[] }) {
  const [selectedEmail, setSelectedEmail] = useState<EmailLogRecord | null>(null);
  const emailDialogRef = useRef<HTMLDialogElement>(null);
  const emailHeadingId = useId();
  const { lang, pick } = useLanguage();
  const emailTypeLabels = getEmailTypeLabels(lang);

  useEffect(() => {
    const dialog = emailDialogRef.current;
    if (!dialog) return;
    if (selectedEmail) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedEmail]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 mercury-subtle-shadow">
        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
          {pick(
            `Mes notifications & courriels (${emailLogs.length})`,
            `My notifications & emails (${emailLogs.length})`,
          )}
        </h2>
        <p className="text-[12px] text-[#5C676E] mt-0.5">
          {pick(
            'Historique de vos confirmations d’achat, reçus et instructions d’accès envoyés sur votre courriel.',
            'History of purchase confirmations, receipts, and access instructions sent to your inbox.',
          )}
        </p>
      </div>

      {emailLogs.length === 0 ? (
        <div className="bg-[#F2F3F5] border border-[#E2E5E9] rounded-xl p-8 text-center space-y-1.5">
          <Mail className="w-6 h-6 text-[#5C676E] mx-auto" aria-hidden="true" />
          <p className="text-[13px] font-semibold text-[#0D171A]">
            {pick('Aucune notification envoyée pour le moment', 'No notifications sent yet')}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {emailLogs.map((em) => {
            const safeStatus = customerFriendlyEmailStatus(em.deliveryStatus, lang);
            return (
              <div
                key={em.id}
                className="bg-white border border-[#E2E5E9] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mercury-subtle-shadow"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#1D4ED8] font-semibold">
                    <span>{emailTypeLabels[em.emailType]}</span>
                    <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                    <span className="font-mono text-[#5C676E]">
                      {formatDateTime(em.sentAt, lang)}
                    </span>
                  </div>
                  <p className="text-[13px] font-semibold text-[#0D171A] truncate">{em.subject}</p>
                  <p className="text-[12px] text-[#3F4A50] truncate">{em.bodyPreview}</p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <StatusLabel tone={safeStatus.tone} label={safeStatus.label} />
                  <button
                    type="button"
                    onClick={() => setSelectedEmail(em)}
                    className="px-3 py-1 rounded-full bg-[#F2F3F5] border border-[#E2E5E9] text-[11.5px] font-semibold text-[#0D171A] hover:border-[#1D4ED8] whitespace-nowrap cursor-pointer"
                  >
                    {pick('Lire', 'Read')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <dialog
        ref={emailDialogRef}
        aria-labelledby={emailHeadingId}
        onCancel={(e) => {
          e.preventDefault();
          setSelectedEmail(null);
        }}
        onClick={(e) => {
          if (e.target === emailDialogRef.current) setSelectedEmail(null);
        }}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-white border border-[#E2E5E9] p-0 mercury-shadow"
      >
        {selectedEmail && (
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#E2E5E9]">
              <div>
                <h3
                  id={emailHeadingId}
                  className="font-display text-base font-semibold text-[#0D171A]"
                >
                  {selectedEmail.subject}
                </h3>
                <p className="text-[11.5px] font-semibold text-[#1D4ED8] mt-0.5">
                  {emailTypeLabels[selectedEmail.emailType]}
                </p>
                <p className="text-[11.5px] text-[#5C676E]">
                  {pick('Destinataire', 'Recipient')}: {selectedEmail.recipientEmail} ·{' '}
                  {formatDateTime(selectedEmail.sentAt, lang)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEmail(null)}
                aria-label={pick('Fermer la notification', 'Close notification')}
                className="p-1.5 rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-[#F2F3F5] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-[12px] text-[#3F4A50] leading-relaxed whitespace-pre-wrap">
              {selectedEmail.bodyPreview}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
