import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Lock,
  Pause,
  Play,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
  Video,
} from 'lucide-react';
import { getLocalizedSiteData } from '../data/siteContentEn';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AzizAvatar } from '../components/AzizPortrait';
import { FaqAccordion } from '../components/FaqAccordion';
import { PRODUCT_IMAGES, type CartItem } from '../components/CartDrawer';
import {
  EDITORIAL_EASE,
  FadeLift,
  KineticGridBackdrop,
  MercuryAurora,
  Reveal,
  ScrollVelocityRibbon,
} from '../components/MotionPrimitives';
import type { AppRoute } from '../App';

interface WorkshopPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenWorkshopWaitlist: () => void;
  onAddToCart: (item: CartItem, openDrawer?: boolean) => void;
}

const POSITIONING_SOLUTIONS_FR: Record<
  string,
  { diagnostic: string; unlock: string; metric: string }
> = {
  'Unclear Positioning': {
    diagnostic:
      'Votre CV mélange trop de rôles : un recruteur canadien doit situer votre valeur en 6 secondes.',
    unlock:
      'Vous repartez avec 1 poste cible principal, 1 alternatif et votre Positioning Statement prêt à l’emploi.',
    metric: 'Target Role Profile',
  },
  'Hidden Experience': {
    diagnostic:
      'Vos réalisations internationales restent implicites au lieu d’être chiffrées en impact business.',
    unlock:
      'Cartographie complète de vos actifs cachés traduits dans le vocabulaire exact des décideurs.',
    metric: 'Asset Mapping',
  },
  'Endless Applications': {
    diagnostic:
      'Postuler en masse sans lecture du marché épuise votre énergie sans générer d’entretiens.',
    unlock:
      'Décryptage des offres canadiennes, priorités recruteurs et plan d’exécution 30/60/90 jours.',
    metric: 'Market Intelligence',
  },
  'Starting From Zero': {
    diagnostic:
      'Accepter un déclassement alors que 60 % de votre expérience est déjà directement valorisable.',
    unlock:
      'Activation immédiate de votre séniorité pour viser des postes qualifiés dès l’arrivée.',
    metric: 'Méthode 60 %',
  },
  'Wrong Learning Strategy': {
    diagnostic:
      'Accumuler des certificats génériques sans savoir ce que les employeurs exigent réellement.',
    unlock:
      'Audit précis des 40 % manquants : vous investissez uniquement sur les preuves qui déclenchent l’embauche.',
    metric: 'Skills Gap Matrix',
  },
  'Untapped Potential': {
    diagnostic:
      'Un profil solide sous-payé faute de narration, d’arguments chiffrés et d’alignement LinkedIn.',
    unlock: 'Proposition de valeur unifiée entre CV, LinkedIn et discours en entretien.',
    metric: 'Professional Branding',
  },
};

const POSITIONING_SOLUTIONS_EN: Record<
  string,
  { diagnostic: string; unlock: string; metric: string }
> = {
  'Unclear Positioning': {
    diagnostic:
      'Your resume blends too many roles: a Canadian recruiter needs to spot your core fit in 6 seconds.',
    unlock:
      'Leave with 1 primary target role, 1 adjacent path, and a sharp Positioning Statement ready to deploy.',
    metric: 'Target Role Profile',
  },
  'Hidden Experience': {
    diagnostic:
      'Your international wins stay buried instead of being framed in measurable Canadian business impact.',
    unlock:
      'Full inventory of hidden career assets translated into the exact language hiring leaders look for.',
    metric: 'Asset Mapping',
  },
  'Endless Applications': {
    diagnostic:
      'Mass-applying blindly without market intelligence drains momentum without generating interviews.',
    unlock:
      'Canadian role decoding, recruiter triggers, and a focused 30/60/90-day execution roadmap.',
    metric: 'Market Intelligence',
  },
  'Starting From Zero': {
    diagnostic:
      'Settling for entry-level roles when 60% of your prior seniority is immediately transferable.',
    unlock:
      'Activate your core track record immediately so you pursue qualified roles from day one.',
    metric: '60% Method',
  },
  'Wrong Learning Strategy': {
    diagnostic:
      'Chasing generic certificates without verifying what Canadian hiring managers actually screen for.',
    unlock:
      'Targeted audit of the missing 40%: invest only in credentials and proof that unlock offers.',
    metric: 'Skills Gap Matrix',
  },
  'Untapped Potential': {
    diagnostic:
      'A strong track record underpaid due to weak storytelling, unquantified results, and misaligned LinkedIn.',
    unlock:
      'Unified executive positioning across your resume, LinkedIn profile, and interview narrative.',
    metric: 'Professional Branding',
  },
};

export function WorkshopPage({
  onNavigate,
  onOpenWorkshopWaitlist,
  onAddToCart,
}: WorkshopPageProps) {
  const { platformSettings } = useAuth();
  const { lang, pick } = useLanguage();
  const { siteConfig, sharedTestimonials, workshopContent } =
    getLocalizedSiteData(lang);

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [activePosSlide, setActivePosSlide] = useState<number>(0);
  const [posPaused, setPosPaused] = useState<boolean>(prefersReduced);

  const [expandedMethodStep, setExpandedMethodStep] = useState<number | null>(0);

  const [activeOutcomeSlide, setActiveOutcomeSlide] = useState<number>(0);
  const [outcomePaused, setOutcomePaused] = useState<boolean>(prefersReduced);

  const [activeModule, setActiveModule] = useState<number>(0);
  const [mobileModuleOpen, setMobileModuleOpen] = useState<number | null>(0);

  const [activeTestimonial, setActiveTestimonial] = useState<number>(0);
  const [testimonialPaused, setTestimonialPaused] = useState<boolean>(prefersReduced);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

  const isClosed =
    platformSettings.workshopStatus === 'closed' || !platformSettings.workshopStripeUrl;
  const priceCad = platformSettings.workshopPriceCad;
  const priceDisplay = `$${priceCad} CAD`;

  const positioningSolutions =
    lang === 'en' ? POSITIONING_SOLUTIONS_EN : POSITIONING_SOLUTIONS_FR;

  const ribbonItems = pick(
    [
      '60% Acquis existants',
      '40% Écarts ciblés',
      '100% Market-Ready',
      '180 Minutes Live',
      '5 Frameworks Exécutifs',
      'Q&A Direct · Aziz Chafi',
    ],
    [
      '60% Existing Assets',
      '40% Targeted Gaps',
      '100% Market-Ready',
      '180 Minutes Live',
      '5 Executive Frameworks',
      'Live Q&A · Aziz Chafi',
    ],
  );

  const positioningCount = workshopContent.positioning.problems.length;
  const outcomeCount = workshopContent.learningOutcomes.before.length;
  const testimonialCount = sharedTestimonials.length;

  useEffect(() => {
    if (posPaused) return;
    const id = window.setInterval(() => {
      setActivePosSlide((prev) => (prev + 1) % positioningCount);
    }, 4200);
    return () => window.clearInterval(id);
  }, [posPaused, positioningCount]);

  useEffect(() => {
    if (outcomePaused) return;
    const id = window.setInterval(() => {
      setActiveOutcomeSlide((prev) => (prev + 1) % outcomeCount);
    }, 3800);
    return () => window.clearInterval(id);
  }, [outcomePaused, outcomeCount]);

  useEffect(() => {
    if (testimonialPaused) return;
    const id = window.setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonialCount);
    }, 4400);
    return () => window.clearInterval(id);
  }, [testimonialPaused, testimonialCount]);

  const currentModule = workshopContent.curriculum.modules[activeModule];
  const currentProblem = workshopContent.positioning.problems[activePosSlide];
  const currentProblemDetails = positioningSolutions[currentProblem];
  const currentTestimonial = sharedTestimonials[activeTestimonial];

  const handleAddWorkshopToCart = () => {
    onAddToCart(
      {
        id: 'workshop',
        title: 'Workshop 60% to Market-Ready',
        subtitle: siteConfig.workshop.dateLabel,
        priceCad,
        image: PRODUCT_IMAGES.workshop,
        variantLabel: '180 min · 7 modules · 5 frameworks',
      },
      true,
    );
  };

  return (
    <div className="bg-[#FAFAF8] text-[#0D171A] pb-12 md:pb-0">
      {/* 1. COMPACT EDITORIAL HERO */}
      <section className="-mt-12 pt-16 pb-10 lg:pt-18 lg:pb-12 relative bg-[#0D171A] text-white overflow-hidden">
        <KineticGridBackdrop tone="dark" />
        <MercuryAurora tone="dark" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
          <nav
            aria-label={pick('Fil d’Ariane', 'Breadcrumb')}
            className="flex items-center gap-1.5 text-[11.5px] text-[#B8C3C8] mb-5"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {pick('Accueil', 'Home')}
            </button>
            <ChevronRight className="w-3 h-3 text-white/40" aria-hidden="true" />
            <span className="text-white font-medium">{workshopContent.hero.title}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Column: Editorial Thesis + 60%-to-100% Transformation Module + Speaker Signature */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-medium text-[#93C5FD]">
                  <span>{pick('Workshop Pratique', 'Hands-On Workshop')}</span>
                  <span aria-hidden="true" className="text-white/35">·</span>
                  <span>{pick('180 min en direct', '180 min Live')}</span>
                  <span aria-hidden="true" className="text-white/35">·</span>
                  <span className="text-[#5EEAD4]">
                    {pick('5 frameworks inclus', '5 executive frameworks')}
                  </span>
                </div>

                <h1
                  className="font-display font-semibold text-white leading-[1.06] tracking-[-0.025em] text-balance"
                  style={{ fontSize: 'clamp(1.65rem, 2.75vw, 2.25rem)' }}
                >
                  The 60% to Market-Ready{' '}
                  <span className="block text-[#5EEAD4] mt-0.5">
                    {pick(
                      'Ne repartez plus de zéro au Canada.',
                      'Stop starting over from scratch in Canada.',
                    )}
                  </span>
                </h1>

                <p className="text-[13px] sm:text-[14px] text-[#B8C3C8] leading-relaxed max-w-xl">
                  {pick(
                    'En 3 heures concrètes sur votre propre dossier : transformez 60 % de votre parcours actuel en postes cibles qualifiés et repartez avec votre feuille de route 30/60/90 jours.',
                    'In 3 practical hours live on your own file: convert 60% of your existing seniority into high-fit Canadian target roles and leave with a 30/60/90-day roadmap.',
                  )}
                </p>
              </div>

              {/* Single Unified 60% -> 100% Market-Ready Progress Module */}
              <div className="rounded-xl bg-[#142126] border border-white/14 p-4 space-y-3.5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11.5px] tabular-nums">
                    <span className="font-semibold text-[#93C5FD]">
                      {pick('60 % Acquis internationaux', '60% Existing Track Record')}
                    </span>
                    <span className="font-semibold text-[#5EEAD4]">
                      {pick('+40 % Écarts ciblés → 100 % Market-Ready', '+40% Targeted Gaps → 100% Ready')}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden flex">
                    <div className="h-full w-3/5 bg-[#1D4ED8]" />
                    <div className="h-full w-2/5 bg-[#5EEAD4]" />
                  </div>
                </div>

                <dl className="grid grid-cols-3 gap-3 pt-3 border-t border-white/12">
                  <div>
                    <dt className="text-[11px] text-[#B8C3C8]">
                      {pick('Étape 01', 'Stage 01')}
                    </dt>
                    <dd className="text-[12.5px] font-bold text-white mt-0.5">
                      Target Role Profile
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#B8C3C8]">
                      {pick('Étape 02', 'Stage 02')}
                    </dt>
                    <dd className="text-[12.5px] font-bold text-[#93C5FD] mt-0.5">
                      Skills Gap Matrix
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#B8C3C8]">
                      {pick('Étape 03', 'Stage 03')}
                    </dt>
                    <dd className="text-[12.5px] font-bold text-[#5EEAD4] mt-0.5">
                      Roadmap 30/60/90
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Clean Speaker Authority Signature */}
              <div className="pt-3.5 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AzizAvatar size="sm" surface="dark" />
                  <div className="leading-tight">
                    <p className="text-[12.5px] font-semibold text-white">Aziz Chafi</p>
                    <p className="text-[11px] text-[#B8C3C8]">
                      {pick(
                        '15+ ans · Ingénieur & MBA · Oracle · Salesforce · Nielsen',
                        '15+ yrs · Engineer & MBA · Oracle · Salesforce · Nielsen',
                      )}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#5EEAD4] tabular-nums">
                  100K–250K+ CAD
                </span>
              </div>
            </div>

            {/* Right Column: Elevated Workbook & Live Lab Conversion Card */}
            <FadeLift delay={0.05} className="lg:col-span-5 flex">
              <div className="w-full rounded-xl bg-white text-[#0D171A] overflow-hidden mercury-shadow flex flex-col">
                <div className="relative h-28 sm:h-32 bg-[#0D171A] overflow-hidden shrink-0">
                  {heroImgFailed ? (
                    <div className="w-full h-full bg-gradient-to-br from-[#0D171A] via-[#142126] to-[#0F766E]/35 flex items-center justify-center">
                      <span className="font-display text-sm font-semibold text-white/90">
                        Workshop 60% to Market-Ready
                      </span>
                    </div>
                  ) : (
                    <img
                      src={PRODUCT_IMAGES.workshop}
                      alt={pick('Aperçu Workshop 60% to Market-Ready Workbook', '60% to Market-Ready Workshop Workbook preview')}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0D171A]/90 via-[#0D171A]/35 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5 flex items-center justify-between text-white">
                    <span className="text-[11px] font-semibold text-[#5EEAD4]">
                      7 Modules · 6 Exercices
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90">
                      <Video className="w-3 h-3 text-[#93C5FD]" aria-hidden="true" />
                      <span>Google Meet</span>
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="font-semibold text-[#1D4ED8]">
                        {pick('Session Live · 180 min', 'Live Session · 180 min')}
                      </span>
                      <span className="font-semibold text-[#3F4A50] tabular-nums">
                        {pick('4,9/5 (350+ pros)', '4.9/5 (350+ pros)')}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-[#E2E5E9]">
                      <div>
                        <p className="text-2xl font-bold text-[#0D171A] tabular-nums">
                          {priceDisplay}
                        </p>
                        <p className="text-[11px] text-[#5C676E] mt-0.5">
                          {pick(
                            'Paiement unique · 5 frameworks inclus',
                            'One-time payment · 5 frameworks included',
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-[11px] font-bold ${
                            isClosed ? 'text-[#1D4ED8]' : 'text-[#0F766E]'
                          }`}
                        >
                          {isClosed
                            ? pick('Liste VIP ouverte', 'VIP Waitlist Open')
                            : pick('Inscriptions ouvertes', 'Enrollment Open')}
                        </p>
                        <p className="text-[11px] text-[#5C676E]">
                          {siteConfig.workshop.timezone}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-1.5 text-[11.5px] text-[#3F4A50]">
                      {pick(
                        [
                          '7 modules en direct (180 min) + 6 exercices sur votre CV',
                          'Target Role, Skills Matrix, Gap Assessment & Roadmap 30/60/90',
                          'Q&A stratégique en direct avec Aziz Chafi',
                        ],
                        [
                          '7 live modules (180 min) + 6 hands-on exercises on your resume',
                          'Target Role, Skills Matrix, Gap Assessment & 30/60/90 Roadmap',
                          'Live strategic Q&A with Aziz Chafi',
                        ],
                      ).map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {isClosed ? (
                    <div className="space-y-2.5 pt-1">
                      <div className="p-2.5 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9] text-[11.5px] text-[#0D171A] flex items-start gap-2">
                        <Lock className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          {pick(
                            'Places fermées pour cette cohorte. Recevez l’accès prioritaire dès la réouverture.',
                            'Seats are closed for this cohort. Get notified first when enrollment reopens.',
                          )}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenWorkshopWaitlist}
                        className="w-full py-2.5 px-4 rounded-full bg-[#0D171A] text-white text-[12.5px] font-semibold hover:bg-[#1D4ED8] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{pick('Être averti en priorité', 'Get Priority Access')}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAddWorkshopToCart}
                      className="w-full py-2.5 px-4 rounded-full bg-[#1D4ED8] text-white text-[12.5px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {pick('Réserver ma place', 'Reserve my seat')} · {priceDisplay}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </FadeLift>
          </div>
        </div>
      </section>

      <ScrollVelocityRibbon items={ribbonItems} tone="dark" />

      {/* 2. POSITIONING DIAGNOSTIC CAROUSEL */}
      <section className="py-9 lg:py-11 bg-[#F2F3F5] border-b border-[#E2E5E9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-5">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A] max-w-xl">
              {pick(
                'Votre expérience vaut plus que les postes que vous visez aujourd’hui.',
                'Your experience is worth far more than the roles you are targeting today.',
              )}
            </h2>

            <div className="flex items-center gap-1.5 self-start md:self-auto">
              <button
                type="button"
                aria-pressed={posPaused}
                onClick={() => setPosPaused((p) => !p)}
                aria-label={
                  posPaused
                    ? pick('Reprendre les diagnostics', 'Resume positioning carousel')
                    : pick('Mettre en pause les diagnostics', 'Pause positioning carousel')
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E2E5E9] text-[11.5px] font-medium text-[#0D171A] hover:border-[#1D4ED8] transition-colors cursor-pointer"
              >
                {posPaused ? (
                  <>
                    <Play className="w-3 h-3" aria-hidden="true" />
                    <span>{pick('Lire', 'Play')}</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3 h-3" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </button>
              <button
                type="button"
                aria-label={pick('Blocage précédent', 'Previous blocker')}
                onClick={() =>
                  setActivePosSlide((prev) => (prev - 1 + positioningCount) % positioningCount)
                }
                className="w-7 h-7 rounded-full bg-white border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={pick('Blocage suivant', 'Next blocker')}
                onClick={() => setActivePosSlide((prev) => (prev + 1) % positioningCount)}
                className="w-7 h-7 rounded-full bg-white border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Reveal>

          <div className="rounded-xl bg-[#0D171A] text-white p-4 sm:p-6 mercury-shadow space-y-4 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${lang}-${currentProblem}`}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
              >
                <div className="lg:col-span-5 space-y-1.5">
                  <p className="text-[11.5px] font-semibold text-[#93C5FD]">
                    {pick('Frein bloquant votre salaire', 'Bottleneck capping your offer')}
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-white leading-tight">
                    {currentProblem}
                  </h3>
                  <p className="text-[12.5px] text-[#B8C3C8] leading-relaxed">
                    {currentProblemDetails.diagnostic}
                  </p>
                </div>

                <div className="lg:col-span-7 rounded-xl bg-white text-[#0D171A] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-semibold text-[#0F766E]">
                      {pick('Solution Workshop', 'Workshop Solution')} ·{' '}
                      {currentProblemDetails.metric}
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="text-[12.5px] font-medium text-[#0D171A] leading-relaxed">
                    {currentProblemDetails.unlock}
                  </p>
                  <div className="pt-2.5 border-t border-[#E2E5E9] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <span className="text-[11.5px] text-[#3F4A50]">
                      {pick(
                        'Réglé en direct sur votre dossier dès la session.',
                        'Solved live on your profile during the session.',
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={isClosed ? onOpenWorkshopWaitlist : handleAddWorkshopToCart}
                      className="px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-[11.5px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isClosed ? (
                        <Bell className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>
                        {isClosed
                          ? pick('Être averti en priorité', 'Get Priority Access')
                          : pick(
                              `Débloquer mon profil · ${priceDisplay}`,
                              `Unlock my profile · ${priceDisplay}`,
                            )}
                      </span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 pt-3 border-t border-white/12">
              {workshopContent.positioning.problems.map((problem, idx) => (
                <button
                  key={problem}
                  type="button"
                  onClick={() => setActivePosSlide(idx)}
                  className={`text-left px-2.5 py-1.5 rounded-lg border text-[11.5px] transition-colors truncate cursor-pointer ${
                    activePosSlide === idx
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white font-semibold'
                      : 'bg-white/[0.04] border-white/12 text-[#B8C3C8] hover:border-white/30 hover:text-white'
                  }`}
                >
                  {problem}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. LA MÉTHODE 60 % */}
      <section className="py-9 lg:py-11 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-5">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A]">
            {workshopContent.method60.title}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {workshopContent.method60.steps.map((step, idx) => {
              const isOpen = expandedMethodStep === idx;
              return (
                <div
                  key={step.number}
                  className={`rounded-xl border transition-colors overflow-hidden ${
                    isOpen
                      ? 'bg-[#0D171A] text-white border-[#0D171A]'
                      : 'bg-white text-[#0D171A] border-[#E2E5E9] hover:border-[#1D4ED8]'
                  }`}
                >
                  <h3 className="m-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setExpandedMethodStep((prev) => (prev === idx ? null : idx))
                      }
                      className="w-full text-left px-4 py-3 flex items-center justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`text-[12px] font-bold tabular-nums shrink-0 ${
                            isOpen ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                          }`}
                        >
                          {step.number}.
                        </span>
                        <span className="text-[13px] font-semibold leading-snug">
                          {step.title}
                        </span>
                      </div>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#93C5FD]' : 'text-[#5C676E]'
                        }`}
                      />
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`method-step-${step.number}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-3.5 pt-2 pl-9 border-t border-white/12">
                          <p className="text-[12px] text-[#B8C3C8] leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. BEFORE / AFTER OUTCOMES CAROUSEL */}
      <section className="py-9 lg:py-11 bg-[#F2F3F5] border-y border-[#E2E5E9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A]">
              {workshopContent.learningOutcomes.title}
            </h2>

            <div className="flex items-center gap-1.5 self-start md:self-auto">
              <button
                type="button"
                aria-pressed={outcomePaused}
                onClick={() => setOutcomePaused((p) => !p)}
                aria-label={
                  outcomePaused
                    ? pick('Reprendre les résultats', 'Resume outcomes carousel')
                    : pick('Mettre en pause les résultats', 'Pause outcomes carousel')
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E2E5E9] text-[11.5px] font-medium text-[#0D171A] hover:border-[#1D4ED8] transition-colors cursor-pointer"
              >
                {outcomePaused ? (
                  <>
                    <Play className="w-3 h-3" aria-hidden="true" />
                    <span>{pick('Lire', 'Play')}</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3 h-3" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </button>
              <button
                type="button"
                aria-label={pick('Transformation précédente', 'Previous outcome')}
                onClick={() =>
                  setActiveOutcomeSlide((prev) => (prev - 1 + outcomeCount) % outcomeCount)
                }
                className="w-7 h-7 rounded-full bg-white border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={pick('Transformation suivante', 'Next outcome')}
                onClick={() => setActiveOutcomeSlide((prev) => (prev + 1) % outcomeCount)}
                className="w-7 h-7 rounded-full bg-white border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#E2E5E9] p-4 sm:p-5 mercury-subtle-shadow space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`outcome-${activeOutcomeSlide}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center"
              >
                <div className="md:col-span-5 rounded-lg bg-[#FFF5F5] border border-[#FECDD3] p-4 space-y-0.5">
                  <p className="text-[11px] font-semibold text-[#BE123C]">
                    {pick('Situation actuelle', 'Before Workshop')}
                  </p>
                  <p className="font-display text-base font-semibold text-[#0D171A] line-through decoration-[#BE123C]/50">
                    {workshopContent.learningOutcomes.before[activeOutcomeSlide]}
                  </p>
                </div>

                <div className="md:col-span-1 flex justify-center">
                  <div className="w-7 h-7 rounded-full bg-[#0D171A] text-white flex items-center justify-center shrink-0">
                    <ArrowRight
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-[#5EEAD4] rotate-90 md:rotate-0"
                    />
                  </div>
                </div>

                <div className="md:col-span-5 rounded-lg bg-[#0D171A] text-white p-4 space-y-0.5">
                  <p className="text-[11px] font-semibold text-[#5EEAD4]">
                    {pick('Après le Workshop', 'After Workshop')}
                  </p>
                  <p className="font-display text-base font-semibold text-white">
                    {workshopContent.learningOutcomes.after[activeOutcomeSlide]}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-[#E2E5E9]">
              <div className="flex items-center gap-1.5">
                {workshopContent.learningOutcomes.after.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={`${pick('Transformation', 'Outcome')}: ${label}`}
                    onClick={() => setActiveOutcomeSlide(idx)}
                    className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                      activeOutcomeSlide === idx
                        ? 'w-6 bg-[#1D4ED8]'
                        : 'w-2.5 bg-[#D1D5DB] hover:bg-[#93C5FD]'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={isClosed ? onOpenWorkshopWaitlist : handleAddWorkshopToCart}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#0D171A] text-white text-[12px] font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {isClosed
                    ? pick('Être averti en priorité', 'Get Priority Access')
                    : pick(
                        `Obtenir ces livrables · ${priceDisplay}`,
                        `Get these deliverables · ${priceDisplay}`,
                      )}
                </span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 180-MIN CURRICULUM & 5 FRAMEWORKS */}
      <section className="py-9 lg:py-12 bg-[#0D171A] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
              {workshopContent.curriculum.title}
            </h2>
            <span className="text-[11.5px] font-medium text-[#B8C3C8] shrink-0">
              {pick(
                '7 modules · 180 min · 5 frameworks prêts à l’emploi',
                '7 modules · 180 min · 5 ready-to-use frameworks',
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-5 space-y-1.5">
              {workshopContent.curriculum.modules.map((mod, idx) => {
                const isActive = activeModule === idx;
                const isMobileExpanded = mobileModuleOpen === idx;
                return (
                  <div
                    key={mod.number}
                    className={`rounded-lg border transition-colors overflow-hidden ${
                      isActive
                        ? 'bg-white text-[#0D171A] border-white'
                        : 'bg-[#142126] text-white border-white/12 hover:border-[#93C5FD]/60'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isMobileExpanded}
                      onClick={() => {
                        setActiveModule(idx);
                        setMobileModuleOpen((prev) => (prev === idx ? null : idx));
                      }}
                      className="w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-[11.5px] font-bold tabular-nums shrink-0 ${
                            isActive ? 'text-[#1D4ED8]' : 'text-[#93C5FD]'
                          }`}
                        >
                          {mod.number}
                        </span>
                        <span className="text-[12.5px] font-semibold truncate">{mod.title}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`text-[11px] tabular-nums ${
                            isActive ? 'text-[#3F4A50]' : 'text-[#B8C3C8]'
                          }`}
                        >
                          {mod.minutes}m
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 lg:hidden transition-transform duration-200 ${
                            isMobileExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isMobileExpanded && (
                        <motion.div
                          key={`mobile-module-${mod.number}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                          className="lg:hidden overflow-hidden bg-[#142126] text-white border-t border-white/12"
                        >
                          <div className="p-3 space-y-2">
                            <p className="text-[12px] text-[#B8C3C8] leading-relaxed">
                              {mod.description}
                            </p>
                            <div className="pt-1.5 border-t border-white/12 flex items-center justify-between gap-2 text-[11.5px]">
                              <span className="text-[#5EEAD4] truncate">
                                {pick('Exercice', 'Exercise')}: {mod.exercise}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="hidden lg:flex lg:col-span-7 rounded-xl bg-[#142126] border border-white/12 p-5 flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${lang}-${currentModule.number}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="font-semibold text-[#93C5FD]">
                      Module {currentModule.number}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#B8C3C8] tabular-nums">
                      <Clock className="w-3 h-3 text-[#93C5FD]" aria-hidden="true" />
                      <span>{currentModule.duration}</span>
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-white">
                    {currentModule.title}
                  </h3>
                  <p className="text-[12.5px] text-[#B8C3C8] leading-relaxed">
                    {currentModule.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="pt-3.5 mt-4 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11.5px] text-[#5EEAD4]">
                  <Target className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {pick('Exercice', 'Exercise')}: {currentModule.exercise}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={isClosed ? onOpenWorkshopWaitlist : handleAddWorkshopToCart}
                  className="px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isClosed ? pick('Liste VIP', 'VIP List') : priceDisplay}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/12 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {workshopContent.frameworks.items.map((fw) => (
              <div
                key={fw.number}
                className="p-3 rounded-lg bg-[#142126] border border-white/12 space-y-1"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#93C5FD]">
                  <span>{fw.number}</span>
                  <Layers className="w-3 h-3" aria-hidden="true" />
                </div>
                <p className="text-[11.5px] font-semibold text-white leading-snug">{fw.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS + FINAL BOOKING + FAQS */}
      <section className="py-9 lg:py-12 bg-[#F2F3F5] border-t border-[#E2E5E9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-9">
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A]">
                {workshopContent.testimonialsIntro.title}
              </h2>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-pressed={testimonialPaused}
                  onClick={() => setTestimonialPaused((p) => !p)}
                  aria-label={
                    testimonialPaused
                      ? pick('Reprendre les témoignages', 'Resume testimonial autoplay')
                      : pick('Mettre en pause les témoignages', 'Pause testimonial autoplay')
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E2E5E9] text-[11.5px] font-medium text-[#0D171A] hover:border-[#1D4ED8] transition-colors cursor-pointer"
                >
                  {testimonialPaused ? (
                    <>
                      <Play className="w-3 h-3" aria-hidden="true" />
                      <span>{pick('Lire', 'Play')}</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  aria-label={pick('Témoignage précédent', 'Previous testimonial')}
                  onClick={() =>
                    setActiveTestimonial(
                      (prev) => (prev - 1 + testimonialCount) % testimonialCount,
                    )
                  }
                  className="w-7 h-7 rounded-full bg-white border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={pick('Témoignage suivant', 'Next testimonial')}
                  onClick={() =>
                    setActiveTestimonial((prev) => (prev + 1) % testimonialCount)
                  }
                  className="w-7 h-7 rounded-full bg-white border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-white border border-[#E2E5E9] p-4 mercury-subtle-shadow overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${lang}-${currentTestimonial.id}`}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-[#0F766E] tabular-nums">
                      {currentTestimonial.compensation}
                    </span>
                    <span className="text-[11.5px] font-medium text-[#5C676E]">
                      {currentTestimonial.location}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#0D171A] leading-relaxed">
                    « {currentTestimonial.quote} »
                  </p>
                  <div className="pt-2 border-t border-[#E2E5E9] text-[11.5px] font-semibold text-[#0D171A]">
                    {currentTestimonial.name} ·{' '}
                    <span className="font-normal text-[#3F4A50]">
                      {currentTestimonial.role}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-1.5 mt-3">
                {sharedTestimonials.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-label={pick(
                      `Afficher le témoignage de ${t.name}`,
                      `Show testimonial from ${t.name}`,
                    )}
                    onClick={() => setActiveTestimonial(idx)}
                    className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                      activeTestimonial === idx
                        ? 'w-6 bg-[#1D4ED8]'
                        : 'w-2.5 bg-[#D1D5DB] hover:bg-[#93C5FD]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <Reveal className="rounded-xl bg-[#0D171A] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 mercury-shadow">
            <div className="lg:col-span-7 p-5 sm:p-7 space-y-3.5 border-b lg:border-b-0 lg:border-r border-white/12">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
                {workshopContent.booking.title}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px] text-[#B8C3C8]">
                {workshopContent.booking.included.slice(0, 6).map((item) => (
                  <div key={item} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 p-5 sm:p-7 bg-white text-[#0D171A] flex flex-col justify-between space-y-4">
              <div>
                <p className="text-[11.5px] font-semibold text-[#5C676E]">
                  {pick('Accès Workshop complet', 'Full Workshop Access')}
                </p>
                <p className="text-2xl font-bold text-[#0D171A] tabular-nums mt-0.5">
                  {priceDisplay}
                </p>
                <p className="text-[11.5px] text-[#3F4A50] mt-0.5">
                  {siteConfig.workshop.dateLabel}
                </p>
              </div>

              {isClosed ? (
                <button
                  type="button"
                  onClick={onOpenWorkshopWaitlist}
                  className="w-full py-2.5 px-4 rounded-full bg-[#0D171A] text-white text-[12.5px] font-semibold hover:bg-[#1D4ED8] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pick('Être averti en priorité', 'Get Priority Access')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAddWorkshopToCart}
                  className="w-full py-2.5 px-4 rounded-full bg-[#1D4ED8] text-white text-[12.5px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {pick('Réserver ma place', 'Reserve my seat')} · {priceDisplay}
                  </span>
                </button>
              )}

              <p className="flex items-center justify-between gap-2 text-[11.5px] text-[#5C676E] pt-2.5 border-t border-[#E2E5E9]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
                  <span>{pick('Paiement sécurisé', 'Secure checkout')}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Video className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Google Meet</span>
                </span>
              </p>
            </div>
          </Reveal>

          <div className="space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0D171A]">
              {pick('Questions fréquentes · Workshop', 'Frequently Asked Questions · Workshop')}
            </h2>
            <FaqAccordion items={workshopContent.faqs.slice(0, 5)} idPrefix="workshop-faq" />
          </div>
        </div>
      </section>

      {/* SLIM MOBILE STICKY BAR */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 h-12 bg-white/95 backdrop-blur-md border-t border-[#E2E5E9] px-3.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#0D171A] truncate">
            Workshop 60% Market-Ready
          </p>
          <p className="text-[12.5px] font-bold text-[#1D4ED8] tabular-nums leading-tight">
            {priceDisplay}
          </p>
        </div>
        <button
          type="button"
          onClick={isClosed ? onOpenWorkshopWaitlist : handleAddWorkshopToCart}
          className="px-3.5 py-1.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isClosed ? (
            <>
              <Bell className="w-3 h-3" aria-hidden="true" />
              <span>{pick('Liste VIP', 'VIP List')}</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3 h-3" aria-hidden="true" />
              <span>{pick('Réserver', 'Reserve')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
