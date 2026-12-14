import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  CalendarClock,
  Check,
  CreditCard,
  Database,
  ExternalLink,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getBookingStatusLabels,
  getBookingTypeLabels,
  getPackLabels,
  getSessionStatusLabels,
  getStageLabels,
  LanguageToggle,
  useLanguage,
} from '../context/LanguageContext';
import {
  ackWebhookSyncEvents,
  fetchPendingWebhookSyncEvents,
  triggerAdminSignedWebhookTest,
  triggerServerRefund,
} from '../lib/automationApi';
import {
  applyWebhookSyncQueueAdmin,
  buildTransactionsCsv,
  createCoachingSessionAdmin,
  listAdminNotifications,
  listAllApplications,
  listAllBookings,
  listAllConsultationsAdmin,
  listAllCustomersAdmin,
  listAllEmailEventsAdmin,
  listAllEmailLogsAdmin,
  listAllOrdersAdmin,
  listAllPaymentEventsAdmin,
  listAllPaymentsAdmin,
  listAllSessions,
  listAllUsersAdmin,
  listAuditLogsAdmin,
  listProductsAdmin,
  markAdminNotificationRead,
  reconcilePaymentStatusAdmin,
  retryOrResendEmailAdmin,
  savePlatformSettings,
  seedDemoRecordsAdmin,
  updateBookingAdmin,
  updateCoachingSessionAdmin,
  updateConsultationAdmin,
  updateCustomerStatusAdmin,
  updateUserProfileAdmin,
  upsertProductAdmin,
} from '../lib/saasService';
import type {
  AdminNotificationRecord,
  AuditLogRecord,
  BookingRecord,
  BookingStatus,
  CoachingSessionRecord,
  ConsultationRecord,
  CustomerRecord,
  EmailEventRecord,
  EmailLogRecord,
  JobApplicationRecord,
  OrderRecord,
  PackTier,
  PaymentEventRecord,
  PaymentLifecycleStatus,
  PaymentRecord,
  ProductRecord,
  SessionStatus,
  UserProfile,
} from '../lib/saasTypes';
import { StatusLabel } from '../components/DashboardCharts';
import {
  ConsultationManagementPanel,
  CustomerManagementPanel,
  EmailTrackingCenterPanel,
  FinancialOverviewPanel,
  NotificationsAndAuditPanel,
  ProductManagementPanel,
  TransactionsPanel,
} from '../components/admin/AdminCommercePanels';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import type { AppRoute } from '../App';

type AdminTab =
  | 'overview'
  | 'transactions'
  | 'customers'
  | 'emails'
  | 'products'
  | 'consultations'
  | 'sessions'
  | 'audit';

interface AdminDashboardProps {
  onNavigate: (route: AppRoute) => void;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const {
    firebaseUser,
    profile,
    platformSettings,
    signOut,
    refreshPlatformSettings,
  } = useAuth();
  const { lang, pick } = useLanguage();
  const packLabels = getPackLabels(lang);
  const stageLabels = getStageLabels(lang);
  const bookingTypeLabels = getBookingTypeLabels(lang);
  const bookingStatusLabels = getBookingStatusLabels(lang);
  const sessionStatusLabels = getSessionStatusLabels(lang);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Full commerce + SaaS state
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [paymentEvents, setPaymentEvents] = useState<PaymentEventRecord[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogRecord[]>([]);
  const [emailEvents, setEmailEvents] = useState<EmailEventRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [sessions, setSessions] = useState<CoachingSessionRecord[]>([]);
  const [applications, setApplications] = useState<JobApplicationRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [notifications, setNotifications] = useState<AdminNotificationRecord[]>([]);

  // Coaching dossier modal state
  const [editingClient, setEditingClient] = useState<UserProfile | null>(null);
  const [editPack, setEditPack] = useState<PackTier>('consultation');
  const [editCrs, setEditCrs] = useState(470);
  const [editReadiness, setEditReadiness] = useState(60);
  const [editRole, setEditRole] = useState('');
  const [editSalary, setEditSalary] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const editClientDialogRef = useRef<HTMLDialogElement>(null);
  const editClientHeadingId = useId();

  useEffect(() => {
    const dialog = editClientDialogRef.current;
    if (!dialog) return;
    if (editingClient) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [editingClient]);

  // Legacy booking Meet drafts
  const [bookingMeetDrafts, setBookingMeetDrafts] = useState<Record<string, string>>({});

  // Coaching Session creator
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionClientUid, setSessionClientUid] = useState('');
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionPack, setSessionPack] = useState<PackTier>('pack1');
  const [sessionDate, setSessionDate] = useState('20 décembre 2026 · 14 h 00 (Toronto)');
  const [sessionMeet, setSessionMeet] = useState('https://meet.google.com/');
  const [sessionActions, setSessionActions] = useState('');

  // Quick Masterclass schedule settings
  const [mcDateLabel, setMcDateLabel] = useState(platformSettings.masterclassDateLabel);
  const [mcSeats, setMcSeats] = useState(platformSettings.masterclassSeatsLeft);

  useEffect(() => {
    setMcDateLabel(platformSettings.masterclassDateLabel);
    setMcSeats(platformSettings.masterclassSeatsLeft);
  }, [platformSettings]);

  const flash = (msg: string) => {
    setErrorNotice(null);
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const flashError = useCallback((msg: string) => {
    setNotice(null);
    setErrorNotice(msg);
    window.setTimeout(() => setErrorNotice(null), 5000);
  }, []);

  const syncVerifiedWebhooks = useCallback(async () => {
    if (!firebaseUser) return 0;
    try {
      const pendingEvents = await fetchPendingWebhookSyncEvents();
      if (pendingEvents.length === 0) return 0;
      const { appliedCount, ackIds } = await applyWebhookSyncQueueAdmin(
        pendingEvents,
        firebaseUser.uid,
        firebaseUser.email || 'admin@azizchafi.ca',
      );
      if (ackIds.length > 0) {
        await ackWebhookSyncEvents(ackIds);
      }
      return appliedCount;
    } catch {
      return 0;
    }
  }, [firebaseUser]);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      await syncVerifiedWebhooks();
      const [
        custList,
        userList,
        ordList,
        payList,
        peList,
        emlList,
        eeList,
        prodList,
        consultList,
        bkList,
        sesList,
        appList,
        audList,
        ntfList,
      ] = await Promise.all([
        listAllCustomersAdmin(),
        listAllUsersAdmin(),
        listAllOrdersAdmin(),
        listAllPaymentsAdmin(),
        listAllPaymentEventsAdmin(),
        listAllEmailLogsAdmin(),
        listAllEmailEventsAdmin(),
        listProductsAdmin(),
        listAllConsultationsAdmin(),
        listAllBookings(),
        listAllSessions(),
        listAllApplications(),
        listAuditLogsAdmin(),
        listAdminNotifications(),
      ]);

      setCustomers(custList);
      setUsers(userList);
      setOrders(ordList);
      setPayments(payList);
      setPaymentEvents(peList);
      setEmailLogs(emlList);
      setEmailEvents(eeList);
      setProducts(prodList);
      setConsultations(consultList);
      setBookings(bkList);
      setSessions(sesList);
      setApplications(appList);
      setAuditLogs(audList);
      setNotifications(ntfList);

      if (userList.length > 0) {
        setSessionClientUid((prev) => prev || userList[0].uid);
      }

      const drafts: Record<string, string> = {};
      bkList.forEach((bk) => {
        drafts[bk.id] = bk.meetLink;
      });
      setBookingMeetDrafts(drafts);
    } catch {
      flashError(
        lang === 'en'
          ? 'Unable to sync some records right now. Please try again shortly.'
          : 'Impossible de synchroniser certaines données pour le moment. Réessayez dans un instant.',
      );
    } finally {
      setLoading(false);
    }
  }, [syncVerifiedWebhooks, flashError, lang]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  // Real counts from DB
  const pendingPaymentsCount = payments.filter((p) => p.paymentStatus === 'pending').length;
  const failedEmailsCount = emailLogs.filter(
    (e) => e.deliveryStatus === 'failed' || e.deliveryStatus === 'bounced',
  ).length;
  const pendingConsultsCount = consultations.filter(
    (c) => c.bookingStatus === 'pending',
  ).length;
  const scheduledSessionsCount = sessions.filter((s) => s.status === 'scheduled').length;
  const unreadNotifsCount = notifications.filter((n) => !n.isRead).length;

  const activeInterviewsAndOffers = applications.filter((a) =>
    ['entretien_rh', 'entretien_final', 'offre_recue', 'signe'].includes(a.stage),
  ).length;

  // --- Handlers ---
  const handleManualSyncWebhooks = async () => {
    setBusy(true);
    try {
      const count = await syncVerifiedWebhooks();
      await loadAdminData();
      flash(
        count > 0
          ? pick(
              `${count} événement(s) webhook vérifié(s) synchronisé(s) en base.`,
              `${count} verified webhook event(s) synced to the database.`,
            )
          : pick('File de webhooks synchronisée et à jour.', 'Webhook queue synced and up to date.'),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleChangePaymentStatus = async (
    payment: PaymentRecord,
    nextStatus: PaymentLifecycleStatus,
  ) => {
    if (!firebaseUser) return;
    setBusy(true);
    try {
      if (nextStatus === 'refunded' && payment.stripePaymentId.startsWith('pi_')) {
        await triggerServerRefund({
          paymentId: payment.id,
          stripePaymentId: payment.stripePaymentId,
        });
      }
      await reconcilePaymentStatusAdmin({
        payment,
        nextStatus,
        actorUid: firebaseUser.uid,
        actorEmail: firebaseUser.email || 'admin@azizchafi.ca',
      });
      await loadAdminData();
      flash(
        pick(
          `Transaction ${payment.id} mise à jour (${nextStatus}).`,
          `Transaction ${payment.id} updated (${nextStatus}).`,
        ),
      );
    } catch (err) {
      flashError(
        err instanceof Error
          ? err.message
          : pick(
              'Échec de la mise à jour du statut de paiement.',
              'Failed to update payment status.',
            ),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSimulateStripeWebhook = async (
    payment: PaymentRecord,
    eventType:
      | 'checkout.session.completed'
      | 'payment_intent.payment_failed'
      | 'charge.refunded',
  ) => {
    setBusy(true);
    try {
      await triggerAdminSignedWebhookTest({
        channel: 'stripe',
        eventType,
        payload: {
          paymentId: payment.id,
          orderId: payment.orderId,
          stripePaymentId: payment.stripePaymentId || `pi_${payment.id.slice(0, 12)}`,
          stripeSessionId: payment.stripeSessionId || `cs_${payment.id.slice(0, 12)}`,
          failureReason:
            eventType === 'payment_intent.payment_failed'
              ? pick('Carte refusée par la banque émettrice', 'Card declined by issuing bank')
              : '',
        },
      });
      await loadAdminData();
      flash(
        pick(
          `Webhook Stripe HMAC (${eventType}) vérifié et appliqué.`,
          `Stripe HMAC webhook (${eventType}) verified and applied.`,
        ),
      );
    } catch (err) {
      flashError(
        err instanceof Error
          ? err.message
          : pick('Erreur lors du traitement webhook Stripe.', 'Stripe webhook processing error.'),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = (filteredPayments: PaymentRecord[]) => {
    const csvContent = buildTransactionsCsv(filteredPayments);
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `transactions-aziz-chafi-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    flash(
      pick(
        `${filteredPayments.length} transaction(s) exportée(s) en CSV.`,
        `${filteredPayments.length} transaction(s) exported to CSV.`,
      ),
    );
  };

  const handleToggleCustomerStatus = async (customer: CustomerRecord) => {
    setBusy(true);
    try {
      const next = customer.accountStatus === 'active' ? 'suspended' : 'active';
      await updateCustomerStatusAdmin(customer.uid, next);
      await loadAdminData();
      flash(
        pick(
          `Compte client ${customer.fullName} marqué ${next === 'active' ? 'Actif' : 'Suspendu'}.`,
          `Customer ${customer.fullName} marked ${next === 'active' ? 'Active' : 'Suspended'}.`,
        ),
      );
    } catch {
      flashError(
        pick(
          'Impossible de modifier le statut du compte client.',
          'Unable to update customer account status.',
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  const openClientCoachingEditor = (u: UserProfile) => {
    setEditingClient(u);
    setEditPack(u.packTier);
    setEditCrs(u.crsScore);
    setEditReadiness(u.readinessPercent);
    setEditRole(u.targetRole);
    setEditSalary(u.targetSalary);
    setEditNotes(u.coachNotes);
  };

  const handleSaveClientAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;
    setBusy(true);
    try {
      await updateUserProfileAdmin(editingClient.uid, {
        packTier: editPack,
        crsScore: editCrs,
        readinessPercent: editReadiness,
        targetRole: editRole,
        targetSalary: editSalary,
        coachNotes: editNotes,
      });
      setEditingClient(null);
      await loadAdminData();
      flash(
        pick(
          `Dossier coaching mis à jour pour ${editingClient.displayName}.`,
          `Coaching file updated for ${editingClient.displayName}.`,
        ),
      );
    } catch {
      flashError(
        pick(
          'Échec de la mise à jour du dossier client.',
          'Failed to update customer coaching file.',
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRetryOrResendEmail = async (
    emailLog: EmailLogRecord,
    mode: 'retry' | 'resend',
  ) => {
    if (!firebaseUser) return;
    setBusy(true);
    try {
      const status = await retryOrResendEmailAdmin(
        emailLog,
        mode,
        firebaseUser.uid,
        firebaseUser.email || 'admin@azizchafi.ca',
      );
      await loadAdminData();
      flash(
        pick(
          `Courriel ${mode === 'retry' ? 'relancé' : 'renvoyé'} · statut : ${status}.`,
          `Email ${mode === 'retry' ? 'retried' : 'resent'} · status: ${status}.`,
        ),
      );
    } catch {
      flashError(pick('Échec du renvoi de courriel.', 'Failed to resend email.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSimulateEmailWebhook = async (
    emailLog: EmailLogRecord,
    eventType: 'email.delivered' | 'email.opened' | 'email.bounced',
  ) => {
    setBusy(true);
    try {
      await triggerAdminSignedWebhookTest({
        channel: 'email',
        eventType,
        payload: {
          emailLogId: emailLog.id,
          providerMessageId: emailLog.providerMessageId,
          detail:
            eventType === 'email.bounced'
              ? 'Hard bounce (550 5.1.1 User unknown)'
              : pick(`Événement webhook ${eventType} vérifié`, `Verified ${eventType} webhook event`),
        },
      });
      await loadAdminData();
      flash(
        pick(
          `Webhook email Svix (${eventType}) appliqué.`,
          `Svix email webhook (${eventType}) applied.`,
        ),
      );
    } catch (err) {
      flashError(
        err instanceof Error
          ? err.message
          : pick('Erreur lors du traitement webhook courriel.', 'Email webhook processing error.'),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (product: Omit<ProductRecord, 'updatedAt'>) => {
    setBusy(true);
    try {
      await upsertProductAdmin(product);
      await Promise.all([loadAdminData(), refreshPlatformSettings()]);
      flash(
        pick(
          `Produit "${product.name}" mis à jour en direct.`,
          `Product "${product.name}" updated live.`,
        ),
      );
    } catch {
      flashError(pick('Échec de la sauvegarde du produit.', 'Failed to save product.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMasterclassSchedule = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await savePlatformSettings({
        ...platformSettings,
        masterclassDateLabel: mcDateLabel,
        masterclassSeatsLeft: mcSeats,
      });
      await refreshPlatformSettings();
      flash(
        pick(
          'Calendrier et places Masterclass mis à jour sur le site public.',
          'Masterclass schedule and seats updated on the public site.',
        ),
      );
    } catch {
      flashError(pick('Échec de la publication du calendrier.', 'Failed to publish schedule.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveConsultation = async (
    consultationId: string,
    patch: {
      consultationDate: string;
      bookingStatus: BookingStatus;
      meetingLink: string;
      instructions: string;
    },
  ) => {
    setBusy(true);
    try {
      await updateConsultationAdmin(consultationId, patch);
      await loadAdminData();
      flash(
        pick(
          'Consultation et lien Google Meet synchronisés.',
          'Consultation and Google Meet link synced.',
        ),
      );
    } catch {
      flashError(
        pick('Impossible de mettre à jour la consultation.', 'Failed to update consultation.'),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateBookingStatus = async (
    bk: BookingRecord,
    nextStatus: BookingStatus,
  ) => {
    try {
      await updateBookingAdmin(bk.id, {
        status: nextStatus,
        meetLink: bookingMeetDrafts[bk.id] ?? bk.meetLink,
        scheduledSlot: bk.scheduledSlot,
        packInterest: bk.packInterest,
        amountCad: bk.amountCad,
      });
      await loadAdminData();
      flash(
        pick(
          `Réservation mise à jour : ${bookingStatusLabels[nextStatus]}.`,
          `Booking updated: ${bookingStatusLabels[nextStatus]}.`,
        ),
      );
    } catch {
      flashError(
        pick('Impossible de modifier le statut de la réservation.', 'Failed to update booking status.'),
      );
    }
  };

  const handleCreateSession = async (e: FormEvent) => {
    e.preventDefault();
    const targetUser = users.find((u) => u.uid === sessionClientUid);
    if (!targetUser || !sessionTitle.trim()) return;
    setBusy(true);
    try {
      await createCoachingSessionAdmin({
        clientId: targetUser.uid,
        clientName: targetUser.displayName,
        title: sessionTitle,
        packCode: sessionPack,
        scheduledAt: sessionDate,
        meetLink: sessionMeet,
        actionItems: sessionActions,
      });
      setSessionTitle('');
      setSessionActions('');
      setShowSessionForm(false);
      await loadAdminData();
      flash(
        pick(
          `Séance planifiée pour ${targetUser.displayName}.`,
          `Session scheduled for ${targetUser.displayName}.`,
        ),
      );
    } catch {
      flashError(
        pick('Impossible de créer la séance de coaching.', 'Failed to create coaching session.'),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateSessionStatus = async (
    ses: CoachingSessionRecord,
    nextStatus: SessionStatus,
  ) => {
    try {
      await updateCoachingSessionAdmin(ses.id, {
        title: ses.title,
        packCode: ses.packCode,
        scheduledAt: ses.scheduledAt,
        meetLink: ses.meetLink,
        status: nextStatus,
        actionItems: ses.actionItems,
        clientPrepDone: ses.clientPrepDone,
      });
      await loadAdminData();
      flash(
        pick(
          `Séance marquée : ${sessionStatusLabels[nextStatus]}.`,
          `Session marked: ${sessionStatusLabels[nextStatus]}.`,
        ),
      );
    } catch {
      flashError(pick('Impossible de mettre à jour la séance.', 'Failed to update session.'));
    }
  };

  const handleMarkNotificationRead = async (notifId: string) => {
    await markAdminNotificationRead(notifId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n)),
    );
  };

  const handleSeedCatalog = async () => {
    if (!firebaseUser) return;
    setBusy(true);
    try {
      const { createdCount } = await seedDemoRecordsAdmin(firebaseUser.uid);
      await loadAdminData();
      await refreshPlatformSettings();
      flash(
        createdCount > 0
          ? pick(
              `Catalogue produits et paramètres initialisés (${createdCount} document(s)). Aucune fausse transaction ajoutée.`,
              `Product catalog and settings initialized (${createdCount} record(s)). Zero fake transactions added.`,
            )
          : pick('Le catalogue produits est déjà initialisé.', 'Product catalog is already initialized.'),
      );
    } catch {
      flashError(pick('Impossible d’initialiser le catalogue.', 'Failed to initialize catalog.'));
    } finally {
      setBusy(false);
    }
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    shortLabel: string;
    icon: typeof BarChart3;
    count?: number;
  }> = [
    {
      id: 'overview',
      label: pick('Aperçu Financier', 'Financial Overview'),
      shortLabel: pick('Finances', 'Revenue'),
      icon: BarChart3,
    },
    {
      id: 'transactions',
      label: 'Transactions',
      shortLabel: 'Transactions',
      icon: CreditCard,
      count: pendingPaymentsCount > 0 ? pendingPaymentsCount : payments.length,
    },
    {
      id: 'customers',
      label: pick('Clients & Profils', 'Customers & Profiles'),
      shortLabel: pick('Clients', 'Customers'),
      icon: Users,
      count: customers.length,
    },
    {
      id: 'emails',
      label: 'Email Tracking',
      shortLabel: 'Emails',
      icon: Mail,
      count: failedEmailsCount > 0 ? failedEmailsCount : emailLogs.length,
    },
    {
      id: 'products',
      label: pick('Produits & Tarifs', 'Products & Pricing'),
      shortLabel: pick('Produits', 'Products'),
      icon: Package,
      count: products.length,
    },
    {
      id: 'consultations',
      label: 'Consultations 1:1',
      shortLabel: pick('Consultations', 'Consults'),
      icon: CalendarClock,
      count: pendingConsultsCount > 0 ? pendingConsultsCount : consultations.length,
    },
    {
      id: 'sessions',
      label: pick('Séances Coaching', 'Coaching Sessions'),
      shortLabel: pick('Séances', 'Sessions'),
      icon: Video,
      count: scheduledSessionsCount,
    },
    {
      id: 'audit',
      label: pick('Alertes & Audit', 'Alerts & Audit'),
      shortLabel: pick('Alertes', 'Alerts'),
      icon: ShieldCheck,
      count: unreadNotifsCount,
    },
  ];

  const tabTitles: Record<AdminTab, string> = {
    overview: pick('Vue Financière & Revenus Réels', 'Financial Overview & Real Revenue'),
    transactions: pick('Journal des Transactions, Filtres & CSV', 'Transactions Ledger, Filters & CSV'),
    customers: pick('Gestion des Clients & Historiques', 'Customer Management & Order History'),
    emails: 'Email Tracking Center & Webhooks',
    products: pick('Produits, Tarifs & Accès Privés', 'Products, Pricing & Gated Access'),
    consultations: pick('Consultations Stratégiques & Liens Meet', 'Strategic Consultations & Meet Links'),
    sessions: pick('Séances Coaching 1-on-1', '1-on-1 Coaching Sessions'),
    audit: pick('Notifications Admin & Journal d’Audit', 'Admin Notifications & Audit Log'),
  };

  return (
    <div className="min-h-screen bg-white flex text-[#0D171A]">
      {/* Mercury Light Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-56 bg-[#F2F3F5] border-r border-[#E2E5E9] shrink-0">
        <div className="h-12 px-4 flex items-center justify-between border-b border-[#E2E5E9]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 text-left whitespace-nowrap cursor-pointer group"
          >
            <span
              aria-hidden="true"
              className="w-6 h-6 rounded-md bg-[#0D171A] text-white flex items-center justify-center font-mono text-[10px] font-semibold group-hover:bg-[#1D4ED8] transition-colors"
            >
              AC
            </span>
            <span className="font-display text-sm font-semibold tracking-[-0.02em] text-[#0D171A]">
              Aziz Chafi
            </span>
          </button>
          <span className="text-[10.5px] font-mono font-semibold text-[#1D4ED8]">Admin</span>
        </div>

        <nav
          aria-label={pick('Navigation console administrateur', 'Admin console navigation')}
          className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3 py-1.5 rounded-lg text-[12.5px] font-medium flex items-center justify-between transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-[#0D171A] border border-[#E2E5E9] mercury-subtle-shadow font-semibold'
                    : 'text-[#3F4A50] border border-transparent hover:bg-white/75 hover:text-[#0D171A]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-[#1D4ED8]' : 'text-[#5C676E]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="font-mono text-[10.5px] font-semibold tabular-nums text-[#1D4ED8]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E2E5E9] space-y-1">
          <button
            type="button"
            onClick={() => onNavigate('client-dashboard')}
            className="w-full px-3 py-1.5 rounded-lg text-[11.5px] font-medium text-[#3F4A50] hover:text-[#0D171A] hover:bg-white flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
            <span>{pick('Vue Espace Client', 'Client Portal View')}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full px-3 py-1.5 rounded-lg text-[11.5px] font-medium text-[#3F4A50] hover:text-[#0D171A] hover:bg-white flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{pick('Site public SaaS', 'Public SaaS site')}</span>
          </button>

          <div className="pt-2 mt-1 border-t border-[#E2E5E9] flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-[#0D171A] truncate">
                {profile?.displayName || firebaseUser?.displayName || pick('Administrateur', 'Administrator')}
              </p>
              <p className="text-[10.5px] text-[#5C676E] truncate">{firebaseUser?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                void signOut().then(() => onNavigate('home'));
              }}
              aria-label={pick('Se déconnecter', 'Sign out')}
              className="p-1.5 rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-white shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#0D171A]/65 backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-64 h-full bg-[#F2F3F5] text-[#0D171A] p-4 flex flex-col justify-between border-r border-[#E2E5E9]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E5E9]">
                <div className="inline-flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#0D171A] text-white flex items-center justify-center font-mono text-[10px] font-semibold">
                    AC
                  </span>
                  <span className="font-display text-sm font-semibold text-[#0D171A]">
                    Aziz Chafi · Admin
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label={pick('Fermer', 'Close')}
                  className="p-1.5 text-[#5C676E] hover:text-[#0D171A]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 rounded-lg text-[12.5px] font-medium flex items-center justify-between ${
                        activeTab === item.id
                          ? 'bg-white text-[#1D4ED8] border border-[#E2E5E9] font-semibold'
                          : 'text-[#3F4A50] hover:bg-white/70'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.count === 'number' && item.count > 0 && (
                        <span className="font-mono text-[10.5px] tabular-nums">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5 pt-3 border-t border-[#E2E5E9]">
              <button
                type="button"
                onClick={() => onNavigate('client-dashboard')}
                className="w-full py-1.5 px-2.5 text-left text-[11.5px] text-[#3F4A50]"
              >
                {pick('Vue Espace Client', 'Client Portal View')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="w-full py-1.5 px-2.5 text-left text-[11.5px] text-[#3F4A50]"
              >
                {pick('Site public SaaS', 'Public SaaS site')}
              </button>
              <button
                type="button"
                onClick={() => {
                  void signOut().then(() => onNavigate('home'));
                }}
                className="w-full py-1.5 px-2.5 text-left text-[11.5px] font-medium text-[#BE123C]"
              >
                {pick('Déconnexion', 'Sign out')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col bg-white">
        <header className="h-12 bg-white/95 backdrop-blur-md border-b border-[#E2E5E9] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={pick('Menu console admin', 'Admin menu')}
              className="lg:hidden p-1.5 -ml-1.5 text-[#3F4A50] hover:text-[#0D171A]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-[11.5px] sm:text-[12.5px] text-[#5C676E] truncate">
              <span>{pick('Console Admin', 'Admin Console')}</span>
              <span className="mx-1.5 text-[#CBD5E1]">/</span>
              <span className="font-semibold text-[#0D171A]">{tabTitles[activeTab]}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <LanguageToggle compact layoutId="admin-dash-lang" />

            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              aria-label={pick('Voir les notifications admin', 'View admin notifications')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] whitespace-nowrap cursor-pointer"
            >
              <Bell className="w-3 h-3 text-[#1D4ED8]" />
              <span className="font-mono tabular-nums">{unreadNotifsCount}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleManualSyncWebhooks()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-semibold text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Sync Webhooks</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSeedCatalog()}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-semibold text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#0D171A] disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <Database className="w-3 h-3" />
              <span>{pick('Initialiser catalogue', 'Initialize catalog')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('sessions');
                setShowSessionForm(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span className="hidden sm:inline">
                {pick('Planifier séance', 'Schedule session')}
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Quick Tab Navigation Bar */}
        <div className="lg:hidden border-b border-[#E2E5E9] bg-[#F2F3F5] px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0D171A] text-white'
                    : 'bg-white text-[#3F4A50] border border-[#E2E5E9]'
                }`}
              >
                {item.shortLabel}
                {typeof item.count === 'number' && item.count > 0 ? ` (${item.count})` : ''}
              </button>
            );
          })}
        </div>

        <main id="main-content" tabIndex={-1} className="p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-4">
          <div className="border-b border-[#E2E5E9] pb-3">
            <h1 className="font-display text-lg sm:text-xl font-semibold text-[#0D171A] tracking-[-0.02em]">
              {tabTitles[activeTab]}
            </h1>
          </div>

          {notice && (
            <div
              role="status"
              className="px-3.5 py-2 rounded-lg bg-[#0D171A] text-white text-[12px] font-medium flex items-center gap-2 mercury-subtle-shadow"
            >
              <Check className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}

          {errorNotice && (
            <div
              role="alert"
              className="px-3.5 py-2 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] text-[12px] font-medium flex items-center gap-2"
            >
              <span>{errorNotice}</span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-24 rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              >
                {/* TAB 1: FINANCIAL OVERVIEW + COACHING SNAPSHOT */}
                {activeTab === 'overview' && (
                  <div className="space-y-4">
                    <FinancialOverviewPanel payments={payments} />

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab('customers')}
                        className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] p-4 text-left space-y-0.5 transition-colors cursor-pointer"
                      >
                        <p className="text-[11px] text-[#5C676E]">
                          {pick('Clients enregistrés', 'Registered customers')}
                        </p>
                        <p className="font-mono text-lg sm:text-xl font-bold text-[#0D171A] tabular-nums">
                          {customers.length}
                        </p>
                        <p className="text-[10.5px] font-semibold text-[#1D4ED8]">
                          {pick('Voir les profils ›', 'View profiles ›')}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('emails')}
                        className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] p-4 text-left space-y-0.5 transition-colors cursor-pointer"
                      >
                        <p className="text-[11px] text-[#5C676E]">
                          {pick('Emails envoyés / échoués', 'Emails sent / failed')}
                        </p>
                        <p className="font-mono text-lg sm:text-xl font-bold text-[#0D171A] tabular-nums">
                          {emailLogs.length} /{' '}
                          <span className="text-[#BE123C]">{failedEmailsCount}</span>
                        </p>
                        <p className="text-[10.5px] font-semibold text-[#1D4ED8]">
                          Email Tracking Center ›
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('consultations')}
                        className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] p-4 text-left space-y-0.5 transition-colors cursor-pointer"
                      >
                        <p className="text-[11px] text-[#5C676E]">
                          {pick('Consultations en attente', 'Pending consultations')}
                        </p>
                        <p className="font-mono text-lg sm:text-xl font-bold text-[#0D171A] tabular-nums">
                          {pendingConsultsCount}
                        </p>
                        <p className="text-[10.5px] font-semibold text-[#1D4ED8]">
                          {pick('Assigner Google Meet ›', 'Assign Google Meet ›')}
                        </p>
                      </button>

                      <div className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] p-4 space-y-0.5">
                        <p className="text-[11px] text-[#5C676E]">
                          {pick('Entretiens & Offres clients', 'Client interviews & offers')}
                        </p>
                        <p className="font-mono text-lg sm:text-xl font-bold text-[#0D171A] tabular-nums">
                          {activeInterviewsAndOffers}
                        </p>
                        <p className="text-[10.5px] text-[#3F4A50]">
                          {pick(
                            `Sur ${applications.length} candidatures suivies`,
                            `Across ${applications.length} tracked applications`,
                          )}
                        </p>
                      </div>
                    </div>

                    {applications.length > 0 && (
                      <div className="rounded-xl bg-white border border-[#E2E5E9] overflow-hidden mercury-subtle-shadow">
                        <div className="px-4 py-3 border-b border-[#E2E5E9] flex items-center justify-between">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-[#0D171A]">
                              {pick(
                                'Pipeline candidatures clients en direct',
                                'Live client job pipeline',
                              )}
                            </h2>
                            <p className="text-[11px] text-[#5C676E]">
                              {pick(
                                'Suivi centralisé des entretiens et offres canadiennes',
                                'Centralized tracking of Canadian interviews and offers',
                              )}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('customers')}
                            className="text-[11.5px] font-semibold text-[#1D4ED8] hover:text-[#0D171A] cursor-pointer"
                          >
                            {pick('Tous les clients ›', 'All customers ›')}
                          </button>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <caption className="sr-only">
                              {pick('Pipeline candidatures clients en direct', 'Live client job pipeline')}
                            </caption>
                            <thead>
                              <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[11.5px] text-[#5C676E]">
                                <th scope="col" className="py-2 px-3.5 font-semibold">
                                  {pick('Entreprise & Poste', 'Company & Role')}
                                </th>
                                <th scope="col" className="py-2 px-3.5 font-semibold">Province</th>
                                <th scope="col" className="py-2 px-3.5 font-semibold">
                                  {pick('Fourchette', 'Range')}
                                </th>
                                <th scope="col" className="py-2 px-3.5 font-semibold text-right">ATS</th>
                                <th scope="col" className="py-2 px-3.5 font-semibold text-right">
                                  {pick('Étape', 'Stage')}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E5E9] text-[12px]">
                              {applications.slice(0, 6).map((app) => (
                                <tr key={app.id} className="hover:bg-[#F2F3F5]/70">
                                  <td className="py-2.5 px-3.5 font-semibold text-[#0D171A]">
                                    {app.company} — {app.roleTitle}
                                  </td>
                                  <td className="py-2.5 px-3.5 text-[#3F4A50]">{app.province}</td>
                                  <td className="py-2.5 px-3.5 font-mono text-[#0D171A] font-semibold tabular-nums">
                                    {app.salaryRange}
                                  </td>
                                  <td className="py-2.5 px-3.5 text-right font-mono font-semibold text-[#1D4ED8] tabular-nums">
                                    {app.atsScore}%
                                  </td>
                                  <td className="py-2.5 px-3.5 text-right">
                                    <StatusLabel
                                      tone={
                                        app.stage === 'signe' || app.stage === 'offre_recue'
                                          ? 'success'
                                          : app.stage === 'cloture'
                                            ? 'neutral'
                                            : 'info'
                                      }
                                      label={stageLabels[app.stage]}
                                    />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: ALL TRANSACTIONS */}
                {activeTab === 'transactions' && (
                  <TransactionsPanel
                    payments={payments}
                    paymentEvents={paymentEvents}
                    busy={busy}
                    onChangeStatus={handleChangePaymentStatus}
                    onSimulateWebhook={handleSimulateStripeWebhook}
                    onExportCsv={handleExportCsv}
                  />
                )}

                {/* TAB 3: CUSTOMERS & FULL PROFILES + COACHING MODAL */}
                {activeTab === 'customers' && (
                  <div className="space-y-4">
                    <CustomerManagementPanel
                      customers={customers}
                      users={users}
                      orders={orders}
                      payments={payments}
                      consultations={consultations}
                      emailLogs={emailLogs}
                      busy={busy}
                      onToggleStatus={handleToggleCustomerStatus}
                      onOpenCoachingModal={openClientCoachingEditor}
                    />
                  </div>
                )}

                {/* TAB 4: EMAIL TRACKING CENTER */}
                {activeTab === 'emails' && (
                  <EmailTrackingCenterPanel
                    emailLogs={emailLogs}
                    emailEvents={emailEvents}
                    busy={busy}
                    onRetryOrResend={handleRetryOrResendEmail}
                    onSimulateEmailWebhook={handleSimulateEmailWebhook}
                  />
                )}

                {/* TAB 5: PRODUCTS & LIVE SCHEDULE */}
                {activeTab === 'products' && (
                  <div className="space-y-4">
                    <ProductManagementPanel
                      products={products}
                      busy={busy}
                      onSaveProduct={handleSaveProduct}
                    />

                    <form
                      onSubmit={(e) => void handleSaveMasterclassSchedule(e)}
                      className="rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-3 max-w-2xl"
                    >
                      <div>
                        <h3 className="font-display text-sm sm:text-base font-semibold text-[#0D171A]">
                          {pick(
                            'Paramètres d’affichage live · Masterclass',
                            'Live Display Settings · Masterclass',
                          )}
                        </h3>
                        <p className="text-[11px] text-[#5C676E]">
                          {pick(
                            'Mettez à jour la date et le nombre de places affichés sur les pages publiques.',
                            'Update the date and remaining seat count displayed on public pages.',
                          )}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2 space-y-1">
                          <label htmlFor="mc-date-label" className="text-[12px] font-semibold text-[#0D171A]">
                            {pick('Date affichée Masterclass', 'Displayed Masterclass date')}
                          </label>
                          <input
                            id="mc-date-label"
                            required
                            value={mcDateLabel}
                            onChange={(e) => setMcDateLabel(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="mc-seats-left" className="text-[12px] font-semibold text-[#0D171A]">
                            {pick('Places restantes', 'Remaining spots')}
                          </label>
                          <input
                            id="mc-seats-left"
                            type="number"
                            min={0}
                            max={500}
                            value={mcSeats}
                            onChange={(e) => setMcSeats(Number(e.target.value))}
                            className="w-full px-3 py-1.5 rounded-lg text-[12px] font-mono bg-[#F2F3F5] border border-[#E2E5E9]"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-1.5 rounded-full text-[12px] font-semibold bg-[#0D171A] text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                        >
                          {pick(
                            'Publier le calendrier Masterclass',
                            'Publish Masterclass schedule',
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* TAB 6: CONSULTATION MANAGEMENT + LEGACY BOOKINGS */}
                {activeTab === 'consultations' && (
                  <div className="space-y-4">
                    <ConsultationManagementPanel
                      consultations={consultations}
                      busy={busy}
                      onSaveConsultation={handleSaveConsultation}
                    />

                    {bookings.length > 0 && (
                      <div className="bg-white border border-[#E2E5E9] rounded-xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-[#E2E5E9] bg-[#F2F3F5]">
                          <h3 className="font-display text-sm font-semibold text-[#0D171A]">
                            {pick(
                              `Historique des réservations héritées (${bookings.length})`,
                              `Legacy bookings history (${bookings.length})`,
                            )}
                          </h3>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-[12px]">
                            <caption className="sr-only">
                              {pick('Historique des réservations héritées', 'Legacy bookings history')}
                            </caption>
                            <thead>
                              <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[11.5px] text-[#5C676E] font-semibold">
                                <th scope="col" className="py-2 px-3">{pick('Client', 'Customer')}</th>
                                <th scope="col" className="py-2 px-3">
                                  {pick('Programme & Créneau', 'Program & Slot')}
                                </th>
                                <th scope="col" className="py-2 px-3 text-right">
                                  {pick('Montant', 'Amount')}
                                </th>
                                <th scope="col" className="py-2 px-3">{pick('Statut', 'Status')}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E5E9]">
                              {bookings.map((bk) => (
                                <tr key={bk.id}>
                                  <td className="py-2.5 px-3">
                                    <p className="font-semibold text-[#0D171A]">
                                      {bk.clientName}
                                    </p>
                                    <p className="text-[11px] text-[#5C676E]">{bk.clientEmail}</p>
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <p className="font-medium text-[#0D171A]">
                                      {bookingTypeLabels[bk.type]}
                                    </p>
                                    <p className="text-[11px] text-[#5C676E]">{bk.scheduledSlot}</p>
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                                    {bk.amountCad} CAD
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <select
                                      aria-label={pick(`Statut réservation pour ${bk.clientName}`, `Booking status for ${bk.clientName}`)}
                                      value={bk.status}
                                      onChange={(e) =>
                                        void handleUpdateBookingStatus(
                                          bk,
                                          e.target.value as BookingStatus,
                                        )
                                      }
                                      className="px-2 py-1 rounded-lg text-[12px] border border-[#E2E5E9] bg-white text-[#0D171A]"
                                    >
                                      {Object.entries(bookingStatusLabels).map(([k, v]) => (
                                        <option key={k} value={k}>
                                          {v}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 7: COACHING SESSIONS */}
                {activeTab === 'sessions' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[11px] text-[#5C676E]">
                        {pick(
                          `${sessions.length} séances enregistrées`,
                          `${sessions.length} sessions recorded`,
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowSessionForm((v) => !v)}
                        className="px-3.5 py-1.5 rounded-full text-[11.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                      >
                        {showSessionForm
                          ? pick('Fermer', 'Close')
                          : pick('+ Nouvelle séance Google Meet', '+ New Google Meet session')}
                      </button>
                    </div>

                    {showSessionForm && (
                      <form
                        onSubmit={(e) => void handleCreateSession(e)}
                        className="rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-3 mercury-subtle-shadow"
                      >
                        <h2 className="text-xs sm:text-sm font-semibold text-[#0D171A]">
                          {pick(
                            'Planifier une séance 1-on-1 pour un client',
                            'Schedule a 1-on-1 coaching session for a customer',
                          )}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="session-client-uid" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Client', 'Client')}
                            </label>
                            <select
                              id="session-client-uid"
                              required
                              value={sessionClientUid}
                              onChange={(e) => setSessionClientUid(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                            >
                              {users.map((u) => (
                                <option key={u.uid} value={u.uid}>
                                  {u.displayName} ({u.email})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="session-pack" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Programme / Pack', 'Program / Package')}
                            </label>
                            <select
                              id="session-pack"
                              value={sessionPack}
                              onChange={(e) => setSessionPack(e.target.value as PackTier)}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                            >
                              {Object.entries(packLabels).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="session-date" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Date & heure (Toronto)', 'Date & time (Toronto)')}
                            </label>
                            <input
                              id="session-date"
                              required
                              value={sessionDate}
                              onChange={(e) => setSessionDate(e.target.value)}
                              placeholder={pick('Date & heure (Toronto)', 'Date & time (Toronto)')}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                            />
                          </div>
                          <div className="sm:col-span-2 space-y-1">
                            <label htmlFor="session-title" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Titre de la séance', 'Session title')}
                            </label>
                            <input
                              id="session-title"
                              required
                              value={sessionTitle}
                              onChange={(e) => setSessionTitle(e.target.value)}
                              placeholder={pick(
                                'Titre (ex. Séance 2 · Marché caché & LinkedIn)',
                                'Title (e.g. Session 2 · Hidden Market & LinkedIn)',
                              )}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="session-meet" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Lien Google Meet', 'Google Meet link')}
                            </label>
                            <input
                              id="session-meet"
                              value={sessionMeet}
                              onChange={(e) => setSessionMeet(e.target.value)}
                              placeholder={pick('Lien Google Meet', 'Google Meet link')}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="session-actions" className="text-[11px] font-semibold text-[#3F4A50]">
                            {pick('Plan d’action / exercices', 'Action plan / prep exercises')}
                          </label>
                          <textarea
                            id="session-actions"
                            rows={2}
                            value={sessionActions}
                            onChange={(e) => setSessionActions(e.target.value)}
                            placeholder={pick(
                              'Plan d’action / exercices à préparer par le client...',
                              'Action plan / prep exercises for the client...',
                            )}
                            className="w-full p-2.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowSessionForm(false)}
                            className="px-3.5 py-1.5 text-[12px] text-[#3F4A50] hover:text-[#0D171A] cursor-pointer"
                          >
                            {pick('Annuler', 'Cancel')}
                          </button>
                          <button
                            type="submit"
                            disabled={busy}
                            className="px-4 py-1.5 rounded-full text-[12px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
                          >
                            {busy
                              ? pick('Création...', 'Creating...')
                              : pick('Créer la séance', 'Create session')}
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="rounded-xl bg-white border border-[#E2E5E9] overflow-hidden mercury-subtle-shadow">
                      {sessions.length === 0 ? (
                        <p className="p-6 text-center text-[12px] text-[#5C676E]">
                          {pick('Aucune séance planifiée.', 'No sessions scheduled.')}
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <caption className="sr-only">
                              {pick('Séances de coaching 1-on-1', '1-on-1 coaching sessions')}
                            </caption>
                            <thead>
                              <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[11.5px] text-[#5C676E]">
                                <th scope="col" className="py-2 px-3.5 font-semibold">
                                  {pick('Client & Séance', 'Client & Session')}
                                </th>
                                <th scope="col" className="py-2 px-3.5 font-semibold">
                                  {pick('Pack', 'Package')}
                                </th>
                                <th scope="col" className="py-2 px-3.5 font-semibold">{pick('Date', 'Date')}</th>
                                <th scope="col" className="py-2 px-3.5 font-semibold">
                                  {pick('Préparation', 'Prep')}
                                </th>
                                <th scope="col" className="py-2 px-3.5 font-semibold">{pick('Lien', 'Link')}</th>
                                <th scope="col" className="py-2 px-3.5 font-semibold">
                                  {pick('Statut', 'Status')}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E5E9] text-[12px]">
                              {sessions.map((ses) => (
                                <tr key={ses.id} className="hover:bg-[#F2F3F5]/70">
                                  <td className="py-2.5 px-3.5">
                                    <p className="font-semibold text-[#0D171A]">{ses.title}</p>
                                    <p className="text-[11px] text-[#5C676E]">{ses.clientName}</p>
                                  </td>
                                  <td className="py-2.5 px-3.5 text-[#3F4A50] whitespace-nowrap">
                                    {packLabels[ses.packCode]}
                                  </td>
                                  <td className="py-2.5 px-3.5 text-[#3F4A50] whitespace-nowrap">
                                    {ses.scheduledAt}
                                  </td>
                                  <td className="py-2.5 px-3.5">
                                    <StatusLabel
                                      tone={ses.clientPrepDone ? 'success' : 'warning'}
                                      label={
                                        ses.clientPrepDone
                                          ? pick('Prêt', 'Ready')
                                          : pick('En attente', 'Pending')
                                      }
                                    />
                                  </td>
                                  <td className="py-2.5 px-3.5">
                                    {ses.meetLink ? (
                                      <a
                                        href={ses.meetLink}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-[#1D4ED8] font-semibold hover:text-[#0D171A]"
                                      >
                                        <span>Meet</span>
                                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                      </a>
                                    ) : (
                                      <span className="text-[#5C676E]">—</span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3.5">
                                    <select
                                      aria-label={pick(`Statut séance ${ses.title}`, `Session status for ${ses.title}`)}
                                      value={ses.status}
                                      onChange={(e) =>
                                        void handleUpdateSessionStatus(
                                          ses,
                                          e.target.value as SessionStatus,
                                        )
                                      }
                                      className="px-2 py-1 rounded-lg text-[12px] border border-[#E2E5E9] bg-white text-[#0D171A]"
                                    >
                                      {Object.entries(sessionStatusLabels).map(([k, v]) => (
                                        <option key={k} value={k}>
                                          {v}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 8: NOTIFICATIONS & AUDIT */}
                {activeTab === 'audit' && (
                  <NotificationsAndAuditPanel
                    notifications={notifications}
                    auditLogs={auditLogs}
                    onMarkRead={handleMarkNotificationRead}
                    onSyncWebhooks={handleManualSyncWebhooks}
                    busy={busy}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Native Dialog Coaching Profile Editor */}
      <dialog
        ref={editClientDialogRef}
        aria-labelledby={editClientHeadingId}
        onCancel={(e) => {
          e.preventDefault();
          setEditingClient(null);
        }}
        onClick={(e) => {
          if (e.target === editClientDialogRef.current) setEditingClient(null);
        }}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-white border border-[#E2E5E9] p-0 mercury-shadow"
      >
        {editingClient && (
          <form
            onSubmit={(e) => void handleSaveClientAdmin(e)}
            className="p-4 sm:p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#E2E5E9]">
              <div>
                <h2
                  id={editClientHeadingId}
                  className="font-display text-base sm:text-lg font-semibold text-[#0D171A]"
                >
                  {editingClient.displayName}
                </h2>
                <p className="text-[12px] font-medium text-[#1D4ED8] mt-0.5">
                  {pick('Fiche coaching client', 'Client coaching file')}
                </p>
                <p className="text-[11.5px] text-[#5C676E]">{editingClient.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingClient(null)}
                aria-label={pick('Fermer la fiche client', 'Close client file')}
                className="p-1.5 rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-[#F2F3F5] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <label htmlFor="admin-edit-pack" className="text-[12px] font-semibold text-[#0D171A]">
                  {pick('Pack attribué', 'Assigned package')}
                </label>
                <select
                  id="admin-edit-pack"
                  value={editPack}
                  onChange={(e) => setEditPack(e.target.value as PackTier)}
                  className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                >
                  {Object.entries(packLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label htmlFor="admin-edit-crs" className="text-[12px] font-semibold text-[#0D171A]">
                    {pick('Score CRS', 'CRS Score')}
                  </label>
                  <input
                    id="admin-edit-crs"
                    type="number"
                    min={0}
                    max={1200}
                    value={editCrs}
                    onChange={(e) => setEditCrs(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg text-[12px] font-mono bg-[#F2F3F5] border border-[#E2E5E9]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="admin-edit-readiness" className="text-[12px] font-semibold text-[#0D171A]">
                    Market-Ready (%)
                  </label>
                  <input
                    id="admin-edit-readiness"
                    type="number"
                    min={0}
                    max={100}
                    value={editReadiness}
                    onChange={(e) => setEditReadiness(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg text-[12px] font-mono bg-[#F2F3F5] border border-[#E2E5E9]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="admin-edit-role" className="text-[12px] font-semibold text-[#0D171A]">
                  {pick('Poste cible', 'Target role')}
                </label>
                <input
                  id="admin-edit-role"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="admin-edit-salary" className="text-[12px] font-semibold text-[#0D171A]">
                  {pick('Cible salariale', 'Target salary')}
                </label>
                <input
                  id="admin-edit-salary"
                  value={editSalary}
                  onChange={(e) => setEditSalary(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="admin-edit-notes" className="text-[12px] font-semibold text-[#0D171A]">
                  {pick(
                    'Notes de coaching (visibles dans l’Espace Client)',
                    'Coaching notes (visible inside Client Portal)',
                  )}
                </label>
                <textarea
                  id="admin-edit-notes"
                  rows={3}
                  maxLength={2000}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full p-2.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2 rounded-full text-[12px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {busy
                ? pick('Sauvegarde...', 'Saving...')
                : pick('Enregistrer le dossier client', 'Save client file')}
            </button>
          </form>
        )}
      </dialog>
    </div>
  );
}
