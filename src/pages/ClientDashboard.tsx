import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  CalendarClock,
  Check,
  Compass,
  CreditCard,
  ExternalLink,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Target,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getBookingStatusLabels,
  getBookingTypeLabels,
  getChannelLabels,
  getPackLabels,
  getSessionStatusLabels,
  getStageLabels,
  getTrackLabels,
  LanguageToggle,
  useLanguage,
} from '../context/LanguageContext';
import { verifyServerStripeSession } from '../lib/automationApi';
import {
  cancelClientBooking,
  createJobApplication,
  deleteJobApplication,
  fetchFrameworkWorkbook,
  listClientApplications,
  listClientBookings,
  listClientConsultations,
  listClientEmailLogs,
  listClientEntitlements,
  listClientOrders,
  listClientPayments,
  listClientSessions,
  saveFrameworkWorkbook,
  toggleSessionPrepClient,
  updateJobApplication,
  updateUserProfileClient,
} from '../lib/saasService';
import type {
  ApplicationChannel,
  ApplicationStage,
  BookingRecord,
  CoachingSessionRecord,
  ConsultationRecord,
  EmailLogRecord,
  EntitlementRecord,
  ImmigrationTrack,
  JobApplicationRecord,
  OrderRecord,
  PaymentRecord,
} from '../lib/saasTypes';
import {
  AreaTrendChart,
  BreakdownBars,
  ReadinessRing,
  StatusLabel,
} from '../components/DashboardCharts';
import {
  MyConsultationsPanel,
  MyContentPanel,
  MyEmailsPanel,
  MyPaymentsPanel,
  MyPurchasesPanel,
} from '../components/client/ClientPortalPanels';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import type { AppRoute } from '../App';

type ClientTab =
  | 'overview'
  | 'purchases'
  | 'content'
  | 'consultations'
  | 'payments'
  | 'emails'
  | 'pipeline'
  | 'frameworks'
  | 'sessions'
  | 'bookings';

interface ClientDashboardProps {
  onNavigate: (route: AppRoute) => void;
  onOpenConsultation: (options?: { note?: string }) => void;
  onOpenMasterclass: () => void;
}

const DEFAULT_WORKBOOK = {
  targetRoleProfile: '',
  transferableSkills: '',
  skillsGapAssessment: '',
  careerRoadmap: '',
  positioningStatement: '',
  existingScore: 60,
  gapClosedScore: 35,
};

export function ClientDashboard({
  onNavigate,
  onOpenConsultation,
  onOpenMasterclass,
}: ClientDashboardProps) {
  const { firebaseUser, profile, isAdmin, signOut, refreshProfile } = useAuth();
  const { lang, pick } = useLanguage();
  const packLabels = getPackLabels(lang);
  const trackLabels = getTrackLabels(lang);
  const channelLabels = getChannelLabels(lang);
  const stageLabels = getStageLabels(lang);
  const bookingTypeLabels = getBookingTypeLabels(lang);
  const bookingStatusLabels = getBookingStatusLabels(lang);
  const sessionStatusLabels = getSessionStatusLabels(lang);

  const uid = firebaseUser?.uid;

  const [activeTab, setActiveTab] = useState<ClientTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Customer Portal data (strictly isolated by clientId === uid)
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [entitlements, setEntitlements] = useState<EntitlementRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogRecord[]>([]);

  // Career & Coaching workspace data
  const [applications, setApplications] = useState<JobApplicationRecord[]>([]);
  const [sessions, setSessions] = useState<CoachingSessionRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [workbook, setWorkbook] = useState(DEFAULT_WORKBOOK);

  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | ApplicationStage>('all');
  const [showAppForm, setShowAppForm] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newProvince, setNewProvince] = useState('Ontario (Toronto)');
  const [newChannel, setNewChannel] = useState<ApplicationChannel>('marche_cache');
  const [newSalary, setNewSalary] = useState('120K – 145K CAD');
  const [newStage, setNewStage] = useState<ApplicationStage>('cible');
  const [newAtsScore, setNewAtsScore] = useState(82);
  const [newNotes, setNewNotes] = useState('');

  const [profileName, setProfileName] = useState(profile?.displayName ?? '');
  const [profileCountry, setProfileCountry] = useState(profile?.country ?? 'Canada');
  const [profileRole, setProfileRole] = useState(profile?.targetRole ?? '');
  const [profileSalary, setProfileSalary] = useState(profile?.targetSalary ?? '');
  const [profileTrack, setProfileTrack] = useState<ImmigrationTrack>(
    profile?.immigrationTrack ?? 'entree_express',
  );
  const [profileCrs, setProfileCrs] = useState(profile?.crsScore ?? 470);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setProfileName(profile.displayName);
      setProfileCountry(profile.country);
      setProfileRole(profile.targetRole);
      setProfileSalary(profile.targetSalary);
      setProfileTrack(profile.immigrationTrack);
      setProfileCrs(profile.crsScore);
    }
  }, [profile]);

  const flash = useCallback((msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 4500);
  }, []);

  const loadClientWorkspace = useCallback(async () => {
    if (!uid) return;
    setLoading(true);
    try {
      const [ord, pay, ent, con, eml, apps, ses, bks, fw] = await Promise.all([
        listClientOrders(uid),
        listClientPayments(uid),
        listClientEntitlements(uid),
        listClientConsultations(uid),
        listClientEmailLogs(uid),
        listClientApplications(uid),
        listClientSessions(uid),
        listClientBookings(uid),
        fetchFrameworkWorkbook(uid),
      ]);
      setOrders(ord);
      setPayments(pay);
      setEntitlements(ent);
      setConsultations(con);
      setEmailLogs(eml);
      setApplications(apps);
      setSessions(ses);
      setBookings(bks);
      if (fw) {
        setWorkbook({
          targetRoleProfile: fw.targetRoleProfile,
          transferableSkills: fw.transferableSkills,
          skillsGapAssessment: fw.skillsGapAssessment,
          careerRoadmap: fw.careerRoadmap,
          positioningStatement: fw.positioningStatement,
          existingScore: fw.existingScore,
          gapClosedScore: fw.gapClosedScore,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [uid]);

  useEffect(() => {
    void loadClientWorkspace();
  }, [loadClientWorkspace]);

  // Verify Stripe return session cleanly if present
  useEffect(() => {
    if (!uid) return;
    let sessionId: string | null = null;
    try {
      sessionId = window.sessionStorage.getItem('aziz_checkout_session_id');
      if (sessionId) {
        window.sessionStorage.removeItem('aziz_checkout_session_id');
      }
    } catch {
      sessionId = null;
    }
    if (!sessionId) return;

    void verifyServerStripeSession(sessionId)
      .then((res) => {
        if (res.verified && res.paymentStatus === 'succeeded') {
          setActiveTab('purchases');
          flash(
            lang === 'en'
              ? `Stripe payment verified ($${res.amountCad} CAD). Your order is unlocked under My Purchases & My Content.`
              : `Paiement Stripe vérifié (${res.amountCad} $ CAD). Votre commande est en cours d’activation dans Mes achats & Contenus.`,
          );
        } else {
          setActiveTab('purchases');
          flash(
            lang === 'en'
              ? 'Your order has been recorded and is awaiting confirmation.'
              : 'Votre commande a bien été enregistrée et est en attente de confirmation.',
          );
        }
      })
      .catch(() => {
        setActiveTab('purchases');
      });
  }, [uid, flash, lang]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((a) => {
      const matchesStage = stageFilter === 'all' || a.stage === stageFilter;
      const matchesQuery =
        !q ||
        a.company.toLowerCase().includes(q) ||
        a.roleTitle.toLowerCase().includes(q) ||
        a.province.toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  }, [applications, searchQuery, stageFilter]);

  const interviewCount = applications.filter((a) =>
    ['entretien_rh', 'entretien_final', 'offre_recue', 'signe'].includes(a.stage),
  ).length;

  const avgAts =
    applications.length > 0
      ? Math.round(
          applications.reduce((sum, a) => sum + a.atsScore, 0) / applications.length,
        )
      : 0;

  const completedFrameworksCount = [
    workbook.targetRoleProfile,
    workbook.transferableSkills,
    workbook.skillsGapAssessment,
    workbook.careerRoadmap,
    workbook.positioningStatement,
  ].filter((text) => text.trim().length > 0).length;

  const upcomingSessions = sessions.filter((s) => s.status === 'scheduled');
  const activeEntitlementsCount = entitlements.filter((e) => e.active).length;

  const funnelChartData = [
    {
      label: pick('Ciblés', 'Targeted'),
      value: applications.length,
      sublabel: pick('Total pipeline', 'Total pipeline'),
    },
    {
      label: pick('CV ATS', 'ATS Sent'),
      value: applications.filter((a) => a.stage !== 'cible').length,
      sublabel: pick('Candidatures envoyées', 'Applications sent'),
    },
    {
      label: pick('Entretiens', 'Interviews'),
      value: interviewCount,
      sublabel: pick('RH + Finaux', 'HR + Finals'),
    },
    {
      label: pick('Offres', 'Offers'),
      value: applications.filter((a) => ['offre_recue', 'signe'].includes(a.stage))
        .length,
      sublabel: pick('Négociation / Signé', 'Negotiating / Signed'),
    },
  ];

  const channelBreakdown = [
    {
      label: channelLabels.marche_cache,
      count: applications.filter((a) => a.channel === 'marche_cache').length,
      colorClass: 'bg-[#1D4ED8]',
    },
    {
      label: channelLabels.linkedin_decideur,
      count: applications.filter((a) => a.channel === 'linkedin_decideur').length,
      colorClass: 'bg-[#0D171A]',
    },
    {
      label: channelLabels.reference,
      count: applications.filter((a) => a.channel === 'reference').length,
      colorClass: 'bg-[#93C5FD]',
    },
    {
      label: channelLabels.ats_direct,
      count: applications.filter((a) => a.channel === 'ats_direct').length,
      colorClass: 'bg-[#5C676E]',
    },
  ];

  const handleAddApplication = async (e: FormEvent) => {
    e.preventDefault();
    if (!uid || !newCompany.trim() || !newRole.trim()) return;
    setSaving(true);
    try {
      await createJobApplication({
        clientId: uid,
        company: newCompany,
        roleTitle: newRole,
        province: newProvince,
        channel: newChannel,
        salaryRange: newSalary,
        stage: newStage,
        atsScore: newAtsScore,
        notes: newNotes,
      });
      setNewCompany('');
      setNewRole('');
      setNewNotes('');
      setShowAppForm(false);
      await loadClientWorkspace();
      flash(pick('Candidature ajoutée au pipeline.', 'Application added to pipeline.'));
    } finally {
      setSaving(false);
    }
  };

  const handleStageChange = async (
    app: JobApplicationRecord,
    nextStage: ApplicationStage,
  ) => {
    if (['signe', 'cloture'].includes(app.stage) && !isAdmin) return;
    await updateJobApplication(app.id, {
      company: app.company,
      roleTitle: app.roleTitle,
      province: app.province,
      channel: app.channel,
      salaryRange: app.salaryRange,
      stage: nextStage,
      atsScore: app.atsScore,
      notes: app.notes,
    });
    await loadClientWorkspace();
    flash(
      pick(
        `Étape mise à jour : ${stageLabels[nextStage]}`,
        `Stage updated: ${stageLabels[nextStage]}`,
      ),
    );
  };

  const handleDeleteApp = async (id: string) => {
    await deleteJobApplication(id);
    await loadClientWorkspace();
    flash(pick('Candidature supprimée.', 'Application removed.'));
  };

  const handleSaveWorkbook = async (e: FormEvent) => {
    e.preventDefault();
    if (!uid) return;
    setSaving(true);
    try {
      await saveFrameworkWorkbook(uid, workbook);
      flash(
        pick(
          'Frameworks 60 % to Market-Ready sauvegardés.',
          '60% to Market-Ready frameworks saved.',
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePrep = async (session: CoachingSessionRecord) => {
    if (session.status !== 'scheduled') return;
    await toggleSessionPrepClient(session.id, !session.clientPrepDone);
    await loadClientWorkspace();
    flash(
      !session.clientPrepDone
        ? pick('Préparation marquée comme prête.', 'Preparation marked ready.')
        : pick('Statut de préparation réinitialisé.', 'Preparation status reset.'),
    );
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!uid) return;
    setSaving(true);
    try {
      await updateUserProfileClient(uid, {
        displayName: profileName,
        country: profileCountry,
        targetRole: profileRole,
        targetSalary: profileSalary,
        immigrationTrack: profileTrack,
        crsScore: profileCrs,
      });
      await refreshProfile();
      flash(
        pick(
          'Profil carrière et projet RP mis à jour.',
          'Career profile & PR plan updated.',
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    await cancelClientBooking(bookingId);
    await loadClientWorkspace();
    flash(pick('Réservation annulée.', 'Booking cancelled.'));
  };

  const navItems: Array<{
    id: ClientTab;
    label: string;
    shortLabel: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    {
      id: 'overview',
      label: pick('Vue d’ensemble', 'Overview'),
      shortLabel: pick('Aperçu', 'Overview'),
      icon: LayoutDashboard,
    },
    {
      id: 'purchases',
      label: pick('Mes achats', 'My purchases'),
      shortLabel: pick('Achats', 'Orders'),
      icon: Package,
      count: orders.length,
    },
    {
      id: 'content',
      label: pick('Mes contenus', 'My content'),
      shortLabel: pick('Contenus', 'Content'),
      icon: BookOpen,
      count: activeEntitlementsCount,
    },
    {
      id: 'consultations',
      label: pick('Mes consultations', 'My consultations'),
      shortLabel: pick('Consultations', 'Consults'),
      icon: CalendarClock,
      count: consultations.length,
    },
    {
      id: 'payments',
      label: pick('Mes paiements', 'My payments'),
      shortLabel: pick('Paiements', 'Payments'),
      icon: CreditCard,
      count: payments.length,
    },
    {
      id: 'emails',
      label: pick('Mes courriels', 'My emails'),
      shortLabel: 'Emails',
      icon: Mail,
      count: emailLogs.length,
    },
    {
      id: 'pipeline',
      label: pick('Pipeline candidatures', 'Job Pipeline'),
      shortLabel: 'Pipeline',
      icon: Briefcase,
      count: applications.length,
    },
    {
      id: 'frameworks',
      label: pick('Frameworks 60 %', '60% Frameworks'),
      shortLabel: '60% Tools',
      icon: Compass,
      count: completedFrameworksCount,
    },
    {
      id: 'sessions',
      label: pick('Séances coaching', 'Coaching sessions'),
      shortLabel: pick('Séances', 'Sessions'),
      icon: Calendar,
      count: upcomingSessions.length,
    },
    {
      id: 'bookings',
      label: pick('Mon Profil RP', 'PR Profile'),
      shortLabel: pick('Profil', 'Profile'),
      icon: UserCheck,
    },
  ];

  const tabTitles: Record<ClientTab, string> = {
    overview: pick('Vue d’ensemble & Progression', 'Overview & Progress'),
    purchases: pick('Mes achats & Références', 'My Purchases & Order References'),
    content: pick('Mes contenus & Programmes débloqués', 'My Content & Unlocked Programs'),
    consultations: pick('Mes consultations 1-on-1', 'My 1-on-1 Consultations'),
    payments: pick('Mes paiements & Reçus officiels', 'My Payments & Official Receipts'),
    emails: pick('Mes notifications & Courriels', 'My Notifications & Emails'),
    pipeline: pick('Pipeline candidatures Canada', 'Canada Job Search Pipeline'),
    frameworks: pick('Workbook 60 % to Market-Ready', '60% to Market-Ready Workbook'),
    sessions: pick('Séances de coaching & livrables', 'Coaching Sessions & Action Plans'),
    bookings: pick('Profil RP & Réservations héritées', 'PR Profile & Legacy Bookings'),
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
          <span className="text-[10.5px] font-mono font-semibold text-[#1D4ED8]">
            {pick('Client', 'Client')}
          </span>
        </div>

        <nav
          aria-label={pick('Navigation espace client', 'Client portal navigation')}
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
                className={`relative w-full px-3 py-1.5 rounded-lg text-[12.5px] font-medium flex items-center justify-between transition-colors whitespace-nowrap cursor-pointer ${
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
                  <span className="font-mono text-[10.5px] font-semibold text-[#1D4ED8] tabular-nums">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E2E5E9] space-y-1">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="w-full px-3 py-1.5 rounded-lg text-[11.5px] font-semibold text-[#1D4ED8] hover:bg-white flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{pick('Basculer vers Console Admin', 'Switch to Admin Portal')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full px-3 py-1.5 rounded-lg text-[11.5px] font-medium text-[#3F4A50] hover:text-[#0D171A] hover:bg-white flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{pick('Site public & programmes', 'Public site & programs')}</span>
          </button>
          <div className="pt-2 mt-1 border-t border-[#E2E5E9] flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-[#0D171A] truncate">
                {profile?.displayName || firebaseUser?.displayName || 'Client'}
              </p>
              <p className="text-[10.5px] text-[#5C676E] truncate">
                {profile ? packLabels[profile.packTier] : pick('Espace Client', 'Client Portal')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                void signOut().then(() => onNavigate('home'));
              }}
              aria-label={pick('Se déconnecter', 'Sign out')}
              className="p-1.5 rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-white transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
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
                    Aziz Chafi · Client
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
                      className={`w-full px-3 py-2 rounded-lg text-[12.5px] font-medium flex items-center justify-between ${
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
                        <span className="font-mono text-[11px] tabular-nums">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5 pt-3 border-t border-[#E2E5E9]">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="w-full py-1.5 px-2.5 text-left text-[11.5px] font-semibold text-[#1D4ED8]"
                >
                  {pick('Console Admin', 'Admin Portal')}
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="w-full py-1.5 px-2.5 text-left text-[11.5px] text-[#3F4A50]"
              >
                {pick('Retour au site public', 'Back to public site')}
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

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col bg-white">
        <header className="h-12 bg-white/95 backdrop-blur-md border-b border-[#E2E5E9] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={pick('Menu espace client', 'Client portal menu')}
              className="lg:hidden p-1.5 -ml-1.5 text-[#3F4A50] hover:text-[#0D171A]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-[11.5px] sm:text-[12.5px] text-[#5C676E] truncate">
              <span>{pick('Espace Client', 'Client Portal')}</span>
              <span className="mx-1.5 text-[#CBD5E1]">/</span>
              <span className="font-semibold text-[#0D171A]">{tabTitles[activeTab]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle compact layoutId="client-dash-lang" />
            <button
              type="button"
              onClick={() => {
                setActiveTab('pipeline');
                setShowAppForm(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {pick('Nouvelle candidature', 'New application')}
              </span>
              <span className="sm:hidden">{pick('Ajouter', 'Add')}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenConsultation()}
              className="hidden md:inline-flex items-center px-3 py-1.5 rounded-full text-[11.5px] font-semibold bg-[#F2F3F5] text-[#0D171A] border border-[#E2E5E9] hover:border-[#0D171A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {pick('Réserver séance', 'Book session')}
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

          {statusMessage && (
            <div
              role="status"
              className="px-3.5 py-2 rounded-lg bg-[#0D171A] text-white text-[12px] font-medium flex items-center gap-2 mercury-subtle-shadow"
            >
              <Check className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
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
                {/* TAB 1: OVERVIEW */}
                {activeTab === 'overview' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                      <div className="rounded-xl bg-[#0D171A] text-white p-4 space-y-1.5 mercury-shadow">
                        <p className="font-mono text-[11px] text-[#CBD5E1]">
                          {pick('Pack actif', 'Active package')}
                        </p>
                        <p className="font-display text-base font-semibold text-white truncate">
                          {profile ? packLabels[profile.packTier] : pick('Consultation', 'Consultation')}
                        </p>
                        <p className="font-mono text-[11.5px] text-[#93C5FD]">
                          {profile ? trackLabels[profile.immigrationTrack] : 'Canada'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveTab('content')}
                        className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] transition-colors p-4 space-y-1.5 text-left cursor-pointer"
                      >
                        <p className="font-mono text-[10.5px] text-[#5C676E]">
                          {pick('Programmes & Contenus actifs', 'Active programs & content')}
                        </p>
                        <p className="font-mono text-lg sm:text-xl font-semibold text-[#0D171A] tabular-nums">
                          {activeEntitlementsCount}
                        </p>
                        <p className="text-[11px] text-[#1D4ED8] font-semibold">
                          {pick(`${orders.length} commande(s) au total ›`, `${orders.length} total order(s) ›`)}
                        </p>
                      </button>

                      <div className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] p-4 space-y-1.5">
                        <p className="font-mono text-[10.5px] text-[#5C676E]">
                          {pick('Candidatures & ATS', 'Applications & ATS')}
                        </p>
                        <p className="font-mono text-lg sm:text-xl font-semibold text-[#0D171A] tabular-nums">
                          {applications.length}{' '}
                          <span className="text-[12.5px] text-[#1D4ED8]">
                            {avgAts > 0 ? `(${avgAts}/100)` : ''}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#3F4A50]">
                          {pick(
                            `${interviewCount} en phase entretien / offre`,
                            `${interviewCount} in interview / offer stage`,
                          )}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] p-4 space-y-1.5">
                        <p className="font-mono text-[10.5px] text-[#5C676E]">
                          {pick('Score CRS · Cible salariale', 'CRS Score · Salary Target')}
                        </p>
                        <p className="font-mono text-lg sm:text-xl font-semibold text-[#0D171A] tabular-nums">
                          {profile?.crsScore ?? 470} pts
                        </p>
                        <p className="text-[11px] text-[#3F4A50] truncate">
                          {profile?.targetSalary || '100K – 250K+ CAD'}
                        </p>
                      </div>
                    </div>

                    {/* Quick Portal Access Strip */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab('purchases')}
                        className="p-3.5 rounded-xl bg-white border border-[#E2E5E9] hover:border-[#1D4ED8] transition-colors text-left flex items-center justify-between gap-3 mercury-subtle-shadow cursor-pointer"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-[10.5px] font-mono text-[#1D4ED8] font-semibold">
                            {pick('Mes achats & Reçus', 'My purchases & Receipts')}
                          </p>
                          <p className="text-[12.5px] font-semibold text-[#0D171A]">
                            {pick(
                              `${orders.length} commande(s) · ${payments.length} paiement(s)`,
                              `${orders.length} order(s) · ${payments.length} payment(s)`,
                            )}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('frameworks')}
                        className="p-3.5 rounded-xl bg-white border border-[#E2E5E9] hover:border-[#1D4ED8] transition-colors text-left flex items-center justify-between gap-3 mercury-subtle-shadow cursor-pointer"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-[10.5px] font-mono text-[#1D4ED8] font-semibold">
                            {pick('Méthode 60 % · Frameworks', '60% Method · Frameworks')}
                          </p>
                          <p className="text-[12.5px] font-semibold text-[#0D171A]">
                            {pick(
                              `${completedFrameworksCount} / 5 modules complétés`,
                              `${completedFrameworksCount} / 5 modules completed`,
                            )}
                          </p>
                        </div>
                        <Target className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('consultations')}
                        className="p-3.5 rounded-xl bg-white border border-[#E2E5E9] hover:border-[#1D4ED8] transition-colors text-left flex items-center justify-between gap-3 mercury-subtle-shadow cursor-pointer"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-[10.5px] font-mono text-[#0F766E] font-semibold">
                            {pick('Consultations & Meet', 'Consultations & Meet')}
                          </p>
                          <p className="text-[12.5px] font-semibold text-[#0D171A]">
                            {pick(
                              `${consultations.length} consultation(s) · ${upcomingSessions.length} séance(s)`,
                              `${consultations.length} consultation(s) · ${upcomingSessions.length} session(s)`,
                            )}
                          </p>
                        </div>
                        <Calendar className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-8 rounded-xl bg-white border border-[#E2E5E9] p-4 sm:p-5 space-y-3.5 mercury-subtle-shadow">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div>
                            <h2 className="font-display text-sm sm:text-base font-semibold text-[#0D171A]">
                              {pick(
                                'Entonnoir de candidatures Canada',
                                'Canada Application Funnel',
                              )}
                            </h2>
                            <p className="text-[11.5px] text-[#5C676E]">
                              {pick(
                                'Progression de vos cibles jusqu’à la signature d’offre',
                                'Progress from target companies through signed offers',
                              )}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('pipeline')}
                            className="text-[11.5px] font-semibold text-[#1D4ED8] hover:text-[#0D171A] self-start sm:self-auto cursor-pointer"
                          >
                            {pick('Gérer le pipeline ›', 'Manage pipeline ›')}
                          </button>
                        </div>

                        <AreaTrendChart data={funnelChartData} unit={pick('postes', 'roles')} />
                      </div>

                      <div className="lg:col-span-4 rounded-xl bg-white border border-[#E2E5E9] p-4 sm:p-5 flex flex-col justify-between space-y-3.5 mercury-subtle-shadow">
                        <div className="space-y-0.5">
                          <h2 className="font-display text-sm sm:text-base font-semibold text-[#0D171A]">
                            {pick('Indice 60 % → Market-Ready', '60% → Market-Ready Score')}
                          </h2>
                          <p className="text-[11.5px] text-[#5C676E]">
                            {pick(
                              'Synthèse de votre workbook stratégique',
                              'Summary of your strategic workbook',
                            )}
                          </p>
                        </div>

                        <ReadinessRing
                          existingPercent={workbook.existingScore}
                          gapClosedPercent={workbook.gapClosedScore}
                        />

                        <button
                          type="button"
                          onClick={() => setActiveTab('frameworks')}
                          className="w-full py-2 px-3.5 rounded-full text-[11.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                        >
                          {pick('Ouvrir mes 5 frameworks', 'Open my 5 frameworks')}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-5 rounded-xl bg-white border border-[#E2E5E9] p-4 sm:p-5 space-y-3.5 mercury-subtle-shadow">
                        <div>
                          <h2 className="font-display text-sm sm:text-base font-semibold text-[#0D171A]">
                            {pick(
                              'Canaux d’acquisition d’entretiens',
                              'Interview Acquisition Channels',
                            )}
                          </h2>
                          <p className="text-[11.5px] text-[#5C676E]">
                            {pick(
                              'Répartition marché caché, décideurs LinkedIn et ATS',
                              'Hidden market, LinkedIn decision-makers, and direct ATS split',
                            )}
                          </p>
                        </div>
                        <BreakdownBars
                          items={channelBreakdown}
                          total={applications.length}
                        />
                      </div>

                      <div className="lg:col-span-7 rounded-xl bg-white border border-[#E2E5E9] p-4 sm:p-5 space-y-3.5 mercury-subtle-shadow">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2 className="font-display text-sm sm:text-base font-semibold text-[#0D171A]">
                              {pick(
                                'Prochaines séances & notes du coach',
                                'Upcoming sessions & coach notes',
                              )}
                            </h2>
                            <p className="text-[11.5px] text-[#5C676E]">
                              {pick(
                                'Recommandations directes d’Aziz Chafi',
                                'Direct action notes from Aziz Chafi',
                              )}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('sessions')}
                            className="text-[11.5px] font-semibold text-[#1D4ED8] hover:text-[#0D171A] cursor-pointer"
                          >
                            {pick('Toutes les séances ›', 'All sessions ›')}
                          </button>
                        </div>

                        {profile?.coachNotes && (
                          <div className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] space-y-1">
                            <p className="font-mono text-[10.5px] font-semibold text-[#1D4ED8]">
                              {pick('Note de coaching active', 'Active coaching note')}
                            </p>
                            <p className="text-[11.5px] text-[#3F4A50] leading-relaxed">
                              {profile.coachNotes}
                            </p>
                          </div>
                        )}

                        {upcomingSessions.length === 0 ? (
                          <div className="p-4 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-center space-y-2.5">
                            <p className="text-[12.5px] text-[#3F4A50]">
                              {pick(
                                'Aucune séance planifiée pour le moment.',
                                'No upcoming sessions scheduled yet.',
                              )}
                            </p>
                            <button
                              type="button"
                              onClick={() => onOpenConsultation()}
                              className="px-4 py-2 rounded-full text-[11.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                            >
                              {pick(
                                'Réserver une Consultation (150 CAD)',
                                'Book a Consultation ($150 CAD)',
                              )}
                            </button>
                          </div>
                        ) : (
                          <ul className="divide-y divide-[#E2E5E9]">
                            {upcomingSessions.slice(0, 3).map((ses) => (
                              <li
                                key={ses.id}
                                className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                              >
                                <div className="space-y-0.5 min-w-0">
                                  <p className="text-[12.5px] font-semibold text-[#0D171A] truncate">
                                    {ses.title}
                                  </p>
                                  <p className="text-[11px] text-[#5C676E]">
                                    {ses.scheduledAt} · {packLabels[ses.packCode]}
                                  </p>
                                </div>
                                {ses.meetLink && (
                                  <a
                                    href={ses.meetLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
                                  >
                                    <span>Google Meet</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* PORTAL TAB A: MY PURCHASES */}
                {activeTab === 'purchases' && (
                  <MyPurchasesPanel
                    orders={orders}
                    onGoToContent={() => setActiveTab('content')}
                    onExplorePrograms={() => onNavigate('home')}
                  />
                )}

                {/* PORTAL TAB B: MY CONTENT (PAYMENT-GATED) */}
                {activeTab === 'content' && (
                  <MyContentPanel
                    entitlements={entitlements}
                    orders={orders}
                    onGoToFrameworks={() => setActiveTab('frameworks')}
                    onExplorePrograms={() => onNavigate('home')}
                  />
                )}

                {/* PORTAL TAB C: MY CONSULTATIONS */}
                {activeTab === 'consultations' && (
                  <MyConsultationsPanel
                    consultations={consultations}
                    onBookConsultation={() => onOpenConsultation()}
                  />
                )}

                {/* PORTAL TAB D: MY PAYMENTS */}
                {activeTab === 'payments' && <MyPaymentsPanel payments={payments} />}

                {/* PORTAL TAB E: MY EMAILS */}
                {activeTab === 'emails' && <MyEmailsPanel emailLogs={emailLogs} />}

                {/* PIPELINE CANDIDATURES */}
                {activeTab === 'pipeline' && (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-md">
                        <Search className="w-3.5 h-3.5 text-[#5C676E] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          aria-label={pick('Rechercher entreprise, poste ou province', 'Search company, role, or province')}
                          placeholder={pick(
                            'Rechercher entreprise, poste ou province...',
                            'Search company, role, or province...',
                          )}
                          className="w-full pl-8 pr-3 py-1.5 rounded-lg text-[12px] bg-white border border-[#E2E5E9] focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={stageFilter}
                          onChange={(e) =>
                            setStageFilter(e.target.value as 'all' | ApplicationStage)
                          }
                          aria-label={pick('Filtrer par étape', 'Filter by stage')}
                          className="px-2.5 py-1.5 rounded-lg text-[12px] font-medium border border-[#E2E5E9] bg-white text-[#0D171A]"
                        >
                          <option value="all">
                            {pick('Toutes les étapes', 'All stages')}
                          </option>
                          {Object.entries(stageLabels).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setShowAppForm((v) => !v)}
                          className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {showAppForm
                            ? pick('Fermer le formulaire', 'Close form')
                            : pick('+ Ajouter un poste', '+ Add role')}
                        </button>
                      </div>
                    </div>

                    {showAppForm && (
                      <form
                        onSubmit={(e) => void handleAddApplication(e)}
                        className="rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-3 mercury-subtle-shadow"
                      >
                        <h2 className="text-[13px] font-semibold text-[#0D171A]">
                          {pick(
                            'Enregistrer une candidature ou cible marché caché',
                            'Log an application or hidden-market target',
                          )}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="app-company" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Entreprise', 'Company')}
                            </label>
                            <input
                              id="app-company"
                              required
                              value={newCompany}
                              onChange={(e) => setNewCompany(e.target.value)}
                              placeholder={pick(
                                'Entreprise (ex. IBM, Deloitte, Shopify)',
                                'Company (e.g. IBM, Deloitte, Shopify)',
                              )}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="app-role" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Poste visé', 'Target role')}
                            </label>
                            <input
                              id="app-role"
                              required
                              value={newRole}
                              onChange={(e) => setNewRole(e.target.value)}
                              placeholder={pick(
                                'Poste visé (ex. Program Manager)',
                                'Target role (e.g. Program Manager)',
                              )}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="app-province" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Province / Ville', 'Province / City')}
                            </label>
                            <input
                              id="app-province"
                              required
                              value={newProvince}
                              onChange={(e) => setNewProvince(e.target.value)}
                              placeholder={pick('Province / Ville', 'Province / City')}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="app-channel" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Canal', 'Channel')}
                            </label>
                            <select
                              id="app-channel"
                              value={newChannel}
                              onChange={(e) =>
                                setNewChannel(e.target.value as ApplicationChannel)
                              }
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                            >
                              {Object.entries(channelLabels).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="app-salary" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Fourchette salariale', 'Salary range')}
                            </label>
                            <input
                              id="app-salary"
                              value={newSalary}
                              onChange={(e) => setNewSalary(e.target.value)}
                              placeholder={pick(
                                'Fourchette (ex. 135K CAD)',
                                'Salary range (e.g. 135K CAD)',
                              )}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="app-ats" className="text-[11px] font-semibold text-[#3F4A50]">
                              ATS %
                            </label>
                            <input
                              id="app-ats"
                              type="number"
                              min={0}
                              max={100}
                              value={newAtsScore}
                              onChange={(e) => setNewAtsScore(Number(e.target.value))}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] font-mono bg-[#F2F3F5] border border-[#E2E5E9]"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="app-stage" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Étape', 'Stage')}
                            </label>
                            <select
                              id="app-stage"
                              value={newStage}
                              onChange={(e) =>
                                setNewStage(e.target.value as ApplicationStage)
                              }
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                            >
                              {Object.entries(stageLabels).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-2 space-y-1">
                            <label htmlFor="app-notes" className="text-[11px] font-semibold text-[#3F4A50]">
                              {pick('Notes & contacts', 'Notes & contacts')}
                            </label>
                            <input
                              id="app-notes"
                              value={newNotes}
                              onChange={(e) => setNewNotes(e.target.value)}
                              placeholder={pick(
                                'Notes entretien, contact décideur, prochaines étapes...',
                                'Interview notes, decision-maker contact, next steps...',
                              )}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => setShowAppForm(false)}
                            className="px-3.5 py-1.5 text-[11.5px] font-medium text-[#3F4A50] hover:text-[#0D171A] cursor-pointer"
                          >
                            {pick('Annuler', 'Cancel')}
                          </button>
                          <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-1.5 rounded-full text-[11.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
                          >
                            {saving
                              ? pick('Enregistrement...', 'Saving...')
                              : pick('Enregistrer la candidature', 'Save application')}
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="rounded-xl bg-white border border-[#E2E5E9] overflow-hidden mercury-subtle-shadow">
                      {filteredApps.length === 0 ? (
                        <div className="p-8 text-center space-y-2.5">
                          <p className="text-[13px] font-semibold text-[#0D171A]">
                            {pick('Aucune candidature dans cette vue', 'No applications in this view')}
                          </p>
                          <p className="text-[11.5px] text-[#5C676E] max-w-md mx-auto">
                            {pick(
                              'Ajoutez vos premières entreprises cibles et contacts du marché caché pour suivre votre score ATS et vos entretiens canadiens.',
                              'Add your target employers and hidden-market contacts to track ATS match and interviews in Canada.',
                            )}
                          </p>
                          <button
                            type="button"
                            onClick={() => setShowAppForm(true)}
                            className="px-4 py-2 rounded-full text-[11.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                          >
                            {pick('Ajouter ma première candidature', 'Add my first application')}
                          </button>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <caption className="sr-only">
                              {pick('Pipeline de candidatures au Canada', 'Canada job applications pipeline')}
                            </caption>
                            <thead>
                              <tr className="border-b border-[#E2E5E9] bg-[#F2F3F5] text-[11.5px] text-[#5C676E]">
                                <th scope="col" className="py-2 px-3.5 font-semibold">
                                  {pick('Entreprise & Poste', 'Company & Role')}
                                </th>
                                <th scope="col" className="py-2 px-3 font-semibold">{pick('Canal', 'Channel')}</th>
                                <th scope="col" className="py-2 px-3 font-semibold">{pick('Fourchette', 'Range')}</th>
                                <th scope="col" className="py-2 px-3 font-semibold text-right">ATS</th>
                                <th scope="col" className="py-2 px-3 font-semibold">{pick('Étape', 'Stage')}</th>
                                <th scope="col" className="py-2 px-3 font-semibold text-right">
                                  {pick('Action', 'Action')}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E5E9] text-[12px]">
                              {filteredApps.map((app) => {
                                const locked =
                                  ['signe', 'cloture'].includes(app.stage) && !isAdmin;
                                return (
                                  <tr key={app.id} className="hover:bg-[#F2F3F5]/70">
                                    <td className="py-2.5 px-3.5">
                                      <p className="font-semibold text-[#0D171A]">
                                        {app.company} · {app.roleTitle}
                                      </p>
                                      <p className="text-[11px] text-[#5C676E]">
                                        {app.province}
                                        {app.notes ? ` · ${app.notes}` : ''}
                                      </p>
                                    </td>
                                    <td className="py-2.5 px-3 text-[#3F4A50] whitespace-nowrap">
                                      {channelLabels[app.channel]}
                                    </td>
                                    <td className="py-2.5 px-3 font-mono text-[#0D171A] font-semibold tabular-nums whitespace-nowrap">
                                      {app.salaryRange || '—'}
                                    </td>
                                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#1D4ED8] tabular-nums">
                                      {app.atsScore}%
                                    </td>
                                    <td className="py-2.5 px-3">
                                      <select
                                        disabled={locked}
                                        aria-label={pick(`Étape pour ${app.company}`, `Stage for ${app.company}`)}
                                        value={app.stage}
                                        onChange={(e) =>
                                          void handleStageChange(
                                            app,
                                            e.target.value as ApplicationStage,
                                          )
                                        }
                                        className="px-2 py-1 rounded-lg text-[12px] border border-[#E2E5E9] bg-white text-[#0D171A] disabled:bg-[#F2F3F5]"
                                      >
                                        {Object.entries(stageLabels).map(([k, v]) => (
                                          <option key={k} value={k}>
                                            {v}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                    <td className="py-2.5 px-3 text-right">
                                      <button
                                        type="button"
                                        onClick={() => void handleDeleteApp(app.id)}
                                        aria-label={pick(
                                          `Supprimer ${app.company}`,
                                          `Delete ${app.company}`,
                                        )}
                                        className="p-1 text-[#5C676E] hover:text-[#BE123C] transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* WORKBOOK 60% FRAMEWORKS */}
                {activeTab === 'frameworks' && (
                  <form
                    onSubmit={(e) => void handleSaveWorkbook(e)}
                    className="space-y-4"
                  >
                    <div className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                      <div className="lg:col-span-5">
                        <ReadinessRing
                          existingPercent={workbook.existingScore}
                          gapClosedPercent={workbook.gapClosedScore}
                        />
                      </div>
                      <div className="lg:col-span-7 space-y-3">
                        <div className="flex items-center justify-between text-[11.5px]">
                          <span className="font-semibold text-[#0D171A]">
                            {pick(
                              'Progression des 5 frameworks exécutifs',
                              '5 Executive Frameworks Progress',
                            )}
                          </span>
                          <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
                            {completedFrameworksCount} / 5 {pick('complétés', 'completed')}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[11.5px] font-semibold text-[#0D171A]">
                              <label htmlFor="existing-score">
                                {pick('Socle acquis (60 % cible)', 'Existing base (60% target)')}
                              </label>
                              <span className="font-mono tabular-nums">
                                {workbook.existingScore}%
                              </span>
                            </div>
                            <input
                              id="existing-score"
                              type="range"
                              min={0}
                              max={80}
                              value={workbook.existingScore}
                              onChange={(e) =>
                                setWorkbook((prev) => ({
                                  ...prev,
                                  existingScore: Number(e.target.value),
                                }))
                              }
                              className="w-full accent-[#0D171A]"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[11.5px] font-semibold text-[#0D171A]">
                              <label htmlFor="gap-score">
                                {pick('Écarts comblés', 'Gaps closed')}
                              </label>
                              <span className="font-mono text-[#1D4ED8] tabular-nums">
                                {workbook.gapClosedScore}%
                              </span>
                            </div>
                            <input
                              id="gap-score"
                              type="range"
                              min={0}
                              max={100}
                              value={workbook.gapClosedScore}
                              onChange={(e) =>
                                setWorkbook((prev) => ({
                                  ...prev,
                                  gapClosedScore: Number(e.target.value),
                                }))
                              }
                              className="w-full accent-[#1D4ED8]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {[
                        {
                          key: 'targetRoleProfile' as const,
                          num: '01',
                          title: 'Target Role Profile',
                          placeholder: pick(
                            'Poste principal, rôles adjacents, industries cibles et provinces prioritaires au Canada...',
                            'Primary target role, adjacent roles, target industries, and priority provinces in Canada...',
                          ),
                        },
                        {
                          key: 'transferableSkills' as const,
                          num: '02',
                          title: 'Transferable Skills Matrix',
                          placeholder: pick(
                            'Vos réalisations chiffrées et compétences transférables en langage corporate canadien...',
                            'Quantified achievements and transferable skills translated into Canadian corporate phrasing...',
                          ),
                        },
                        {
                          key: 'skillsGapAssessment' as const,
                          num: '03',
                          title: 'Skills Gap Assessment',
                          placeholder: pick(
                            'Exigences récurrentes des offres canadiennes vs écarts prioritaires à combler...',
                            'Recurring Canadian job requirements vs priority gaps to close...',
                          ),
                        },
                        {
                          key: 'careerRoadmap' as const,
                          num: '04',
                          title: '30/60/90-Day Career Roadmap',
                          placeholder: pick(
                            'Plan d’exécution : certifications ciblées, CV ATS, approche marché caché et candidatures...',
                            'Execution plan: targeted credentials, ATS resume, hidden-market outreach, and applications...',
                          ),
                        },
                        {
                          key: 'positioningStatement' as const,
                          num: '05',
                          title: 'Professional Positioning Statement',
                          placeholder: pick(
                            'Votre proposition de valeur claire pour LinkedIn, votre pitch d’entretien et les décideurs...',
                            'Your crisp value proposition for LinkedIn, interview pitches, and hiring managers...',
                          ),
                        },
                      ].map((field) => (
                        <div
                          key={field.key}
                          className={`rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-2 mercury-subtle-shadow ${
                            field.key === 'positioningStatement' ? 'lg:col-span-2' : ''
                          }`}
                        >
                          <label
                            htmlFor={field.key}
                            className="block text-[12.5px] font-semibold text-[#0D171A]"
                          >
                            <span className="font-mono text-[11px] text-[#1D4ED8] mr-1.5">
                              {field.num}.
                            </span>
                            {field.title}
                          </label>
                          <textarea
                            id={field.key}
                            rows={3}
                            maxLength={1500}
                            value={workbook[field.key]}
                            onChange={(e) =>
                              setWorkbook((prev) => ({
                                ...prev,
                                [field.key]: e.target.value,
                              }))
                            }
                            placeholder={field.placeholder}
                            className="w-full p-2.5 rounded-lg text-[12px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2 rounded-full text-[12px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {saving
                          ? pick('Sauvegarde...', 'Saving...')
                          : pick('Enregistrer mes 5 frameworks', 'Save my 5 frameworks')}
                      </button>
                    </div>
                  </form>
                )}

                {/* COACHING SESSIONS */}
                {activeTab === 'sessions' && (
                  <div className="space-y-3">
                    {sessions.length === 0 ? (
                      <div className="rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] p-8 text-center space-y-2.5">
                        <p className="text-[13px] font-semibold text-[#0D171A]">
                          {pick(
                            'Aucune séance de coaching assignée pour l’instant',
                            'No coaching sessions assigned yet',
                          )}
                        </p>
                        <p className="text-[11.5px] text-[#5C676E] max-w-md mx-auto">
                          {pick(
                            'Dès validation de votre Consultation Stratégique ou de votre Pack, vos séances Google Meet et plans d’action apparaîtront ici.',
                            'Once your Strategic Consultation or Package is confirmed, your Google Meet sessions and action plans will appear here.',
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenConsultation()}
                          className="px-4 py-2 rounded-full text-[11.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                        >
                          {pick(
                            'Réserver une Consultation (150 CAD)',
                            'Book a Consultation ($150 CAD)',
                          )}
                        </button>
                      </div>
                    ) : (
                      sessions.map((ses) => (
                        <div
                          key={ses.id}
                          className="rounded-xl bg-white border border-[#E2E5E9] p-4 space-y-3 mercury-subtle-shadow"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                            <div className="space-y-0.5">
                              <p className="font-mono text-[11px] text-[#5C676E]">
                                {packLabels[ses.packCode]} · {ses.scheduledAt}
                              </p>
                              <h2 className="font-display text-sm sm:text-base font-semibold text-[#0D171A]">
                                {ses.title}
                              </h2>
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                              <StatusLabel
                                tone={
                                  ses.status === 'completed'
                                    ? 'success'
                                    : ses.status === 'cancelled'
                                      ? 'danger'
                                      : 'info'
                                }
                                label={sessionStatusLabels[ses.status]}
                              />
                              {ses.meetLink && (
                                <a
                                  href={ses.meetLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                                >
                                  <span>{pick('Rejoindre Meet', 'Join Meet')}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>

                          {ses.actionItems && (
                            <div className="p-3 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-[11.5px] text-[#3F4A50] leading-relaxed">
                              <p className="font-semibold text-[#0D171A] mb-0.5">
                                {pick(
                                  'Plan d’action & exercices (« Learning by doing »)',
                                  'Action plan & exercises ("Learning by doing")',
                                )}
                              </p>
                              <p>{ses.actionItems}</p>
                            </div>
                          )}

                          {ses.status === 'scheduled' && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-[#E2E5E9]">
                              <span className="text-[11.5px] text-[#3F4A50]">
                                {pick(
                                  'Préparation CV / LinkedIn / offres cibles avant la séance',
                                  'Prepare resume / LinkedIn / target job postings prior to session',
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleTogglePrep(ses)}
                                className={`px-3.5 py-1 rounded-full text-[11px] font-semibold border transition-colors self-start sm:self-auto cursor-pointer ${
                                  ses.clientPrepDone
                                    ? 'bg-[#0D171A] text-white border-[#0D171A]'
                                    : 'bg-white text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                                }`}
                              >
                                {ses.clientPrepDone
                                  ? pick('Préparation terminée', 'Preparation done')
                                  : pick('Marquer comme prêt', 'Mark ready')}
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* PROFILE & LEGACY BOOKINGS */}
                {activeTab === 'bookings' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-7 rounded-xl bg-white border border-[#E2E5E9] p-4 sm:p-5 space-y-3.5 mercury-subtle-shadow">
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div>
                          <h2 className="font-display text-sm sm:text-base font-semibold text-[#0D171A]">
                            {pick('Mes réservations', 'My bookings')}
                          </h2>
                          <p className="text-[11.5px] text-[#5C676E]">
                            {pick(
                              'Consultations, Masterclass +100K et Workshop',
                              'Consultations, +100K Masterclass, and Workshop',
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenConsultation()}
                            className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            + Consultation
                          </button>
                          <button
                            type="button"
                            onClick={onOpenMasterclass}
                            className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#F2F3F5] border border-[#E2E5E9] text-[#0D171A] hover:border-[#0D171A] whitespace-nowrap cursor-pointer"
                          >
                            + Masterclass
                          </button>
                        </div>
                      </div>

                      {bookings.length === 0 ? (
                        <p className="text-[12px] text-[#5C676E] py-6 text-center">
                          {pick(
                            'Aucune réservation enregistrée sur ce compte.',
                            'No bookings found on this account.',
                          )}
                        </p>
                      ) : (
                        <div className="divide-y divide-[#E2E5E9]">
                          {bookings.map((bk) => (
                            <div
                              key={bk.id}
                              className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                            >
                              <div className="space-y-0.5">
                                <p className="text-[12.5px] font-semibold text-[#0D171A]">
                                  {bookingTypeLabels[bk.type]} ·{' '}
                                  <span className="font-mono text-[#1D4ED8] tabular-nums">
                                    ${bk.amountCad} CAD
                                  </span>
                                </p>
                                <p className="text-[11px] text-[#5C676E]">
                                  {bk.scheduledSlot} · {bk.packInterest || bk.paymentMethod}
                                </p>
                              </div>
                              <div className="flex items-center gap-2.5">
                                <StatusLabel
                                  tone={
                                    bk.status === 'confirmed' || bk.status === 'completed'
                                      ? 'success'
                                      : bk.status === 'cancelled'
                                        ? 'danger'
                                        : 'warning'
                                  }
                                  label={bookingStatusLabels[bk.status]}
                                />
                                {bk.meetLink && (
                                  <a
                                    href={bk.meetLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-mono text-[11px] text-[#1D4ED8] hover:text-[#0D171A] underline"
                                  >
                                    {pick('Lien Meet', 'Meet link')}
                                  </a>
                                )}
                                {bk.status === 'pending' && (
                                  <button
                                    type="button"
                                    onClick={() => void handleCancelBooking(bk.id)}
                                    className="text-[11px] text-[#BE123C] hover:underline cursor-pointer"
                                  >
                                    {pick('Annuler', 'Cancel')}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={(e) => void handleSaveProfile(e)}
                      className="lg:col-span-5 rounded-xl bg-white border border-[#E2E5E9] p-4 sm:p-5 space-y-3 mercury-subtle-shadow"
                    >
                      <div>
                        <h2 className="font-display text-sm sm:text-base font-semibold text-[#0D171A]">
                          {pick('Profil carrière & Projet RP', 'Career Profile & PR Track')}
                        </h2>
                        <p className="text-[11.5px] text-[#5C676E]">
                          {pick(
                            'Synchronisé avec votre coach Aziz Chafi',
                            'Synced with your strategist Aziz Chafi',
                          )}
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        <div className="space-y-1">
                          <label htmlFor="profile-name" className="text-[12px] font-semibold text-[#0D171A]">
                            {pick('Nom complet', 'Full name')}
                          </label>
                          <input
                            id="profile-name"
                            name="name"
                            autoComplete="name"
                            required
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="profile-country" className="text-[12px] font-semibold text-[#0D171A]">
                            {pick('Pays de résidence', 'Country of residence')}
                          </label>
                          <select
                            id="profile-country"
                            name="country"
                            value={profileCountry}
                            onChange={(e) => setProfileCountry(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                          >
                            <option value="Canada">Canada</option>
                            <option value="Maroc">{pick('Maroc', 'Morocco')}</option>
                            <option value="France">France</option>
                            <option value="Algérie">{pick('Algérie', 'Algeria')}</option>
                            <option value="Tunisie">{pick('Tunisie', 'Tunisia')}</option>
                            <option value="Autre">{pick('Autre', 'Other')}</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="profile-role" className="text-[12px] font-semibold text-[#0D171A]">
                            {pick('Poste ciblé au Canada', 'Target role in Canada')}
                          </label>
                          <input
                            id="profile-role"
                            value={profileRole}
                            onChange={(e) => setProfileRole(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <label htmlFor="profile-salary" className="text-[12px] font-semibold text-[#0D171A]">
                              {pick('Salaire ciblé', 'Target salary')}
                            </label>
                            <input
                              id="profile-salary"
                              value={profileSalary}
                              onChange={(e) => setProfileSalary(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="profile-crs" className="text-[12px] font-semibold text-[#0D171A]">
                              {pick('Score CRS estimé', 'Estimated CRS')}
                            </label>
                            <input
                              id="profile-crs"
                              type="number"
                              min={0}
                              max={1200}
                              value={profileCrs}
                              onChange={(e) => setProfileCrs(Number(e.target.value))}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] font-mono bg-[#F2F3F5] border border-[#E2E5E9]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="profile-track" className="text-[12px] font-semibold text-[#0D171A]">
                            {pick('Volet Immigration', 'Immigration track')}
                          </label>
                          <select
                            id="profile-track"
                            value={profileTrack}
                            onChange={(e) =>
                              setProfileTrack(e.target.value as ImmigrationTrack)
                            }
                            className="w-full px-3 py-1.5 rounded-lg text-[12px] bg-[#F2F3F5] border border-[#E2E5E9]"
                          >
                            {Object.entries(trackLabels).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-2 rounded-full text-[12px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {saving
                          ? pick('Enregistrement...', 'Saving...')
                          : pick('Mettre à jour mon profil', 'Update my profile')}
                      </button>
                    </form>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}
