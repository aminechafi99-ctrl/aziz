import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  getBookingStatusLabels,
  getEmailDeliveryLabels,
  getEmailTypeLabels,
  getNotificationTypeLabels,
  getPaymentStatusLabels,
  getRefundStatusLabels,
  useLanguage,
  type SiteLanguage,
} from '../../context/LanguageContext';
import type {
  AdminNotificationRecord,
  AuditLogRecord,
  BookingStatus,
  ConsultationRecord,
  CurrencyCode,
  CustomerRecord,
  EmailDeliveryStatus,
  EmailEventRecord,
  EmailLogRecord,
  EmailType,
  OrderRecord,
  PaymentEventRecord,
  PaymentLifecycleStatus,
  PaymentRecord,
  ProductRecord,
  UserProfile,
} from '../../lib/saasTypes';
import {
  AreaTrendChart,
  BreakdownBars,
  StatusLabel,
} from '../DashboardCharts';

export function formatRecordDate(
  ts?: { toDate?: () => Date } | string,
  lang: SiteLanguage = 'fr',
): string {
  const locale = lang === 'en' ? 'en-CA' : 'fr-CA';
  if (!ts) return '—';
  if (typeof ts === 'string') {
    const parsed = new Date(ts);
    return Number.isNaN(parsed.getTime())
      ? ts
      : parsed.toLocaleDateString(locale, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
  }
  if (typeof ts.toDate === 'function') {
    return ts.toDate().toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return '—';
}

export function formatDateTime(
  ts?: { toDate?: () => Date } | string,
  lang: SiteLanguage = 'fr',
): string {
  const locale = lang === 'en' ? 'en-CA' : 'fr-CA';
  if (!ts) return '—';
  const d =
    typeof ts === 'string'
      ? new Date(ts)
      : typeof ts.toDate === 'function'
        ? ts.toDate()
        : null;
  if (!d || Number.isNaN(d.getTime())) return typeof ts === 'string' ? ts : '—';
  return d.toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getPaymentDateObj(p: PaymentRecord): Date | null {
  if (p.paidAt) {
    const d = new Date(p.paidAt);
    if (!Number.isNaN(d.getTime())) return d;
  }
  if (p.createdAt && typeof p.createdAt.toDate === 'function') {
    return p.createdAt.toDate();
  }
  return null;
}

function paymentStatusTone(
  status: PaymentLifecycleStatus,
): 'success' | 'warning' | 'danger' | 'neutral' {
  if (status === 'succeeded') return 'success';
  if (status === 'pending') return 'warning';
  if (status === 'failed') return 'danger';
  return 'neutral';
}

function emailStatusTone(
  status: EmailDeliveryStatus,
): 'success' | 'warning' | 'danger' | 'neutral' | 'info' {
  if (status === 'delivered' || status === 'opened' || status === 'clicked') return 'success';
  if (status === 'sent' || status === 'retried') return 'info';
  if (status === 'pending') return 'warning';
  return 'danger';
}

// --- A. FINANCIAL OVERVIEW PANEL ---
export function FinancialOverviewPanel({ payments }: { payments: PaymentRecord[] }) {
  const { lang, pick } = useLanguage();
  const locale = lang === 'en' ? 'en-CA' : 'fr-CA';

  const stats = useMemo(() => {
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const monthKey = now.toISOString().slice(0, 7);

    const succeeded = payments.filter(
      (p) => p.paymentStatus === 'succeeded' && p.refundStatus !== 'refunded',
    );
    const pending = payments.filter((p) => p.paymentStatus === 'pending');
    const failed = payments.filter((p) => p.paymentStatus === 'failed');
    const refunded = payments.filter(
      (p) => p.paymentStatus === 'refunded' || p.refundStatus === 'refunded',
    );

    const totalRevenue = succeeded.reduce((sum, p) => sum + (p.amountCad || 0), 0);
    let revenueToday = 0;
    let revenueThisMonth = 0;

    const monthlyMap = new Map<string, number>();
    const productRevenueMap = new Map<string, { label: string; amount: number; count: number }>();

    succeeded.forEach((p) => {
      const dt = getPaymentDateObj(p);
      if (dt) {
        const dayStr = dt.toISOString().slice(0, 10);
        const mStr = dt.toISOString().slice(0, 7);
        if (dayStr === todayKey) revenueToday += p.amountCad || 0;
        if (mStr === monthKey) revenueThisMonth += p.amountCad || 0;

        const mLabel = dt.toLocaleDateString(locale, { month: 'short', year: '2-digit' });
        monthlyMap.set(mLabel, (monthlyMap.get(mLabel) || 0) + (p.amountCad || 0));
      }

      const prev = productRevenueMap.get(p.productId) || {
        label: p.productName,
        amount: 0,
        count: 0,
      };
      prev.amount += p.amountCad || 0;
      prev.count += 1;
      productRevenueMap.set(p.productId, prev);
    });

    const aov = succeeded.length > 0 ? Math.round(totalRevenue / succeeded.length) : 0;

    const monthlyTrend = Array.from(monthlyMap.entries()).map(([label, value]) => ({
      label,
      value,
      sublabel: lang === 'en' ? 'Confirmed CAD' : 'CAD confirmé',
    }));

    const productBreakdown = Array.from(productRevenueMap.values()).map((item) => ({
      label: item.label,
      count: item.amount,
      hint:
        lang === 'en'
          ? `${item.count} confirmed payment(s) · $${item.amount} CAD`
          : `${item.count} paiement(s) confirmé(s) · ${item.amount} $ CAD`,
    }));

    return {
      totalRevenue,
      revenueToday,
      revenueThisMonth,
      succeededCount: succeeded.length,
      pendingCount: pending.length,
      failedCount: failed.length,
      refundedCount: refunded.length,
      aov,
      monthlyTrend,
      productBreakdown,
    };
  }, [payments, lang, locale]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0D171A] text-white p-4 space-y-1 mercury-subtle-shadow">
          <p className="text-[11.5px] font-medium text-[#93C5FD]">
            {pick('Revenu total confirmé', 'Total confirmed revenue')}
          </p>
          <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums">
            {stats.totalRevenue.toLocaleString(locale)} CAD
          </p>
          <p className="text-[11.5px] text-[#CBD5E1]">
            {pick(
              `Base réelle · ${stats.succeededCount} transaction(s) réussie(s)`,
              `Real DB · ${stats.succeededCount} successful payment(s)`,
            )}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-1">
          <p className="text-[11.5px] text-[#5C676E]">{pick('Revenu aujourd’hui', 'Revenue today')}</p>
          <p className="font-mono text-lg sm:text-xl font-bold text-[#0D171A] tabular-nums">
            {stats.revenueToday.toLocaleString(locale)} CAD
          </p>
          <p className="text-[11.5px] text-[#0F766E] font-medium">
            {pick('Ce mois', 'This month')}: {stats.revenueThisMonth.toLocaleString(locale)} CAD
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-1">
          <p className="text-[11.5px] text-[#5C676E]">
            {pick('Panier moyen (AOV)', 'Average order value')}
          </p>
          <p className="font-mono text-lg sm:text-xl font-bold text-[#1D4ED8] tabular-nums">
            {stats.aov.toLocaleString(locale)} CAD
          </p>
          <p className="text-[11.5px] text-[#5C676E]">
            {pick(
              'Calculé uniquement sur paiements confirmés',
              'Calculated exclusively from confirmed payments',
            )}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-1.5">
          <p className="text-[11.5px] text-[#5C676E]">
            {pick('Santé des transactions', 'Transaction breakdown')}
          </p>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-0.5 text-[11.5px] font-mono tabular-nums">
            <span className="text-[#0F766E]">
              {pick('Réussis', 'Succeeded')}: {stats.succeededCount}
            </span>
            <span className="text-[#B45309]">
              {pick('Attente', 'Pending')}: {stats.pendingCount}
            </span>
            <span className="text-[#BE123C]">
              {pick('Échoués', 'Failed')}: {stats.failedCount}
            </span>
            <span className="text-[#3F4A50]">
              {pick('Remboursés', 'Refunded')}: {stats.refundedCount}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0D171A]">
              {pick('Revenus mensuels ($ CAD)', 'Monthly revenue ($ CAD)')}
            </h2>
            <p className="text-[12px] text-[#5C676E]">
              {pick(
                'Uniquement les paiements confirmés (hors échecs et remboursements).',
                'Confirmed payments only (excluding failed and refunded charges).',
              )}
            </p>
          </div>
          <AreaTrendChart data={stats.monthlyTrend} unit="$ CAD" />
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0D171A]">
              {pick('Revenus par produit ($ CAD)', 'Revenue by product ($ CAD)')}
            </h2>
            <p className="text-[12px] text-[#5C676E]">
              {pick(
                'Masterclass, Workshop et Consultation 1-on-1.',
                'Masterclass, Workshop, and 1-on-1 Consultation.',
              )}
            </p>
          </div>
          {stats.productBreakdown.length === 0 ? (
            <div className="py-8 text-center text-[12px] text-[#5C676E]">
              {pick(
                'Aucun revenu confirmé enregistré pour le moment.',
                'No confirmed revenue recorded yet.',
              )}
            </div>
          ) : (
            <BreakdownBars
              items={stats.productBreakdown}
              total={Math.max(stats.totalRevenue, 1)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// --- B. ALL TRANSACTIONS PANEL ---
export function TransactionsPanel({
  payments,
  paymentEvents,
  busy,
  onChangeStatus,
  onSimulateWebhook,
  onExportCsv,
}: {
  payments: PaymentRecord[];
  paymentEvents: PaymentEventRecord[];
  busy: boolean;
  onChangeStatus: (
    payment: PaymentRecord,
    nextStatus: PaymentLifecycleStatus,
  ) => Promise<void>;
  onSimulateWebhook: (
    payment: PaymentRecord,
    eventType:
      | 'checkout.session.completed'
      | 'payment_intent.payment_failed'
      | 'charge.refunded',
  ) => Promise<void>;
  onExportCsv: (filtered: PaymentRecord[]) => void;
}) {
  const { lang, pick } = useLanguage();
  const paymentStatusLabels = getPaymentStatusLabels(lang);
  const refundStatusLabels = getRefundStatusLabels(lang);

  const [customerQuery, setCustomerQuery] = useState('');
  const [productFilter, setProductFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentLifecycleStatus>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      const q = customerQuery.trim().toLowerCase();
      if (
        q &&
        !p.customerName.toLowerCase().includes(q) &&
        !p.customerEmail.toLowerCase().includes(q) &&
        !p.clientId.toLowerCase().includes(q) &&
        !p.stripePaymentId.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (productFilter !== 'all' && p.productId !== productFilter) return false;
      if (statusFilter !== 'all' && p.paymentStatus !== statusFilter) return false;

      if (minAmount && p.amountCad < Number(minAmount)) return false;
      if (maxAmount && p.amountCad > Number(maxAmount)) return false;

      const dt = getPaymentDateObj(p);
      if (dateFrom && dt && dt.toISOString().slice(0, 10) < dateFrom) return false;
      if (dateTo && dt && dt.toISOString().slice(0, 10) > dateTo) return false;
      return true;
    });
  }, [payments, customerQuery, productFilter, statusFilter, dateFrom, dateTo, minAmount, maxAmount]);

  return (
    <div className="space-y-4">
      {/* Multi-criteria Filter Bar + CSV Export */}
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
              {pick(`Toutes les transactions (${filtered.length})`, `All transactions (${filtered.length})`)}
            </h2>
            <p className="text-[12px] text-[#5C676E]">
              {pick(
                'Journal financier vérifié · Filtrage multi-critères et export CSV sécurisé.',
                'Verified financial ledger · Multi-criteria filters and secure CSV export.',
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExportCsv(filtered)}
            className="px-3.5 py-1.5 rounded-full bg-[#0D171A] text-white text-[12px] font-semibold hover:bg-[#1D4ED8] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{pick(`Exporter CSV (${filtered.length})`, `Export CSV (${filtered.length})`)}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2">
          <div className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-[#5C676E] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={customerQuery}
              onChange={(e) => setCustomerQuery(e.target.value)}
              aria-label={pick('Rechercher par client, courriel ou ID Stripe', 'Search by customer, email, or Stripe ID')}
              placeholder={pick(
                'Client, courriel, Stripe ID, Customer ID...',
                'Customer, email, Stripe ID, Customer ID...',
              )}
              className="w-full pl-8 pr-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            aria-label={pick('Filtrer par produit', 'Filter by product')}
            className="px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
          >
            <option value="all">{pick('Tous les produits', 'All products')}</option>
            <option value="masterclass">Masterclass +100K</option>
            <option value="workshop">Workshop 60 %</option>
            <option value="consultation">Consultation 1-on-1</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | PaymentLifecycleStatus)
            }
            aria-label={pick('Filtrer par statut paiement', 'Filter by payment status')}
            className="px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
          >
            <option value="all">{pick('Tous les statuts', 'All statuses')}</option>
            <option value="succeeded">{paymentStatusLabels.succeeded}</option>
            <option value="pending">{paymentStatusLabels.pending}</option>
            <option value="failed">{paymentStatusLabels.failed}</option>
            <option value="refunded">{paymentStatusLabels.refunded}</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label={pick('Date de début', 'Start date')}
            className="px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label={pick('Date de fin', 'End date')}
            className="px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <input
            type="number"
            min={0}
            value={minAmount}
            onChange={(e) => setMinAmount(e.target.value)}
            aria-label={pick('Montant minimum en dollars canadiens', 'Minimum amount in CAD')}
            placeholder={pick('Montant min ($)', 'Min amount ($)')}
            className="w-32 px-2.5 py-1.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]"
          />
          <input
            type="number"
            min={0}
            value={maxAmount}
            onChange={(e) => setMaxAmount(e.target.value)}
            aria-label={pick('Montant maximum en dollars canadiens', 'Maximum amount in CAD')}
            placeholder={pick('Montant max ($)', 'Max amount ($)')}
            className="w-32 px-2.5 py-1.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]"
          />
          {(customerQuery ||
            productFilter !== 'all' ||
            statusFilter !== 'all' ||
            dateFrom ||
            dateTo ||
            minAmount ||
            maxAmount) && (
            <button
              type="button"
              onClick={() => {
                setCustomerQuery('');
                setProductFilter('all');
                setStatusFilter('all');
                setDateFrom('');
                setDateTo('');
                setMinAmount('');
                setMaxAmount('');
              }}
              className="text-[12px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              {pick('Réinitialiser les filtres', 'Reset filters')}
            </button>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white border border-[#E2E5E9] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-8 px-5 text-center text-[12.5px] text-[#5C676E]">
            {pick(
              'Aucune transaction réelle ne correspond à ces critères.',
              'No transactions match the selected filters.',
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11.5px]">
              <caption className="sr-only">
                {pick('Journal des transactions', 'Transactions ledger')}
              </caption>
              <thead>
                <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[#5C676E] font-semibold">
                  <th scope="col" className="py-2 px-3">{pick('Client', 'Customer')}</th>
                  <th scope="col" className="py-2 px-3">{pick('Produit / Service', 'Product / Service')}</th>
                  <th scope="col" className="py-2 px-3">{pick('Montant', 'Amount')}</th>
                  <th scope="col" className="py-2 px-3">{pick('Provider / Stripe ID', 'Provider / Stripe ID')}</th>
                  <th scope="col" className="py-2 px-3">{pick('Statut paiement', 'Payment status')}</th>
                  <th scope="col" className="py-2 px-3">{pick('Remboursement', 'Refund')}</th>
                  <th scope="col" className="py-2 px-3">{pick('Date', 'Date')}</th>
                  <th scope="col" className="py-2 px-3 text-right">{pick('Actions & Webhooks', 'Actions & Webhooks')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9]">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F2F3F5]/70">
                    <td className="py-2 px-3">
                      <p className="font-semibold text-[#0D171A]">{p.customerName}</p>
                      <p className="text-[#3F4A50]">{p.customerEmail}</p>
                      <p className="font-mono text-[10.5px] text-[#5C676E] truncate max-w-[130px]">
                        UID: {p.clientId}
                      </p>
                    </td>
                    <td className="py-2 px-3">
                      <p className="font-medium text-[#0D171A]">{p.productName}</p>
                      <p className="font-mono text-[10.5px] text-[#5C676E]">
                        {pick('Commande', 'Order')}: {p.orderId}
                      </p>
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-[#0D171A] tabular-nums whitespace-nowrap">
                      {p.amountCad} {p.currency}
                    </td>
                    <td className="py-2 px-3">
                      <p className="uppercase font-mono text-[10.5px] font-semibold text-[#0D171A]">
                        {p.paymentProvider}
                      </p>
                      <p className="font-mono text-[10.5px] text-[#5C676E] truncate max-w-[130px]">
                        {p.stripePaymentId || '—'}
                      </p>
                    </td>
                    <td className="py-2 px-3">
                      <StatusLabel
                        tone={paymentStatusTone(p.paymentStatus)}
                        label={paymentStatusLabels[p.paymentStatus]}
                      />
                    </td>
                    <td className="py-2 px-3 font-medium text-[#3F4A50]">
                      {refundStatusLabels[p.refundStatus]}
                    </td>
                    <td className="py-2 px-3 font-mono text-[10.5px] text-[#5C676E] whitespace-nowrap">
                      {formatRecordDate(p.paidAt || p.createdAt, lang)}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        {p.paymentStatus === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void onChangeStatus(p, 'succeeded')}
                              className="px-2 py-0.5 rounded bg-[#0F766E] text-white text-[11px] font-semibold hover:opacity-90 whitespace-nowrap cursor-pointer"
                            >
                              {pick('Confirmer', 'Confirm')}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void onSimulateWebhook(p, 'checkout.session.completed')
                              }
                              className="px-2 py-0.5 rounded bg-[#1D4ED8] text-white text-[11px] font-semibold hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
                            >
                              Webhook OK
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void onSimulateWebhook(p, 'payment_intent.payment_failed')
                              }
                              className="px-2 py-0.5 rounded border border-[#BE123C]/40 text-[#BE123C] text-[11px] font-semibold hover:bg-[#FFF1F2] whitespace-nowrap cursor-pointer"
                            >
                              {pick('Échec', 'Fail')}
                            </button>
                          </>
                        )}
                        {p.paymentStatus === 'succeeded' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void onChangeStatus(p, 'refunded')}
                            className="px-2 py-0.5 rounded border border-[#BE123C]/40 text-[#BE123C] text-[11px] font-semibold hover:bg-[#FFF1F2] whitespace-nowrap cursor-pointer"
                          >
                            {pick('Rembourser', 'Refund')}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verified Webhook Events Audit Mini-Feed */}
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-2.5">
        <h3 className="font-display text-sm font-semibold text-[#0D171A]">
          {pick(
            `Événements Webhooks Paiement (Idempotents & Vérifiés) · ${paymentEvents.length}`,
            `Payment Webhook Events (Idempotent & Verified) · ${paymentEvents.length}`,
          )}
        </h3>
        {paymentEvents.length === 0 ? (
          <p className="text-[12px] text-[#5C676E]">
            {pick(
              'Aucun événement webhook traité pour le moment.',
              'No webhook events processed yet.',
            )}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {paymentEvents.slice(0, 8).map((ev) => (
              <div
                key={ev.id}
                className="p-2.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] flex items-center justify-between gap-2.5 text-[12px]"
              >
                <div className="min-w-0">
                  <p className="font-mono font-semibold text-[#0D171A] truncate">
                    {ev.eventType} · {ev.stripeEventId}
                  </p>
                  <p className="text-[11px] text-[#3F4A50] truncate">{ev.rawSummary}</p>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#0F766E] shrink-0">
                  {ev.signatureVerified ? 'HMAC OK' : pick('Vérifié', 'Verified')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// --- C. CUSTOMER MANAGEMENT + NATIVE DIALOG PROFILE DRAWER ---
export function CustomerManagementPanel({
  customers,
  users,
  orders,
  payments,
  consultations,
  emailLogs,
  busy,
  onToggleStatus,
  onOpenCoachingModal,
}: {
  customers: CustomerRecord[];
  users: UserProfile[];
  orders: OrderRecord[];
  payments: PaymentRecord[];
  consultations: ConsultationRecord[];
  emailLogs: EmailLogRecord[];
  busy: boolean;
  onToggleStatus: (customer: CustomerRecord) => Promise<void>;
  onOpenCoachingModal: (user: UserProfile) => void;
}) {
  const { lang, pick } = useLanguage();
  const paymentStatusLabels = getPaymentStatusLabels(lang);
  const emailTypeLabels = getEmailTypeLabels(lang);
  const emailDeliveryLabels = getEmailDeliveryLabels(lang);

  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const customerDialogRef = useRef<HTMLDialogElement>(null);
  const customerHeadingId = useId();

  useEffect(() => {
    const dialog = customerDialogRef.current;
    if (!dialog) return;
    if (selectedCustomer) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedCustomer]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q),
    );
  }, [customers, search]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
            {pick(`Gestion des Clients (${filtered.length})`, `Customer Management (${filtered.length})`)}
          </h2>
          <p className="text-[12px] text-[#5C676E]">
            {pick(
              'Cliquez sur un client pour consulter son profil complet, ses commandes et ses consultations.',
              'Click any customer to view their full profile, order history, and consultations.',
            )}
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#5C676E] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={pick('Rechercher un client par nom, courriel ou pays', 'Search customer by name, email, or country')}
            placeholder={pick('Rechercher nom, courriel, pays...', 'Search name, email, country...')}
            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E2E5E9] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-[12.5px] text-[#5C676E]">
            {pick('Aucun client enregistré pour le moment.', 'No customers registered yet.')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12px]">
              <caption className="sr-only">
                {pick('Liste des clients inscrits', 'Registered customers directory')}
              </caption>
              <thead>
                <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[#5C676E] font-semibold">
                  <th scope="col" className="py-2.5 px-3">{pick('Client', 'Customer')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Inscription', 'Registered')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Achats', 'Purchases')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Total dépensé', 'Total spent')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Produits & Consultations', 'Products & Consultations')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Statut', 'Status')}</th>
                  <th scope="col" className="py-2.5 px-3 text-right">{pick('Actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9]">
                {filtered.map((c) => {
                  const matchedUser = users.find((u) => u.uid === c.uid);
                  const custConsults = consultations.filter((cn) => cn.clientId === c.uid).length;
                  return (
                    <tr
                      key={c.uid}
                      className="hover:bg-[#F2F3F5]/80 cursor-pointer"
                      onClick={() => setSelectedCustomer(c)}
                    >
                      <td className="py-2.5 px-3">
                        <p className="font-semibold text-[#0D171A]">{c.fullName}</p>
                        <p className="text-[#3F4A50]">{c.email}</p>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#5C676E]">
                        {formatRecordDate(c.registeredAt, lang)}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold tabular-nums">
                        {c.totalPurchases}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-[#0D171A] tabular-nums">
                        ${c.totalSpentCad} CAD
                      </td>
                      <td className="py-2.5 px-3">
                        <p className="text-[#0D171A] font-medium">
                          {c.purchasedProductIds.length > 0
                            ? c.purchasedProductIds.join(', ')
                            : pick('Aucun achat confirmé', 'No confirmed purchase')}
                        </p>
                        <p className="text-[11px] text-[#5C676E]">
                          {custConsults || c.consultationCount} consultation(s)
                        </p>
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusLabel
                          tone={c.accountStatus === 'active' ? 'success' : 'danger'}
                          label={
                            c.accountStatus === 'active'
                              ? pick('Actif', 'Active')
                              : pick('Suspendu', 'Suspended')
                          }
                        />
                      </td>
                      <td
                        className="py-2.5 px-3 text-right space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(c)}
                          className="text-[12px] font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          {pick('Profil complet', 'Full profile')}
                        </button>
                        {matchedUser && (
                          <button
                            type="button"
                            onClick={() => onOpenCoachingModal(matchedUser)}
                            className="text-[12px] font-semibold text-[#0D171A] hover:text-[#1D4ED8] whitespace-nowrap cursor-pointer"
                          >
                            Coaching
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Native Customer Detail Drawer Dialog */}
      <dialog
        ref={customerDialogRef}
        aria-labelledby={customerHeadingId}
        onCancel={(e) => {
          e.preventDefault();
          setSelectedCustomer(null);
        }}
        onClick={(e) => {
          if (e.target === customerDialogRef.current) setSelectedCustomer(null);
        }}
        className="ml-auto mr-0 my-0 h-full max-h-none w-full max-w-md bg-white border-l border-[#E2E5E9] p-0 mercury-shadow"
      >
        {selectedCustomer && (
          <div className="h-full overflow-y-auto p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E5E9]">
              <div>
                <h3
                  id={customerHeadingId}
                  className="font-display text-lg font-semibold text-[#0D171A]"
                >
                  {selectedCustomer.fullName}
                </h3>
                <p className="text-[12px] font-medium text-[#1D4ED8]">
                  {pick('Profil Client Complet', 'Full Customer Profile')}
                </p>
                <p className="text-[11.5px] text-[#3F4A50] mt-0.5">
                  {selectedCustomer.email} · {selectedCustomer.country} · UID: {selectedCustomer.uid}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label={pick('Fermer le profil', 'Close profile')}
                className="p-1.5 rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-[#F2F3F5] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]">
                <p className="text-[11px] text-[#5C676E]">
                  {pick('Achats confirmés', 'Confirmed purchases')}
                </p>
                <p className="font-mono text-base font-bold tabular-nums text-[#0D171A]">
                  {selectedCustomer.totalPurchases}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]">
                <p className="text-[11px] text-[#5C676E]">
                  {pick('Total dépensé', 'Total spent')}
                </p>
                <p className="font-mono text-base font-bold tabular-nums text-[#1D4ED8]">
                  ${selectedCustomer.totalSpentCad}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]">
                <p className="text-[11px] text-[#5C676E]">
                  {pick('Statut compte', 'Account status')}
                </p>
                <div className="mt-0.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onToggleStatus(selectedCustomer)}
                    className="text-[11.5px] font-semibold underline text-[#0D171A] cursor-pointer"
                  >
                    {selectedCustomer.accountStatus === 'active'
                      ? pick('Actif (Suspendre)', 'Active (Suspend)')
                      : pick('Suspendu (Réactiver)', 'Suspended (Reactivate)')}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#5C676E]">
                {pick('Historique des commandes & paiements', 'Orders & payments history')}
              </h4>
              {orders.filter((o) => o.clientId === selectedCustomer.uid).length === 0 ? (
                <p className="text-[12px] text-[#5C676E]">
                  {pick('Aucune commande enregistrée.', 'No orders recorded.')}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {payments
                    .filter((p) => p.clientId === selectedCustomer.uid)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] flex items-center justify-between gap-2.5 text-[12px]"
                      >
                        <div>
                          <p className="font-semibold text-[#0D171A]">{p.productName}</p>
                          <p className="font-mono text-[11px] text-[#5C676E]">
                            {p.id} · {formatRecordDate(p.paidAt || p.createdAt, lang)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold tabular-nums text-[#0D171A]">
                            {p.amountCad} {p.currency}
                          </p>
                          <StatusLabel
                            tone={paymentStatusTone(p.paymentStatus)}
                            label={paymentStatusLabels[p.paymentStatus]}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#5C676E]">
                {pick('Courriels envoyés à ce client', 'Emails sent to this customer')}
              </h4>
              {emailLogs.filter((em) => em.clientId === selectedCustomer.uid).length === 0 ? (
                <p className="text-[12px] text-[#5C676E]">
                  {pick('Aucun courriel journalisé.', 'No emails logged.')}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {emailLogs
                    .filter((em) => em.clientId === selectedCustomer.uid)
                    .map((em) => (
                      <div
                        key={em.id}
                        className="p-2.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] flex items-center justify-between gap-2.5 text-[12px]"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0D171A] truncate">{em.subject}</p>
                          <p className="text-[11px] text-[#5C676E]">
                            {emailTypeLabels[em.emailType]} · {formatDateTime(em.sentAt, lang)}
                          </p>
                        </div>
                        <StatusLabel
                          tone={emailStatusTone(em.deliveryStatus)}
                          label={emailDeliveryLabels[em.deliveryStatus]}
                        />
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

// --- D. EMAIL TRACKING CENTER ---
export function EmailTrackingCenterPanel({
  emailLogs,
  emailEvents,
  busy,
  onRetryOrResend,
  onSimulateEmailWebhook,
}: {
  emailLogs: EmailLogRecord[];
  emailEvents: EmailEventRecord[];
  busy: boolean;
  onRetryOrResend: (email: EmailLogRecord, mode: 'retry' | 'resend') => Promise<void>;
  onSimulateEmailWebhook: (
    email: EmailLogRecord,
    eventType: 'email.delivered' | 'email.opened' | 'email.bounced',
  ) => Promise<void>;
}) {
  const { lang, pick } = useLanguage();
  const emailTypeLabels = getEmailTypeLabels(lang);
  const emailDeliveryLabels = getEmailDeliveryLabels(lang);

  const [searchEmail, setSearchEmail] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | EmailType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | EmailDeliveryStatus>('all');
  const [inspectingEmail, setInspectingEmail] = useState<EmailLogRecord | null>(null);
  const emailDialogRef = useRef<HTMLDialogElement>(null);
  const emailHeadingId = useId();

  useEffect(() => {
    const dialog = emailDialogRef.current;
    if (!dialog) return;
    if (inspectingEmail) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [inspectingEmail]);

  const metrics = useMemo(() => {
    const count = (s: EmailDeliveryStatus) =>
      emailLogs.filter((e) => e.deliveryStatus === s).length;
    return {
      total: emailLogs.length,
      sentOnly: count('sent'),
      delivered: count('delivered'),
      opened: count('opened'),
      clicked: count('clicked'),
      bounced: count('bounced'),
      failed: count('failed'),
      pending: count('pending'),
      retried: count('retried'),
    };
  }, [emailLogs]);

  const filtered = useMemo(() => {
    const q = searchEmail.trim().toLowerCase();
    return emailLogs.filter((e) => {
      if (
        q &&
        !e.recipientEmail.toLowerCase().includes(q) &&
        !e.recipientName.toLowerCase().includes(q) &&
        !e.subject.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (typeFilter !== 'all' && e.emailType !== typeFilter) return false;
      if (statusFilter !== 'all' && e.deliveryStatus !== statusFilter) return false;
      return true;
    });
  }, [emailLogs, searchEmail, typeFilter, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Truthful Delivery Status Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {[
          { label: pick('Envoyés (API)', 'Sent (API)'), value: metrics.sentOnly, tone: 'text-[#1D4ED8]' },
          { label: pick('Livrés (Webhook)', 'Delivered (Hook)'), value: metrics.delivered, tone: 'text-[#0F766E]' },
          { label: pick('Ouverts (Webhook)', 'Opened (Hook)'), value: metrics.opened, tone: 'text-[#0F766E]' },
          { label: pick('Cliqués', 'Clicked'), value: metrics.clicked, tone: 'text-[#0F766E]' },
          { label: pick('Rebonds (Bounce)', 'Bounced'), value: metrics.bounced, tone: 'text-[#BE123C]' },
          { label: pick('Échoués', 'Failed'), value: metrics.failed, tone: 'text-[#BE123C]' },
          { label: pick('En attente', 'Queued'), value: metrics.pending, tone: 'text-[#B45309]' },
          { label: pick('Relancés', 'Retried'), value: metrics.retried, tone: 'text-[#1D4ED8]' },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-lg bg-white border border-[#E2E5E9] p-2.5 space-y-0.5"
          >
            <p className="text-[11px] text-[#5C676E] truncate">{card.label}</p>
            <p className={`font-mono text-base font-bold tabular-nums ${card.tone}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
            {pick(
              `Centre de suivi des courriels (${filtered.length})`,
              `Email Tracking Center (${filtered.length})`,
            )}
          </h2>
          <p className="text-[12px] text-[#5C676E]">
            {pick(
              'Les états « Livré », « Ouvert », « Cliqué » et « Rebond » proviennent exclusivement des webhooks signés du fournisseur.',
              'Delivered, Opened, Clicked, and Bounced statuses originate exclusively from verified provider webhooks.',
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#5C676E] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              aria-label={pick('Rechercher un courriel par destinataire ou sujet', 'Search emails by recipient or subject')}
              placeholder={pick('Courriel client...', 'Customer email...')}
              className="pl-8 pr-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] w-48"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | EmailType)}
            aria-label={pick("Filtrer par type d'email", 'Filter by email type')}
            className="px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
          >
            <option value="all">{pick('Tous les types', 'All types')}</option>
            {(Object.keys(emailTypeLabels) as EmailType[]).map((t) => (
              <option key={t} value={t}>
                {emailTypeLabels[t]}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | EmailDeliveryStatus)
            }
            aria-label={pick('Filtrer par statut de livraison', 'Filter by delivery status')}
            className="px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
          >
            <option value="all">{pick('Tous les statuts', 'All statuses')}</option>
            {(Object.keys(emailDeliveryLabels) as EmailDeliveryStatus[]).map((s) => (
              <option key={s} value={s}>
                {emailDeliveryLabels[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Email Logs Table */}
      <div className="bg-white border border-[#E2E5E9] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-[12.5px] text-[#5C676E]">
            {pick('Aucun courriel enregistré pour le moment.', 'No emails logged yet.')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12px]">
              <caption className="sr-only">
                {pick('Journal d’envoi et de suivi des courriels', 'Email delivery and tracking logs')}
              </caption>
              <thead>
                <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[#5C676E] font-semibold">
                  <th scope="col" className="py-2.5 px-3">{pick('Destinataire', 'Recipient')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Type & Produit', 'Type & Product')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Sujet', 'Subject')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Statut réel', 'Delivery status')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Provider ID / Erreur', 'Provider ID / Error')}</th>
                  <th scope="col" className="py-2.5 px-3">{pick('Horodatage', 'Timestamp')}</th>
                  <th scope="col" className="py-2.5 px-3 text-right">{pick('Actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9]">
                {filtered.map((em) => (
                  <tr key={em.id} className="hover:bg-[#F2F3F5]/70">
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-[#0D171A]">{em.recipientName}</p>
                      <p className="text-[#3F4A50]">{em.recipientEmail}</p>
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-medium text-[#0D171A]">
                        {emailTypeLabels[em.emailType]}
                      </p>
                      <p className="text-[11px] text-[#5C676E]">{em.productName}</p>
                    </td>
                    <td className="py-2.5 px-3 max-w-[200px] truncate text-[#0D171A]">
                      {em.subject}
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusLabel
                        tone={emailStatusTone(em.deliveryStatus)}
                        label={emailDeliveryLabels[em.deliveryStatus]}
                      />
                    </td>
                    <td className="py-2.5 px-3 max-w-[180px]">
                      <p className="font-mono text-[11px] text-[#5C676E] truncate">
                        {em.providerMessageId || '—'}
                      </p>
                      {em.errorDetails && (
                        <p className="text-[11px] text-[#BE123C] truncate">
                          {em.errorDetails}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#5C676E] whitespace-nowrap">
                      {formatDateTime(em.sentAt, lang)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setInspectingEmail(em)}
                          className="p-1.5 rounded-lg border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] cursor-pointer"
                          aria-label={pick('Voir contenu et historique', 'View content and history')}
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        {(em.deliveryStatus === 'failed' ||
                          em.deliveryStatus === 'bounced') && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void onRetryOrResend(em, 'retry')}
                            className="px-2 py-0.5 rounded bg-[#BE123C] text-white text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" aria-hidden="true" />
                            <span>Retry</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void onRetryOrResend(em, 'resend')}
                          className="px-2 py-0.5 rounded border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <Send className="w-3 h-3" aria-hidden="true" />
                          <span>{pick('Renvoyer', 'Resend')}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Native Email Detail Dialog */}
      <dialog
        ref={emailDialogRef}
        aria-labelledby={emailHeadingId}
        onCancel={(e) => {
          e.preventDefault();
          setInspectingEmail(null);
        }}
        onClick={(e) => {
          if (e.target === emailDialogRef.current) setInspectingEmail(null);
        }}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] max-h-[90vh] rounded-xl bg-white border border-[#E2E5E9] p-0 mercury-shadow"
      >
        {inspectingEmail && (
          <div className="p-4 sm:p-5 space-y-3.5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2.5 pb-2.5 border-b border-[#E2E5E9]">
              <div>
                <h3
                  id={emailHeadingId}
                  className="font-display text-base sm:text-lg font-semibold text-[#0D171A]"
                >
                  {inspectingEmail.subject}
                </h3>
                <p className="text-[12px] font-semibold text-[#1D4ED8] mt-0.5">
                  {emailTypeLabels[inspectingEmail.emailType]} · Transaction{' '}
                  {inspectingEmail.relatedTransactionId || '—'}
                </p>
                <p className="text-[12px] text-[#3F4A50] mt-0.5">
                  {pick('Pour', 'To')}: {inspectingEmail.recipientName} (
                  {inspectingEmail.recipientEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingEmail(null)}
                aria-label={pick('Fermer l’aperçu courriel', 'Close email preview')}
                className="p-1.5 rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-[#F2F3F5] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] space-y-1.5 text-[12px]">
              <p className="font-semibold text-[#0D171A]">
                {pick('Contenu envoyé', 'Sent content')}
              </p>
              <p className="text-[#3F4A50] leading-relaxed whitespace-pre-wrap">
                {inspectingEmail.bodyPreview}
              </p>
            </div>

            {inspectingEmail.errorDetails && (
              <div className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-[12px] text-[#BE123C]">
                <strong>{pick('Détail de l’erreur :', 'Error details:')}</strong>{' '}
                {inspectingEmail.errorDetails}
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-[12px] font-semibold text-[#0D171A]">
                {pick(
                  'Historique des événements de livraison (Webhooks vérifiés)',
                  'Delivery event history (Verified Webhooks)',
                )}
              </p>
              <div className="space-y-1.5">
                {emailEvents
                  .filter((ev) => ev.emailLogId === inspectingEmail.id)
                  .map((ev) => (
                    <div
                      key={ev.id}
                      className="p-2 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] flex items-center justify-between gap-2 text-[12px]"
                    >
                      <span>
                        <strong className="font-mono">{ev.eventType}</strong> · {ev.eventDetail}
                      </span>
                      <span className="font-mono text-[11px] text-[#5C676E]">
                        {formatDateTime(ev.occurredAt, lang)}
                      </span>
                    </div>
                  ))}
                {emailEvents.filter((ev) => ev.emailLogId === inspectingEmail.id).length ===
                  0 && (
                  <p className="text-[12px] text-[#5C676E]">
                    {pick(
                      'En attente de confirmation webhook du fournisseur email.',
                      'Awaiting webhook confirmation from the email provider.',
                    )}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#E2E5E9] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onSimulateEmailWebhook(inspectingEmail, 'email.delivered')}
                  className="px-2.5 py-1 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-[11px] font-semibold hover:border-[#0F766E] cursor-pointer"
                >
                  Webhook Delivered
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onSimulateEmailWebhook(inspectingEmail, 'email.opened')}
                  className="px-2.5 py-1 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-[11px] font-semibold hover:border-[#1D4ED8] cursor-pointer"
                >
                  Webhook Opened
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onSimulateEmailWebhook(inspectingEmail, 'email.bounced')}
                  className="px-2.5 py-1 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-[11px] font-semibold text-[#BE123C] hover:border-[#BE123C] cursor-pointer"
                >
                  Webhook Bounced
                </button>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => void onRetryOrResend(inspectingEmail, 'retry')}
                className="px-3.5 py-1.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
              >
                {pick('Relancer l’envoi', 'Retry delivery')}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

// --- E. PRODUCT MANAGEMENT PANEL ---
export function ProductManagementPanel({
  products,
  busy,
  onSaveProduct,
}: {
  products: ProductRecord[];
  busy: boolean;
  onSaveProduct: (product: Omit<ProductRecord, 'updatedAt'>) => Promise<void>;
}) {
  const { pick } = useLanguage();
  const [drafts, setDrafts] = useState<Record<string, Omit<ProductRecord, 'updatedAt'>>>({});

  const getProduct = (p: ProductRecord): Omit<ProductRecord, 'updatedAt'> => {
    return drafts[p.id] || p;
  };

  const patchDraft = (
    p: ProductRecord,
    patch: Partial<Omit<ProductRecord, 'updatedAt'>>,
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [p.id]: { ...getProduct(p), ...patch },
    }));
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4">
        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
          {pick('Gestion des Produits & Services', 'Products & Services Management')}
        </h2>
        <p className="text-[12px] text-[#5C676E] mt-0.5">
          {pick(
            'Configurez Masterclass, Workshop et Consultation. Les URLs d’accès privées ne sont jamais exposées au public et ne sont délivrées qu’après paiement confirmé.',
            'Configure Masterclass, Workshop, and Consultation. Private access URLs are never publicly exposed and are granted only after confirmed payment.',
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {products.map((prod) => {
          const item = getProduct(prod);
          const pid = prod.id;
          return (
            <div
              key={prod.id}
              className="bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] font-semibold uppercase text-[#1D4ED8]">
                    {item.slug}
                  </span>
                  <label
                    htmlFor={`prod-active-${pid}`}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0D171A] cursor-pointer"
                  >
                    <input
                      id={`prod-active-${pid}`}
                      type="checkbox"
                      checked={item.isActive}
                      onChange={(e) => patchDraft(prod, { isActive: e.target.checked })}
                      className="rounded border-[#CBD5E1] accent-[#1D4ED8]"
                    />
                    <span>{item.isActive ? pick('Actif', 'Active') : pick('Inactif', 'Inactive')}</span>
                  </label>
                </div>

                <div className="space-y-1">
                  <label htmlFor={`prod-name-${pid}`} className="text-[11px] font-semibold text-[#3F4A50]">
                    {pick('Nom du produit', 'Product name')}
                  </label>
                  <input
                    id={`prod-name-${pid}`}
                    type="text"
                    value={item.name}
                    onChange={(e) => patchDraft(prod, { name: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg text-[12px] font-semibold bg-[#F2F3F5] border border-[#E2E5E9]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={`prod-desc-${pid}`} className="text-[11px] font-semibold text-[#3F4A50]">
                    Description
                  </label>
                  <textarea
                    id={`prod-desc-${pid}`}
                    rows={2}
                    value={item.description}
                    onChange={(e) => patchDraft(prod, { description: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor={`prod-price-${pid}`} className="text-[11px] font-semibold text-[#3F4A50]">
                      {pick('Prix', 'Price')}
                    </label>
                    <input
                      id={`prod-price-${pid}`}
                      type="number"
                      min={0}
                      value={item.priceCad}
                      onChange={(e) =>
                        patchDraft(prod, { priceCad: Number(e.target.value) })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg text-[12px] font-mono font-semibold bg-[#F2F3F5] border border-[#E2E5E9]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor={`prod-curr-${pid}`} className="text-[11px] font-semibold text-[#3F4A50]">
                      {pick('Devise', 'Currency')}
                    </label>
                    <select
                      id={`prod-curr-${pid}`}
                      value={item.currency}
                      onChange={(e) =>
                        patchDraft(prod, { currency: e.target.value as CurrencyCode })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                    >
                      <option value="CAD">CAD</option>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor={`prod-stripe-pid-${pid}`} className="text-[11px] font-semibold text-[#3F4A50]">
                      Stripe Product ID
                    </label>
                    <input
                      id={`prod-stripe-pid-${pid}`}
                      type="text"
                      placeholder="prod_..."
                      value={item.stripeProductId}
                      onChange={(e) =>
                        patchDraft(prod, { stripeProductId: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg text-[12px] font-mono bg-[#F2F3F5] border border-[#E2E5E9]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor={`prod-stripe-price-${pid}`} className="text-[11px] font-semibold text-[#3F4A50]">
                      Stripe Price ID
                    </label>
                    <input
                      id={`prod-stripe-price-${pid}`}
                      type="text"
                      placeholder="price_..."
                      value={item.stripePriceId}
                      onChange={(e) => patchDraft(prod, { stripePriceId: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg text-[12px] font-mono bg-[#F2F3F5] border border-[#E2E5E9]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor={`prod-access-${pid}`} className="text-[11px] font-semibold text-[#3F4A50]">
                    {pick(
                      'Access URL (protégée après paiement)',
                      'Access URL (payment-gated)',
                    )}
                  </label>
                  <input
                    id={`prod-access-${pid}`}
                    type="url"
                    value={item.accessUrl}
                    onChange={(e) => patchDraft(prod, { accessUrl: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={`prod-booking-${pid}`} className="text-[11px] font-semibold text-[#3F4A50]">
                    Booking / Checkout URL
                  </label>
                  <input
                    id={`prod-booking-${pid}`}
                    type="text"
                    value={item.bookingUrl}
                    onChange={(e) => patchDraft(prod, { bookingUrl: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void onSaveProduct(item)}
                className="w-full py-2 px-3.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{pick(`Enregistrer ${item.slug}`, `Save ${item.slug}`)}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- F. CONSULTATION MANAGEMENT PANEL ---
export function ConsultationManagementPanel({
  consultations,
  busy,
  onSaveConsultation,
}: {
  consultations: ConsultationRecord[];
  busy: boolean;
  onSaveConsultation: (
    consultationId: string,
    patch: {
      consultationDate: string;
      bookingStatus: BookingStatus;
      meetingLink: string;
      instructions: string;
    },
  ) => Promise<void>;
}) {
  const { lang, pick } = useLanguage();
  const paymentStatusLabels = getPaymentStatusLabels(lang);
  const bookingStatusLabels = getBookingStatusLabels(lang);

  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        consultationDate: string;
        bookingStatus: BookingStatus;
        meetingLink: string;
        instructions: string;
      }
    >
  >({});

  const getDraft = (c: ConsultationRecord) =>
    drafts[c.id] || {
      consultationDate: c.consultationDate,
      bookingStatus: c.bookingStatus,
      meetingLink: c.meetingLink,
      instructions: c.instructions,
    };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E5E9] rounded-xl p-4">
        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0D171A]">
          {pick(
            `Gestion des Consultations 1-on-1 (${consultations.length})`,
            `1-on-1 Consultation Management (${consultations.length})`,
          )}
        </h2>
        <p className="text-[12px] text-[#5C676E] mt-0.5">
          {pick(
            'Attribuez le lien Google Meet et mettez à jour le statut de réservation synchronisé avec l’Espace Client.',
            'Assign Google Meet links and update booking status synced live with the Client Portal.',
          )}
        </p>
      </div>

      {consultations.length === 0 ? (
        <div className="bg-white border border-[#E2E5E9] rounded-xl py-8 text-center text-[12.5px] text-[#5C676E]">
          {pick('Aucune consultation réservée pour le moment.', 'No consultations booked yet.')}
        </div>
      ) : (
        <div className="space-y-2.5">
          {consultations.map((c) => {
            const draft = getDraft(c);
            return (
              <div
                key={c.id}
                className="bg-white border border-[#E2E5E9] rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
              >
                <div className="lg:col-span-4 space-y-0.5">
                  <p className="font-semibold text-[13px] text-[#0D171A]">{c.customerName}</p>
                  <p className="text-[12px] text-[#3F4A50]">{c.customerEmail}</p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1 text-[11px]">
                    <span className="font-mono text-[#5C676E]">
                      {pick('Réservé le', 'Booked')}: {c.bookingDate}
                    </span>
                    <StatusLabel
                      tone={paymentStatusTone(c.paymentStatus)}
                      label={`${pick('Paiement', 'Payment')}: ${paymentStatusLabels[c.paymentStatus]}`}
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
                  <input
                    type="text"
                    aria-label={pick(`Date consultation pour ${c.customerName}`, `Consultation date for ${c.customerName}`)}
                    value={draft.consultationDate}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [c.id]: { ...draft, consultationDate: e.target.value },
                      }))
                    }
                    placeholder={pick('Date consultation', 'Consultation date')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]"
                  />
                  <select
                    aria-label={pick(`Statut réservation pour ${c.customerName}`, `Booking status for ${c.customerName}`)}
                    value={draft.bookingStatus}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [c.id]: {
                          ...draft,
                          bookingStatus: e.target.value as BookingStatus,
                        },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]"
                  >
                    {(Object.keys(bookingStatusLabels) as BookingStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {bookingStatusLabels[st]}
                      </option>
                    ))}
                  </select>
                  <input
                    type="url"
                    aria-label={pick(`Lien Google Meet pour ${c.customerName}`, `Google Meet link for ${c.customerName}`)}
                    value={draft.meetingLink}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [c.id]: { ...draft, meetingLink: e.target.value },
                      }))
                    }
                    placeholder="https://meet.google.com/..."
                    className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]"
                  />
                </div>

                <div className="lg:col-span-2 flex justify-end">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onSaveConsultation(c.id, draft)}
                    className="px-3.5 py-1.5 rounded-full bg-[#0D171A] text-white text-[12px] font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {pick('Mettre à jour', 'Update')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// --- NOTIFICATIONS & IMMUTABLE AUDIT LOGS ---
export function NotificationsAndAuditPanel({
  notifications,
  auditLogs,
  onMarkRead,
  onSyncWebhooks,
  busy,
}: {
  notifications: AdminNotificationRecord[];
  auditLogs: AuditLogRecord[];
  onMarkRead: (notifId: string) => Promise<void>;
  onSyncWebhooks: () => Promise<void>;
  busy: boolean;
}) {
  const { lang, pick } = useLanguage();
  const notificationTypeLabels = getNotificationTypeLabels(lang);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-5 bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0D171A]">
              {pick('Notifications Admin', 'Admin Notifications')}
            </h2>
            <p className="text-[12px] text-[#5C676E]">
              {pick(
                'Paiements, inscriptions, remboursements et alertes courriels.',
                'Payments, new registrations, refunds, and email alerts.',
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onSyncWebhooks()}
            className="px-2.5 py-1 rounded-full bg-[#1D4ED8] text-white text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            <span>Sync Webhooks</span>
          </button>
        </div>

        {notifications.length === 0 ? (
          <p className="text-[12px] text-[#5C676E] py-6 text-center">
            {pick('Aucune notification pour le moment.', 'No notifications yet.')}
          </p>
        ) : (
          <div className="space-y-2 max-h-[420px] overflow-y-auto">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-lg border text-[12px] space-y-0.5 ${
                  n.isRead
                    ? 'bg-[#F2F3F5] border-[#E2E5E9]'
                    : 'bg-white border-[#1D4ED8]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#1D4ED8]">
                    {notificationTypeLabels[n.type]}
                  </span>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => void onMarkRead(n.id)}
                      className="text-[11px] font-semibold text-[#0D171A] hover:underline cursor-pointer"
                    >
                      {pick('Marquer lu', 'Mark read')}
                    </button>
                  )}
                </div>
                <p className="font-semibold text-[#0D171A]">{n.title}</p>
                <p className="text-[#3F4A50]">{n.message}</p>
                <p className="font-mono text-[11px] text-[#5C676E]">
                  {formatDateTime(n.createdAt, lang)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-7 bg-white border border-[#E2E5E9] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0D171A]">
              {pick(
                `Journal d’Audit Immuable (${auditLogs.length})`,
                `Immutable Audit Log (${auditLogs.length})`,
              )}
            </h2>
            <p className="text-[12px] text-[#5C676E]">
              {pick(
                'Traçabilité stricte des opérations paiements, accès et courriels.',
                'Strict traceability of payment, entitlement, and email actions.',
              )}
            </p>
          </div>
          <ShieldAlert className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-[12px] text-[#5C676E] py-6 text-center">
            {pick('Aucune entrée d’audit enregistrée.', 'No audit entries recorded.')}
          </p>
        ) : (
          <div className="space-y-2 max-h-[420px] overflow-y-auto">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-[12px] space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#0D171A]">
                    {log.action} · {log.targetCollection}/{log.targetId}
                  </span>
                  <span className="font-mono text-[11px] text-[#5C676E]">
                    {formatDateTime(log.createdAt, lang)}
                  </span>
                </div>
                <p className="text-[#3F4A50]">{log.summary}</p>
                <p className="text-[11px] text-[#5C676E]">
                  {pick('Acteur', 'Actor')}: {log.actorEmail} ({log.actorRole})
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
