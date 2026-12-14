import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Video,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PlacementItem } from '../data/siteContent';
import { getLocalizedSiteData } from '../data/siteContentEn';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AzizEditorialPortrait } from '../components/AzizPortrait';
import { FaqAccordion } from '../components/FaqAccordion';
import { PRODUCT_IMAGES, type CartItem } from '../components/CartDrawer';
import {
  AnimatedMetric,
  EDITORIAL_EASE,
  KineticGridBackdrop,
  MercuryAurora,
  Reveal,
  ScrollVelocityRibbon,
} from '../components/MotionPrimitives';
import type { AppRoute } from '../App';

interface HomePageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenConsultation: (options?: {
    note?: string;
    email?: string;
    paymentMethod?: 'card' | 'interac' | 'calendar';
  }) => void;
  onAddToCart: (item: CartItem, openDrawer?: boolean) => void;
}

type CategoryFilter = 'all' | PlacementItem['category'];

export function HomePage({
  onNavigate,
  onOpenConsultation,
  onAddToCart,
}: HomePageProps) {
  const { platformSettings } = useAuth();
  const { lang, pick } = useLanguage();
  const { siteConfig, sharedTestimonials, homeContent } = getLocalizedSiteData(lang);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [consultScope, setConsultScope] = useState<'rp_carriere' | 'carriere'>(
    'rp_carriere',
  );
  const [heroTierIdx, setHeroTierIdx] = useState<number>(1);
  const [selectedPackIdx, setSelectedPackIdx] = useState<number>(1);

  const topBuyingFaqs = homeContent.faqs.filter((_, idx) =>
    [0, 2, 4, 6, 10].includes(idx),
  );

  const heroSalaryTiers = [
    {
      id: '115k',
      label: '100K – 130K',
      sampleSalary: pick('115K CAD / an', '$115K CAD / yr'),
      sampleRole: pick(
        'Project Manager · Signé avant arrivée',
        'Project Manager · Signed before arrival',
      ),
      readiness: 84,
      timeline: pick('8–10 semaines', '8–10 weeks'),
    },
    {
      id: '165k',
      label: '130K – 180K',
      sampleSalary: pick('180K CAD / an', '$180K CAD / yr'),
      sampleRole: 'Management Consultant · Accenture',
      readiness: 92,
      timeline: pick('10–12 semaines', '10–12 weeks'),
    },
    {
      id: '250k',
      label: '180K – 250K+',
      sampleSalary: pick('250K+ CAD / an', '$250K+ CAD / yr'),
      sampleRole: pick('Directeur Cybersécurité · IBM', 'Director of Cybersecurity · IBM'),
      readiness: 96,
      timeline: pick('12 semaines', '12 weeks'),
    },
  ] as const;

  const filteredPlacements =
    selectedCategory === 'all'
      ? homeContent.placements.items.slice(0, 6)
      : homeContent.placements.items.filter(
          (item) => item.category === selectedCategory,
        );

  const categories: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: pick('Tous', 'All') },
    { id: 'Tech & Produit', label: pick('Tech & Produit', 'Tech & Product') },
    { id: 'Conseil & Finance', label: pick('Conseil & Finance', 'Consulting & Finance') },
    { id: 'Opérations & RH', label: pick('Opérations & RH', 'Operations & HR') },
  ];

  const activePack =
    homeContent.packs.items[selectedPackIdx] ?? homeContent.packs.items[1];
  const activeHeroTier = heroSalaryTiers[heroTierIdx] ?? heroSalaryTiers[1];

  const masterclassDateDisplay =
    lang === 'en' && platformSettings.masterclassDateLabel.includes('décembre')
      ? siteConfig.masterclass.dateLabel
      : platformSettings.masterclassDateLabel;

  const handleAddConsultationToBag = (customLabel?: string) => {
    onAddToCart(
      {
        id: 'consultation',
        title: pick('Consultation Stratégique 1-on-1', '1-on-1 Strategic Consultation'),
        subtitle: pick(
          '1 heure avec Aziz Chafi · Google Meet',
          '1 hour with Aziz Chafi · Google Meet',
        ),
        priceCad: platformSettings.consultationPriceCad,
        image: PRODUCT_IMAGES.consultation,
        variantLabel:
          customLabel ||
          (consultScope === 'rp_carriere'
            ? pick('RP + Carrière', 'PR + Career')
            : pick('Coaching de carrière seul', 'Career coaching only')),
        projectScope: consultScope,
      },
      true,
    );
  };

  const handleAddWorkshopToBag = () => {
    onAddToCart(
      {
        id: 'workshop',
        title: 'The 60% to Market-Ready Experience',
        subtitle: pick(
          '180 min en direct · 5 frameworks inclus',
          '180 min live · 5 frameworks included',
        ),
        priceCad: platformSettings.workshopPriceCad,
        image: PRODUCT_IMAGES.workshop,
        variantLabel: pick('Session complète', 'Full session'),
      },
      true,
    );
  };

  const ribbonItems = [
    'IBM · 250K+ CAD',
    'Accenture · 180K CAD',
    'Deloitte · 145K CAD',
    'Salesforce · 135K CAD',
    'Shopify · 125K CAD',
    'TELUS · 118K CAD',
    'Hydro-Québec · 112K CAD',
    'ArcelorMittal · 110K CAD',
  ];

  return (
    <div className="bg-[#FAFAF8] text-[#0D171A]">
      {/* 1. COMPACT ARCHITECTURAL HERO */}
      <section className="-mt-12 pt-18 pb-10 lg:pt-20 lg:pb-12 relative bg-[#0D171A] text-white overflow-hidden">
        <KineticGridBackdrop tone="dark" />
        <MercuryAurora tone="dark" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="max-w-3xl space-y-3">
            <h1
              className="font-display font-semibold tracking-[-0.028em] leading-[1.06] text-white"
              style={{ fontSize: 'clamp(1.65rem, 2.75vw, 2.25rem)' }}
            >
              {pick('+100K après la RP.', '+100K after PR.')}{' '}
              <span className="block text-[#93C5FD] mt-0.5">
                {pick(
                  'De l’attente à une offre canadienne.',
                  'From waiting to a signed Canadian offer.',
                )}
              </span>
            </h1>

            <p className="text-[13px] sm:text-[14px] text-[#B8C3C8] leading-relaxed max-w-xl">
              {pick(
                'Un système exécuté aux standards canadiens pour sécuriser un poste entre 100K et 250K+ CAD avant ou après votre arrivée.',
                'An execution system built to Canadian corporate standards to land $100K to $250K+ CAD roles before or after landing.',
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleAddConsultationToBag()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-[12.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap mercury-pill-shadow cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {pick(
                  `Réserver la Consultation · ${platformSettings.consultationPriceCad} $ CAD`,
                  `Book Consultation · $${platformSettings.consultationPriceCad} CAD`,
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('catalogue');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-white hover:text-[#93C5FD] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{pick('Explorer les 3 programmes', 'Explore all 3 programs')}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="pt-5 border-t border-white/12 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11.5px] text-[#B8C3C8]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
              <span>
                {pick(
                  '150 $ CAD déduits sur un pack RP + Carrière',
                  '$150 CAD credited toward PR + Career packages',
                )}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" aria-hidden="true" />
              <span>{pick('Google Meet en direct', 'Live via Google Meet')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" aria-hidden="true" />
              <span>
                {pick('350+ professionnels placés (100K–250K+ CAD)', '350+ professionals placed ($100K–$250K+ CAD)')}
              </span>
            </span>
          </div>
        </div>
      </section>

      <ScrollVelocityRibbon items={ribbonItems} tone="dark" />

      {/* 2. COMPACT +100K TRAJECTORY SIMULATOR WORKBENCH */}
      <section className="py-9 lg:py-12 bg-[#FAFAF8] border-b border-[#E2E5E9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#0D171A] max-w-xl">
              {pick(
                'Simulez votre trajectoire salariale au Canada.',
                'Model your Canadian compensation trajectory.',
              )}
            </h2>
            <p className="text-[12px] text-[#5C676E]">
              {pick(
                'Basé sur 350+ placements exécutés · 15+ ans Salesforce, Oracle & Nielsen',
                'Grounded in 350+ placements · 15+ yrs Salesforce, Oracle & Nielsen',
              )}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#E2E5E9] mercury-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 p-4 sm:p-6 space-y-4 border-b lg:border-b-0 lg:border-r border-[#E2E5E9]">
              <fieldset className="space-y-1.5">
                <legend className="text-[11.5px] font-semibold text-[#0D171A]">
                  {pick('Volet d’accompagnement', 'Advisory track')}
                </legend>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F2F3F5] border border-[#E2E5E9]">
                  <button
                    type="button"
                    aria-pressed={consultScope === 'rp_carriere'}
                    onClick={() => setConsultScope('rp_carriere')}
                    className={`py-2 px-3 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${
                      consultScope === 'rp_carriere'
                        ? 'bg-white text-[#0D171A] mercury-subtle-shadow'
                        : 'text-[#3F4A50] hover:text-[#0D171A]'
                    }`}
                  >
                    {pick('RP + Carrière', 'PR + Career')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={consultScope === 'carriere'}
                    onClick={() => setConsultScope('carriere')}
                    className={`py-2 px-3 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${
                      consultScope === 'carriere'
                        ? 'bg-white text-[#0D171A] mercury-subtle-shadow'
                        : 'text-[#3F4A50] hover:text-[#0D171A]'
                    }`}
                  >
                    {pick('Carrière seule', 'Career Only')}
                  </button>
                </div>
              </fieldset>

              <fieldset className="space-y-1.5">
                <legend className="text-[11.5px] font-semibold text-[#0D171A]">
                  {pick('Fourchette salariale cible', 'Target compensation bracket')}
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {heroSalaryTiers.map((tier, idx) => {
                    const active = heroTierIdx === idx;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setHeroTierIdx(idx)}
                        className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0D171A] text-white border-[#0D171A]'
                            : 'bg-[#F2F3F5] text-[#0D171A] border-[#E2E5E9] hover:border-[#1D4ED8]'
                        }`}
                      >
                        <p
                          className={`text-[12px] font-bold tabular-nums ${
                            active ? 'text-[#93C5FD]' : 'text-[#0D171A]'
                          }`}
                        >
                          {tier.label}
                        </p>
                        <p className="text-[11px] opacity-85 mt-0.5">
                          {pick('CAD / an', 'CAD / yr')}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-semibold text-[#0D171A]">
                    {pick('Consultation 1-on-1 · 60 min', '1-on-1 Consultation · 60 min')}
                  </p>
                  <p className="text-[11.5px] text-[#0F766E] font-medium">
                    {pick(
                      '150 $ CAD déduits sur un pack RP + Carrière',
                      '$150 CAD credited toward a PR + Career package',
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddConsultationToBag()}
                  className="px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {pick('Réserver', 'Book')} ·{' '}
                    {pick(
                      `${platformSettings.consultationPriceCad} $ CAD`,
                      `$${platformSettings.consultationPriceCad} CAD`,
                    )}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 p-4 sm:p-6 bg-[#F2F3F5] flex flex-col justify-between gap-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${lang}-${activeHeroTier.id}-${consultScope}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
                    <div>
                      <p className="text-[11.5px] font-medium text-[#5C676E]">
                        {pick('Résultat client vérifié · ', 'Verified client outcome · ')}
                        {consultScope === 'rp_carriere'
                          ? pick('RP + Carrière', 'PR + Career Track')
                          : pick('Carrière Élite', 'Elite Career Track')}
                      </p>
                      <p className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A] tabular-nums mt-0.5">
                        {activeHeroTier.sampleSalary}
                      </p>
                      <p className="text-[12.5px] font-semibold text-[#1D4ED8] mt-0.5">
                        {activeHeroTier.sampleRole}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-[11.5px] text-[#5C676E]">
                        {pick('Horizon ciblé', 'Target timeline')}
                      </p>
                      <p className="text-[15px] font-bold text-[#0F766E] tabular-nums mt-0.5">
                        {activeHeroTier.timeline}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-[#E2E5E9]">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#3F4A50] font-medium">
                        {pick('Indice Market-Ready visé', 'Target Market-Ready Index')}
                      </span>
                      <span className="font-bold text-[#0D171A] tabular-nums">
                        {activeHeroTier.readiness}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#E2E5E9] rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${activeHeroTier.readiness}%` }}
                        transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                        className="h-full bg-[#1D4ED8] rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <p className="text-[11.5px] text-[#5C676E]">
                {pick(
                  'Chaque dossier démarre par un audit individuel : CV ATS canadien, ciblage marché caché et plan RP.',
                  'Every track starts with an individual audit: Canadian ATS resume, hidden-market targeting, and PR roadmap.',
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMPACT CATALOGUE (#catalogue) */}
      <section id="catalogue" className="py-9 lg:py-12 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A] leading-tight">
              {pick(
                'Choisissez votre accélérateur +100K.',
                'Choose your +100K career accelerator.',
              )}
            </h2>
            <p className="text-[12px] text-[#5C676E] shrink-0">
              {pick(
                'Carte bancaire · Interac · Confirmation instantanée',
                'Credit Card · Interac · Instant confirmation',
              )}
            </p>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            {/* OFFER 1: CONSULTATION */}
            <Reveal className="flex">
              <article className="group w-full flex flex-col bg-white border border-[#E2E5E9] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 mercury-subtle-shadow">
                <div className="h-36 sm:h-40 bg-[#F2F3F5] overflow-hidden">
                  <img
                    src={PRODUCT_IMAGES.consultation}
                    alt={pick(
                      'Consultation Stratégique 1-on-1 avec Aziz Chafi',
                      '1-on-1 Strategic Consultation with Aziz Chafi',
                    )}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#5C676E]">
                      <span>{pick('Séance 1-on-1 · 60 min', '1-on-1 Session · 60 min')}</span>
                      <span className="font-semibold text-[#1D4ED8]">
                        {pick('Point de départ', 'Starting point')}
                      </span>
                    </div>
                    <h3 className="font-display text-base sm:text-[17px] font-semibold text-[#0D171A] leading-snug">
                      {pick(
                        'Consultation Stratégique Privée',
                        'Private Strategic Consultation',
                      )}
                    </h3>
                    <p className="text-[12.5px] text-[#3F4A50] leading-relaxed">
                      {pick(
                        'Audit CV ATS, plan d’action postes +100K et alignement RP avec Aziz Chafi en direct.',
                        'ATS resume audit, $100K+ role targeting plan, and PR alignment live with Aziz Chafi.',
                      )}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E2E5E9] space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-lg font-bold text-[#0D171A] tabular-nums">
                        {pick(
                          `${platformSettings.consultationPriceCad} $ CAD`,
                          `$${platformSettings.consultationPriceCad} CAD`,
                        )}
                      </span>
                      <span className="text-[11.5px] font-medium text-[#0F766E]">
                        {pick('Déduit sur un pack', 'Credited toward pack')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddConsultationToBag()}
                      className="w-full py-2.5 px-4 rounded-full text-[12.5px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{pick('Ajouter au panier', 'Add to bag')}</span>
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* OFFER 2: MASTERCLASS */}
            <Reveal delay={0.07} className="flex">
              <article className="group w-full flex flex-col bg-white border border-[#E2E5E9] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 mercury-subtle-shadow">
                <button
                  type="button"
                  onClick={() => onNavigate('masterclass')}
                  className="block w-full h-36 sm:h-40 bg-[#0D171A] overflow-hidden cursor-pointer text-left"
                >
                  <img
                    src={PRODUCT_IMAGES.masterclass}
                    alt={pick(
                      'Masterclass +100K Canadian : Le Blueprint',
                      '+100K Canadian Masterclass: The Blueprint',
                    )}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#5C676E]">
                      <span>Live 90 min · Google Meet</span>
                      <span className="font-semibold text-[#B45309] tabular-nums">
                        {pick(
                          `${platformSettings.masterclassSeatsLeft} places restantes`,
                          `${platformSettings.masterclassSeatsLeft} seats left`,
                        )}
                      </span>
                    </div>
                    <h3 className="font-display text-base sm:text-[17px] font-semibold text-[#0D171A] leading-snug">
                      {pick('Masterclass +100K Canadian', '+100K Canadian Masterclass')}
                    </h3>
                    <p className="text-[12.5px] text-[#3F4A50] leading-relaxed">
                      {pick(
                        'Les 5 piliers exacts pour décoder les recruteurs canadiens, ouvrir le marché caché et négocier +10K à +20K.',
                        'All 5 pillars to decode Canadian recruiters, tap the hidden market, and negotiate +$10K to +$20K higher.',
                      )}
                    </p>
                    <p className="text-[11.5px] font-medium text-[#5C676E]">
                      {pick('Prochaine date · ', 'Next session · ')}
                      {masterclassDateDisplay}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E2E5E9] space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-lg font-bold text-[#0D171A] tabular-nums">
                        {pick(
                          `${platformSettings.masterclassPriceCad} $ CAD`,
                          `$${platformSettings.masterclassPriceCad} CAD`,
                        )}
                      </span>
                      <span className="text-[11.5px] text-[#5C676E]">
                        {pick('Paiement unique', 'One-time payment')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('masterclass')}
                      className="w-full py-2.5 px-4 rounded-full text-[12.5px] font-semibold bg-[#0D171A] text-white hover:bg-[#1D4ED8] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span>{pick('Voir l’offre complète', 'View full blueprint')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* OFFER 3: WORKSHOP */}
            <Reveal delay={0.14} className="flex">
              <article className="group w-full flex flex-col bg-white border border-[#E2E5E9] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 mercury-subtle-shadow">
                <button
                  type="button"
                  onClick={() => onNavigate('workshop')}
                  className="block w-full h-36 sm:h-40 bg-[#F2F3F5] overflow-hidden cursor-pointer text-left"
                >
                  <img
                    src={PRODUCT_IMAGES.workshop}
                    alt="Workshop The 60% to Market-Ready Experience"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#5C676E]">
                      <span>Workshop · 180 min · 5 frameworks</span>
                      <span className="font-semibold text-[#0D171A]">
                        {platformSettings.workshopStatus === 'open'
                          ? pick('Ouvert', 'Open')
                          : pick('Liste VIP', 'VIP List')}
                      </span>
                    </div>
                    <h3 className="font-display text-base sm:text-[17px] font-semibold text-[#0D171A] leading-snug">
                      {siteConfig.workshop.title}
                    </h3>
                    <p className="text-[12.5px] text-[#3F4A50] leading-relaxed">
                      {pick(
                        '3 heures d’exécution en direct : 6 exercices, 5 frameworks exécutifs et votre feuille de route 30/60/90 jours.',
                        '3 hours of guided live execution: 6 exercises, 5 executive frameworks, and your 30/60/90-day career roadmap.',
                      )}
                    </p>
                    <p className="text-[11.5px] font-medium text-[#5C676E]">
                      {pick(
                        'Format intensif · Places strictement limitées',
                        'Intensive working session · Strictly limited seats',
                      )}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E2E5E9] space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-lg font-bold text-[#0D171A] tabular-nums">
                        ${platformSettings.workshopPriceCad} CAD
                      </span>
                      <span className="text-[11.5px] text-[#5C676E]">
                        {pick('Paiement unique', 'One-time payment')}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onNavigate('workshop')}
                        className="flex-1 py-2.5 px-4 rounded-full text-[12.5px] font-semibold bg-[#0D171A] text-white hover:bg-[#1D4ED8] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <span>{pick('Découvrir le Workshop', 'Explore Workshop')}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      {platformSettings.workshopStatus === 'open' && (
                        <button
                          type="button"
                          onClick={handleAddWorkshopToBag}
                          aria-label={pick('Ajouter le Workshop au panier', 'Add Workshop to bag')}
                          className="p-2.5 rounded-full border border-[#E2E5E9] bg-[#F2F3F5] text-[#0D171A] hover:border-[#1D4ED8] transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. VERIFIED SALARY BENCHMARKS STAGE */}
      <section className="py-9 lg:py-12 bg-[#0D171A] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-tight max-w-md">
              {pick(
                'Des offres signées entre 100K et 250K+ CAD.',
                'Signed offers spanning $100K to $250K+ CAD.',
              )}
            </h2>

            <div
              role="tablist"
              aria-label={pick('Filtrer par secteur', 'Filter placements by industry')}
              className="flex flex-wrap gap-1 p-1 rounded-lg bg-white/[0.06] border border-white/12 w-fit"
            >
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1.5 rounded-md text-[11.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-white text-[#0D171A]'
                      : 'text-[#B8C3C8] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredPlacements.map((item) => (
                <motion.div
                  key={`${item.company}-${item.role}`}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className="p-3.5 sm:p-4 rounded-xl bg-[#142126] border border-white/12 hover:border-[#93C5FD]/60 transition-colors flex flex-col justify-between gap-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11.5px] font-semibold text-[#B8C3C8]">
                      {item.company}
                    </span>
                    <span className="text-[13px] font-bold text-[#5EEAD4] tabular-nums whitespace-nowrap">
                      {item.salary}
                    </span>
                  </div>
                  <p className="font-display text-[14px] sm:text-[15px] font-semibold text-white leading-snug">
                    {item.role}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t border-white/12">
            {sharedTestimonials.map((t) => (
              <div key={t.id} className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-bold text-[#93C5FD] tabular-nums">
                    {t.compensation}
                  </span>
                  <span className="text-[#B8C3C8] text-[11px]">{t.location}</span>
                </div>
                <p className="text-[12.5px] text-[#F7F8F7] leading-relaxed">« {t.quote} »</p>
                <p className="text-[11.5px] text-[#B8C3C8]">
                  <span className="font-semibold text-white">{t.name}</span> · {t.role}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-5 border-t border-white/12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="grid grid-cols-3 gap-4 sm:gap-8">
              <div>
                <p className="text-[11.5px] text-[#B8C3C8]">
                  {pick('Coût sans plan', 'Cost of inaction')}
                </p>
                <p className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                  <AnimatedMetric value={40} suffix="K$+" />
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#B8C3C8]">
                  {pick('Temps perdu seul', 'Time lost solo')}
                </p>
                <p className="text-lg sm:text-xl font-bold text-white mt-0.5 tabular-nums">
                  {pick('2–3 ans', '2–3 yrs')}
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#93C5FD]">
                  {pick('Système Aziz', 'Aziz System')}
                </p>
                <p className="text-lg sm:text-xl font-bold text-[#93C5FD] mt-0.5 tabular-nums">
                  {pick('2–3 mois', '2–3 mos')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleAddConsultationToBag()}
              className="px-5 py-2.5 rounded-full bg-white text-[#0D171A] text-[12.5px] font-semibold hover:bg-[#93C5FD] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {pick(
                  `Éviter 2 ans d’essais · ${platformSettings.consultationPriceCad} $ CAD`,
                  `Skip 2 years of guesswork · $${platformSettings.consultationPriceCad} CAD`,
                )}
              </span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. ELITE ADVISORY PACKAGES CONFIGURATOR (#packs) */}
      <section id="packs" className="py-9 lg:py-12 bg-[#F2F3F5] border-y border-[#E2E5E9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A] max-w-xl">
              {pick(
                'Un accompagnement clé en main jusqu’à la signature.',
                'Turnkey executive advisory until your offer is signed.',
              )}
            </h2>
            <p className="text-[12px] font-medium text-[#3F4A50] shrink-0">
              {pick('Aziz Chafi · VP Carrière', 'Aziz Chafi · Career VP')} · Salesforce · Oracle
            </p>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              <div className="rounded-xl overflow-hidden border border-[#E2E5E9] bg-white h-44 sm:h-48 mercury-subtle-shadow">
                <img
                  src={PRODUCT_IMAGES.elitePack}
                  alt={pick(
                    'Coffret stratégie de carrière et packs d’accompagnement Aziz Chafi',
                    'Aziz Chafi career strategy and coaching packages',
                  )}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {homeContent.packs.items.map((pack, idx) => {
                  const active = selectedPackIdx === idx;
                  return (
                    <button
                      key={pack.number}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedPackIdx(idx)}
                      className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0D171A] text-white border-[#0D171A]'
                          : 'bg-white text-[#0D171A] border-[#E2E5E9] hover:border-[#1D4ED8]'
                      }`}
                    >
                      <p
                        className={`text-[11px] font-semibold ${
                          active ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                        }`}
                      >
                        {pack.code}
                      </p>
                      <p className="text-[11.5px] font-semibold mt-0.5 truncate">
                        {pack.number === '01'
                          ? pick('Positionnement', 'Positioning')
                          : pack.number === '02'
                            ? pick('Entretiens', 'Interviews')
                            : pick('Signature', 'Signed Offer')}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E5E9] p-5 sm:p-6 mercury-subtle-shadow flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${lang}-${activePack.number}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E5E9]">
                    <span className="text-[11.5px] font-semibold text-[#1D4ED8]">
                      {activePack.code}
                      {activePack.recommended
                        ? pick(' · Le plus choisi', ' · Most popular')
                        : ''}
                    </span>
                    <span className="text-[11.5px] text-[#5C676E]">
                      {pick('Objectif : ', 'Goal: ')}
                      {activePack.objective}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0D171A]">
                      {activePack.name}
                    </h3>
                    <p className="text-[12.5px] text-[#3F4A50] leading-relaxed">
                      {activePack.closing}
                    </p>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px] text-[#0D171A]">
                    {activePack.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div className="pt-4 mt-4 border-t border-[#E2E5E9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[11.5px] text-[#5C676E]">
                    {pick('Point d’entrée obligatoire', 'Required starting step')}
                  </p>
                  <p className="text-base font-bold text-[#0D171A] tabular-nums">
                    {pick(
                      `${platformSettings.consultationPriceCad} $ CAD `,
                      `$${platformSettings.consultationPriceCad} CAD `,
                    )}
                    <span className="text-[11.5px] font-medium text-[#0F766E]">
                      {pick('(100 % déduits du pack)', '(100% credited to pack)')}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleAddConsultationToBag(`${activePack.code} · ${activePack.name}`)
                  }
                  className="px-5 py-2.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {pick('Démarrer', 'Start')} {activePack.code}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. EXECUTIVE BIO (#aziz) */}
      <section id="aziz" className="py-9 lg:py-12 bg-[#FAFAF8] border-b border-[#E2E5E9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Reveal className="rounded-xl bg-[#0D171A] text-white p-5 sm:p-7 mercury-shadow grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 max-w-[230px] mx-auto w-full">
              <AzizEditorialPortrait
                surface="dark"
                aspectClass="aspect-[4/5]"
                subtitle={homeContent.executiveBio.role}
                caption="Salesforce · Oracle · Nielsen · Zoho"
              />
            </div>

            <div className="lg:col-span-8 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-tight">
                {homeContent.executiveBio.name} · {homeContent.executiveBio.role}
              </h2>

              <p className="text-[12.5px] sm:text-[13px] text-[#B8C3C8] leading-relaxed">
                {homeContent.executiveBio.background} {homeContent.executiveBio.approach}
              </p>

              <p className="text-[12px] font-medium text-[#93C5FD]">
                {homeContent.executiveBio.companies.join(' · ')}
              </p>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3.5 border-t border-white/12">
                {homeContent.executiveBio.impact.map((stat) => (
                  <div key={stat.value} className="space-y-0.5">
                    <dt className="text-[11.5px] text-[#B8C3C8]">{stat.label}</dt>
                    <dd className="text-base font-bold text-[#5EEAD4] tabular-nums">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    handleAddConsultationToBag(
                      pick(
                        'Consultation 1-on-1 avec Aziz Chafi',
                        '1-on-1 Consultation with Aziz Chafi',
                      ),
                    )
                  }
                  className="px-5 py-2.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#2563EB] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {pick(
                      `Consulter Aziz · ${platformSettings.consultationPriceCad} $ CAD`,
                      `Consult Aziz · $${platformSettings.consultationPriceCad} CAD`,
                    )}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('masterclass')}
                  className="px-5 py-2.5 rounded-full bg-white/10 text-white text-[12px] font-semibold hover:bg-white/20 border border-white/15 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {pick('Voir la Masterclass', 'Explore Masterclass')}
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. FAQ & CLOSING CTA */}
      <section className="py-9 lg:py-12 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-9">
          <div className="space-y-5">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A]">
                {pick(
                  'Questions essentielles avant de réserver.',
                  'Key answers before you book.',
                )}
              </h2>
              <button
                type="button"
                onClick={() => onOpenConsultation()}
                className="text-[12px] font-semibold text-[#1D4ED8] hover:text-[#0D171A] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <span>
                  {pick('Poser une question en séance', 'Ask a question live')}
                </span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </Reveal>

            <FaqAccordion items={topBuyingFaqs} idPrefix="home-faq" />
          </div>

          <Reveal>
            <div className="rounded-xl bg-[#0D171A] text-white p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 mercury-shadow">
              <div className="space-y-1 max-w-md">
                <h2 className="font-display text-lg sm:text-xl font-semibold text-white leading-tight">
                  {pick(
                    'Prêt à structurer votre carrière +100K au Canada ?',
                    'Ready to launch your $100K+ Canadian career?',
                  )}
                </h2>
                <p className="text-[12.5px] text-[#B8C3C8]">
                  {pick(
                    'Réservez votre consultation ou votre place Masterclass en moins de 60 secondes.',
                    'Book your Consultation or secure your Masterclass seat in under 60 seconds.',
                  )}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleAddConsultationToBag()}
                  className="px-4 py-2.5 rounded-full bg-white text-[#0D171A] text-[12px] font-semibold hover:bg-[#93C5FD] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Consultation ·{' '}
                    {pick(
                      `${platformSettings.consultationPriceCad} $ CAD`,
                      `$${platformSettings.consultationPriceCad} CAD`,
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('masterclass')}
                  className="px-4 py-2.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#2563EB] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Masterclass ·{' '}
                  {pick(
                    `${platformSettings.masterclassPriceCad} $ CAD`,
                    `$${platformSettings.masterclassPriceCad} CAD`,
                  )}
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
