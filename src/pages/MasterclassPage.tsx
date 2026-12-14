import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
  ShoppingBag,
  Video,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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

interface MasterclassPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenMasterclassBooking: () => void;
  onAddToCart: (item: CartItem, openDrawer?: boolean) => void;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
}

function getNextSessionTargetMs(targetIso: string): number {
  const configuredMs = new Date(targetIso).getTime();
  if (Number.isFinite(configuredMs) && configuredMs > Date.now()) {
    return configuredMs;
  }
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const candidateCurrent = Date.UTC(year, month, 18, 17, 0, 0);
  if (candidateCurrent > Date.now()) {
    return candidateCurrent;
  }
  return Date.UTC(year, month + 1, 18, 17, 0, 0);
}

function getCountdownParts(targetIso: string): CountdownParts {
  const targetMs = getNextSessionTargetMs(targetIso);
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, ended: diff <= 0 };
}

export function MasterclassPage({
  onNavigate,
  onOpenMasterclassBooking,
  onAddToCart,
}: MasterclassPageProps) {
  const { platformSettings } = useAuth();
  const { lang, pick } = useLanguage();
  const { siteConfig, sharedTestimonials, masterclassContent } =
    getLocalizedSiteData(lang);

  const [expandedPillar, setExpandedPillar] = useState<number | null>(0);
  const [selectedPillar, setSelectedPillar] = useState<number>(0);
  const [activeTestimonial, setActiveTestimonial] = useState<number>(0);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [testimonialPaused, setTestimonialPaused] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdownParts(siteConfig.masterclass.isoTarget),
  );

  const activeDesktopPillar =
    masterclassContent.program.modules[selectedPillar] ??
    masterclassContent.program.modules[0];
  const testimonialCount = sharedTestimonials.length;
  const currentTestimonial = sharedTestimonials[activeTestimonial];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(siteConfig.masterclass.isoTarget));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [siteConfig.masterclass.isoTarget]);

  useEffect(() => {
    if (testimonialPaused) return;
    const id = window.setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonialCount);
    }, 4200);
    return () => window.clearInterval(id);
  }, [testimonialPaused, testimonialCount]);

  const priceCad = platformSettings.masterclassPriceCad;
  const priceDisplay = pick(`${priceCad} $ CAD`, `$${priceCad} CAD`);
  const sessionDate =
    lang === 'en' && platformSettings.masterclassDateLabel.includes('décembre')
      ? siteConfig.masterclass.dateLabel
      : platformSettings.masterclassDateLabel || siteConfig.masterclass.dateLabel;

  const spotsLeft = Math.max(1, platformSettings.masterclassSeatsLeft || 20);
  const bookedPercent =
    spotsLeft <= 20 ? Math.min(96, Math.max(90, Math.round(((200 - spotsLeft) / 200) * 100))) : 90;

  const ribbonItems = pick(
    [
      'Blueprint +100K Canadian',
      '90 min en direct',
      'Codes ATS & Recruteurs',
      'Marché caché (50 %+ des postes)',
      'Négociation +10K à +20K CAD',
      'Google Meet',
      'Aziz Chafi',
    ],
    [
      '+100K Canadian Blueprint',
      '90 min Live',
      'ATS & Recruiter Codes',
      'Hidden Market (50%+ of roles)',
      '+$10K to +$20K Negotiation',
      'Google Meet',
      'Aziz Chafi',
    ],
  );

  const handleAddMasterclassToCart = () => {
    onAddToCart(
      {
        id: 'masterclass',
        title: pick('Masterclass +100K Canadian', '+100K Canadian Masterclass'),
        subtitle: sessionDate,
        priceCad,
        image: PRODUCT_IMAGES.masterclass,
        variantLabel: pick('90 min en direct · Google Meet', '90 min live · Google Meet'),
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
            <span className="text-white font-medium">
              {pick('Masterclass +100K Canadian', '+100K Canadian Masterclass')}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Column: Editorial Thesis + Live Cohort Countdown + Speaker Signature */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-medium text-[#93C5FD]">
                  <span>{pick('Masterclass Executive', 'Executive Masterclass')}</span>
                  <span aria-hidden="true" className="text-white/35">·</span>
                  <span>{pick('90 min en direct', '90 min Live')}</span>
                  <span aria-hidden="true" className="text-white/35">·</span>
                  <span className="text-[#5EEAD4]">
                    {pick(`${spotsLeft} places restantes`, `${spotsLeft} seats remaining`)}
                  </span>
                </div>

                <h1
                  className="font-display font-semibold text-white leading-[1.06] tracking-[-0.025em] text-balance"
                  style={{ fontSize: 'clamp(1.65rem, 2.75vw, 2.25rem)' }}
                >
                  {pick('Masterclass +100K Canadian.', '+100K Canadian Masterclass.')}{' '}
                  <span className="block text-[#93C5FD] mt-0.5">
                    {pick(
                      'Décodez le recrutement exécutif en 90 min.',
                      'Decode Canadian executive hiring in 90 min.',
                    )}
                  </span>
                </h1>

                <p className="text-[13px] sm:text-[14px] text-[#B8C3C8] leading-relaxed max-w-xl">
                  {pick(
                    'Maîtrisez les codes ATS, accédez au marché caché (50 %+ des postes) et négociez +10K à +20K CAD dès votre prochaine offre.',
                    'Master Canadian ATS screening, tap into the hidden market (50%+ of roles), and negotiate +$10K to +$20K on your next offer.',
                  )}
                </p>
              </div>

              {/* Single Unified Cohort & Countdown Module */}
              <div className="rounded-xl bg-[#142126] border border-white/14 p-4 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-medium text-[#93C5FD]">
                      {masterclassContent.hero.countdownLabel}
                    </p>
                    <p className="text-[13.5px] font-semibold text-white">{sessionDate}</p>
                    <div className="flex items-center gap-2 text-[11px] text-[#B8C3C8] pt-0.5">
                      <span className="tabular-nums">
                        {pick(`${bookedPercent}% réservé`, `${bookedPercent}% booked`)}
                      </span>
                      <span className="h-1 w-24 rounded-full bg-white/12 overflow-hidden inline-block align-middle">
                        <span
                          style={{ width: `${bookedPercent}%` }}
                          className="block h-full rounded-full bg-[#1D4ED8]"
                        />
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 shrink-0 sm:w-56">
                    {[
                      { value: countdown.days, label: pick('Jours', 'Days'), accent: false },
                      { value: countdown.hours, label: pick('Heures', 'Hrs'), accent: false },
                      { value: countdown.minutes, label: 'Min', accent: false },
                      { value: countdown.seconds, label: 'Sec', accent: true },
                    ].map((unit) => {
                      const formatted = String(unit.value).padStart(2, '0');
                      return (
                        <div
                          key={unit.label}
                          className={`rounded-lg border px-1.5 py-1.5 text-center ${
                            unit.accent
                              ? 'bg-[#1D4ED8]/20 border-[#93C5FD]/40'
                              : 'bg-[#0D171A] border-white/12'
                          }`}
                        >
                          <p
                            className={`text-sm sm:text-base font-bold tabular-nums leading-none ${
                              unit.accent ? 'text-[#93C5FD]' : 'text-white'
                            }`}
                          >
                            {formatted}
                          </p>
                          <p className="text-[10px] font-medium text-[#B8C3C8] mt-1 leading-none">
                            {unit.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <dl className="grid grid-cols-3 gap-3 pt-3 border-t border-white/12">
                  <div>
                    <dt className="text-[11px] text-[#B8C3C8]">
                      {pick('Marché caché', 'Hidden market')}
                    </dt>
                    <dd className="text-[12.5px] font-bold text-white tabular-nums mt-0.5">
                      50%+
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#B8C3C8]">
                      {pick('Système', 'Framework')}
                    </dt>
                    <dd className="text-[12.5px] font-bold text-[#93C5FD] tabular-nums mt-0.5">
                      {pick('5 Piliers', '5 Pillars')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#B8C3C8]">
                      {pick('Négociation', 'Negotiation')}
                    </dt>
                    <dd className="text-[12.5px] font-bold text-[#5EEAD4] tabular-nums mt-0.5">
                      +10K–20K CAD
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
                        'Ex-VP & Top Management · Salesforce · Oracle · Nielsen · Zoho',
                        'Ex-VP & Top Management · Salesforce · Oracle · Nielsen · Zoho',
                      )}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#5EEAD4] tabular-nums">
                  {pick('350+ pros accompagnés', '350+ pros placed')}
                </span>
              </div>
            </div>

            {/* Right Column: Executive Digital Pass & Checkout Card */}
            <FadeLift delay={0.05} className="lg:col-span-5 flex">
              <div className="w-full rounded-xl bg-white text-[#0D171A] overflow-hidden mercury-shadow flex flex-col">
                <div className="relative h-28 sm:h-32 bg-[#0D171A] overflow-hidden shrink-0">
                  {heroImgFailed ? (
                    <div className="w-full h-full bg-gradient-to-br from-[#0D171A] via-[#142126] to-[#1D4ED8]/35 flex items-center justify-center">
                      <span className="font-display text-sm font-semibold text-white/90">
                        Blueprint +100K Canadian
                      </span>
                    </div>
                  ) : (
                    <img
                      src={PRODUCT_IMAGES.masterclass}
                      alt={pick('Aperçu Masterclass +100K Canadian Blueprint', '+100K Canadian Masterclass Blueprint preview')}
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
                    <span className="text-[11px] font-semibold text-[#93C5FD]">
                      Blueprint +100K Canadian
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90">
                      <Video className="w-3 h-3 text-[#5EEAD4]" aria-hidden="true" />
                      <span>Google Meet</span>
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="font-semibold text-[#1D4ED8]">
                        {pick('Accès cohorte directe', 'Live Cohort Seat')}
                      </span>
                      <span className="font-semibold text-[#3F4A50] tabular-nums">
                        {pick('4,9/5 (120+ avis)', '4.9/5 (120+ reviews)')}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-[#E2E5E9]">
                      <div>
                        <p className="text-2xl font-bold text-[#0D171A] tabular-nums">
                          {priceDisplay}
                        </p>
                        <p className="text-[11px] text-[#5C676E] mt-0.5">
                          {pick(
                            'Paiement unique · Place nominative',
                            'One-time payment · Named seat',
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] font-bold text-[#B45309] tabular-nums">
                          {pick(`${spotsLeft} places restantes`, `${spotsLeft} seats left`)}
                        </p>
                        <p className="text-[11px] text-[#5C676E]">{sessionDate}</p>
                      </div>
                    </div>

                    <ul className="space-y-1.5 text-[11.5px] text-[#3F4A50]">
                      {pick(
                        [
                          'Les 5 piliers exécutables du Blueprint +100K',
                          'Scripts marché caché & négociation (+10K à +20K CAD)',
                          'Q&R en direct avec Aziz Chafi · Lien dans l’Espace Client',
                        ],
                        [
                          'All 5 executable pillars of the +100K Blueprint',
                          'Hidden market scripts & +$10K–$20K negotiation playbook',
                          'Live Q&A with Aziz Chafi · Meet link inside Client Portal',
                        ],
                      ).map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={handleAddMasterclassToCart}
                      className="w-full py-2.5 px-4 rounded-full bg-[#1D4ED8] text-white text-[12.5px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {pick('Réserver ma place', 'Secure my seat')} · {priceDisplay}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenMasterclassBooking}
                      className="w-full py-2 px-4 rounded-full bg-[#F2F3F5] text-[#0D171A] border border-[#E2E5E9] text-[11.5px] font-semibold hover:border-[#0D171A] transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <span>
                        {pick('Achat express en 1 étape', '1-Step Express Checkout')}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </FadeLift>
          </div>
        </div>
      </section>

      <ScrollVelocityRibbon items={ribbonItems} tone="dark" />

      {/* 2. INTERACTIVE 5-PILLAR BLUEPRINT */}
      <section className="py-9 lg:py-12 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A] leading-tight max-w-lg">
              {pick(
                'Les 5 piliers que vous maîtrisez dès la sortie.',
                'The 5 pillars you master before you log off.',
              )}
            </h2>
            <button
              type="button"
              onClick={handleAddMasterclassToCart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D171A] text-white text-[12px] font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {pick('Ajouter au panier', 'Add to bag')} · {priceDisplay}
              </span>
            </button>
          </Reveal>

          <div className="lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
            <div className="lg:col-span-7 space-y-2.5">
              {masterclassContent.program.modules.map((mod, idx) => {
                const isOpen = expandedPillar === idx;
                const isSelectedDesktop = selectedPillar === idx;
                return (
                  <div
                    key={mod.number}
                    className={`rounded-xl border transition-colors overflow-hidden ${
                      isOpen
                        ? 'bg-[#0D171A] text-white border-[#0D171A]'
                        : 'bg-white text-[#0D171A] border-[#E2E5E9] hover:border-[#1D4ED8]'
                    } ${isSelectedDesktop && !isOpen ? 'lg:border-[#1D4ED8]' : ''}`}
                  >
                    <h3 className="m-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => {
                          setSelectedPillar(idx);
                          setExpandedPillar((prev) => (prev === idx ? null : idx));
                        }}
                        className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`text-[12px] font-bold tabular-nums shrink-0 ${
                              isOpen ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                            }`}
                          >
                            {mod.number}.
                          </span>
                          <span className="text-[13.5px] font-semibold leading-snug">
                            {mod.title}
                          </span>
                        </div>
                        <ChevronDown
                          aria-hidden="true"
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#93C5FD]' : 'text-[#5C676E]'
                          }`}
                        />
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key={`pillar-body-${mod.number}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-2 pl-10 space-y-3 border-t border-white/12">
                            <p className="text-[12.5px] text-[#B8C3C8] leading-relaxed">
                              {mod.description}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <span className="text-[11.5px] font-semibold text-[#93C5FD]">
                                {pick(
                                  `Pilier ${mod.number} / 05 · Blueprint +100K`,
                                  `Pillar ${mod.number} / 05 · +100K Blueprint`,
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={handleAddMasterclassToCart}
                                className="px-3.5 py-1.5 rounded-full bg-[#1D4ED8] text-white text-[11.5px] font-semibold hover:bg-[#2563EB] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                              >
                                <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                                <span>
                                  {pick('Réserver ma place', 'Secure my seat')} ({priceDisplay})
                                </span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-16">
              <div className="rounded-xl bg-[#0D171A] text-white p-5 border border-white/12 mercury-shadow space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/12 text-[11.5px]">
                  <span className="font-semibold text-[#93C5FD] tabular-nums">
                    {pick(
                      `Pilier ${activeDesktopPillar.number} / 05`,
                      `Pillar ${activeDesktopPillar.number} / 05`,
                    )}
                  </span>
                  <span className="text-[#B8C3C8]">
                    {pick('Blueprint +100K · 90 min', '+100K Blueprint · 90 min')}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`desktop-pillar-${activeDesktopPillar.number}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="space-y-2.5"
                  >
                    <h3 className="font-display text-lg font-semibold text-white leading-snug">
                      {activeDesktopPillar.title}
                    </h3>
                    <p className="text-[12.5px] text-[#B8C3C8] leading-relaxed">
                      {activeDesktopPillar.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-3.5 border-t border-white/12 flex items-center justify-between gap-3">
                  <div className="text-[11.5px]">
                    <p className="text-[#B8C3C8]">
                      {pick('Prochaine session', 'Next live session')}
                    </p>
                    <p className="font-semibold text-white mt-0.5">{sessionDate}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddMasterclassToCart}
                    className="px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#2563EB] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pick('Réserver', 'Book seat')} · {priceDisplay}
                    </span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 3. MYTH-BREAKER STAGE */}
      <section className="py-9 lg:py-12 bg-[#0D171A] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white max-w-xl">
              {pick(
                '4 croyances qui coûtent 10K à 40K CAD chaque année.',
                '4 myths costing skilled candidates $10K–$40K+ every year.',
              )}
            </h2>
            <p className="text-[12px] text-[#B8C3C8]">
              {pick(
                'Déconstruites point par point pendant la session',
                'Dismantled step-by-step live in session',
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {masterclassContent.beliefs.items.map((item) => (
              <div
                key={item.number}
                className="p-4 lg:p-5 rounded-xl bg-[#142126] border border-white/12 space-y-2.5"
              >
                <p className="font-display text-base font-semibold text-white leading-snug">
                  « {item.myth} »
                </p>
                <div className="pt-2.5 border-t border-white/12 text-[12.5px] text-[#B8C3C8] leading-relaxed">
                  <span className="font-semibold text-[#5EEAD4] mr-1.5">
                    {pick('Réalité :', 'Reality:')}
                  </span>
                  {item.reality}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOST & ACCESSIBLE TESTIMONIAL CAROUSEL */}
      <section className="py-9 lg:py-12 bg-[#F2F3F5] border-y border-[#E2E5E9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 w-full">
              <div className="rounded-xl bg-[#0D171A] text-white p-5 border border-white/12 mercury-shadow space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/12">
                  <AzizAvatar size="sm" surface="dark" />
                  <span className="text-[11.5px] font-semibold text-[#93C5FD]">
                    {pick('Parcours Exécutif', 'Executive Track Record')}
                  </span>
                </div>

                <div>
                  <p className="font-display text-lg font-semibold text-white">Aziz Chafi</p>
                  <p className="text-[11.5px] text-[#B8C3C8] mt-0.5">
                    {pick(
                      'Ingénieur · MBA · Ex-VP Top Management',
                      'Engineer · MBA · Former Top-Management VP',
                    )}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-white/12 text-[11.5px]">
                  <div>
                    <dt className="text-[#B8C3C8]">{pick('Expérience', 'Experience')}</dt>
                    <dd className="text-sm font-bold text-white tabular-nums mt-0.5">
                      {pick('15+ ans', '15+ yrs')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#B8C3C8]">
                      {pick('Équipes coachées', 'Teams coached')}
                    </dt>
                    <dd className="text-sm font-bold text-[#93C5FD] tabular-nums mt-0.5">
                      {pick('1 000+', '1,000+')}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[#B8C3C8]">
                      {pick('Multinationales', 'Multinationals')}
                    </dt>
                    <dd className="text-[11.5px] font-semibold text-[#5EEAD4] mt-0.5">
                      Salesforce · Oracle · Nielsen · Zoho
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D171A] leading-tight">
                  {masterclassContent.host.title}
                </h2>
                <p className="text-[13px] text-[#3F4A50] leading-relaxed">
                  {masterclassContent.host.text}
                </p>
              </div>

              <div className="pt-1 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] font-semibold text-[#1D4ED8]">
                    {pick('Résultats clients vérifiés', 'Verified client outcomes')}
                  </p>
                  <div className="flex items-center gap-1.5">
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
                      className="w-7 h-7 rounded-full bg-white border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] transition-colors flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={pick('Témoignage suivant', 'Next testimonial')}
                      onClick={() =>
                        setActiveTestimonial((prev) => (prev + 1) % testimonialCount)
                      }
                      className="w-7 h-7 rounded-full bg-white border border-[#E2E5E9] text-[#0D171A] hover:border-[#1D4ED8] transition-colors flex items-center justify-center cursor-pointer"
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
                        <span className="text-[11.5px] text-[#5C676E]">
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
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINAL OFFER & FAQ */}
      <section className="py-9 lg:py-12 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-9">
          <Reveal className="rounded-xl bg-[#0D171A] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 mercury-shadow">
            <div className="lg:col-span-7 p-5 sm:p-7 space-y-3.5 border-b lg:border-b-0 lg:border-r border-white/12">
              <p className="text-[11.5px] font-semibold text-[#93C5FD] tabular-nums">
                {pick(
                  `${spotsLeft} places disponibles · ${bookedPercent}% réservé`,
                  `${spotsLeft} spots left · ${bookedPercent}% booked`,
                )}
              </p>
              <h2 className="font-display text-xl lg:text-2xl font-semibold text-white leading-tight">
                {pick(
                  `Rejoignez la Masterclass du ${siteConfig.masterclass.dateShort}.`,
                  `Join the live Masterclass on ${siteConfig.masterclass.dateShort}.`,
                )}
              </h2>
              <ul className="space-y-2 text-[12.5px] text-[#B8C3C8]">
                {pick(
                  [
                    '90 minutes en direct sur Google Meet avec Aziz Chafi',
                    'Les 5 piliers exécutables du Blueprint +100K Canadian',
                    'Méthode d’accès aux postes cachés et négociation +10K/+20K',
                    'Accessible depuis le Canada, l’Europe ou le Maghreb',
                  ],
                  [
                    '90 minutes live on Google Meet with Aziz Chafi',
                    'All 5 executable pillars of the +100K Canadian Blueprint',
                    'Hidden market playbook and +$10K–$20K salary negotiation',
                    'Join from Canada, North Africa, Europe, or worldwide',
                  ],
                ).map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 p-5 sm:p-7 bg-white text-[#0D171A] flex flex-col justify-between space-y-4">
              <div>
                <p className="text-[11.5px] font-semibold text-[#5C676E]">
                  {pick('Paiement unique', 'One-time payment')}
                </p>
                <p className="text-2xl font-bold text-[#0D171A] tabular-nums mt-0.5">
                  {priceDisplay}
                </p>
                <p className="text-[11.5px] text-[#1D4ED8] font-medium mt-0.5">
                  {pick(
                    `${spotsLeft} places restantes · ${sessionDate}`,
                    `${spotsLeft} spots left · ${sessionDate}`,
                  )}
                </p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleAddMasterclassToCart}
                  className="w-full py-2.5 px-4 rounded-full bg-[#1D4ED8] text-white text-[12.5px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {pick('Ajouter au panier', 'Add to bag')} · {priceDisplay}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('workshop')}
                  className="w-full text-center text-[11.5px] font-semibold text-[#1D4ED8] hover:text-[#0D171A] pt-0.5 cursor-pointer"
                >
                  {pick(
                    'Besoin de 3h d’atelier guidé ? Voir le Workshop 60 % ›',
                    'Want 3h of live hands-on execution? Explore 60% Workshop ›',
                  )}
                </button>
              </div>

              <p className="flex items-center gap-1.5 text-[11.5px] text-[#5C676E]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
                <span>
                  {pick(
                    'Paiement sécurisé · Confirmation instantanée',
                    'Secure checkout · Instant confirmation',
                  )}
                </span>
              </p>
            </div>
          </Reveal>

          <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-16 space-y-1.5">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0D171A]">
                {pick(
                  'Questions fréquentes · Masterclass',
                  'Frequently Asked Questions · Masterclass',
                )}
              </h2>
              <p className="text-[12.5px] text-[#3F4A50] leading-relaxed">
                {pick(
                  'Tout ce qu’il faut savoir avant de réserver votre place en direct sur Google Meet.',
                  'Everything you need to know before reserving your live Google Meet seat.',
                )}
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={masterclassContent.faqs} idPrefix="masterclass-faq" />
            </div>
          </div>
        </div>
      </section>

      {/* SLIM MOBILE STICKY BUY BAR */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 h-12 bg-white/95 backdrop-blur-md border-t border-[#E2E5E9] px-3.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#0D171A] truncate tabular-nums">
            {pick(`${spotsLeft} places restantes`, `${spotsLeft} spots left`)}
          </p>
          <p className="text-[12.5px] font-bold text-[#1D4ED8] tabular-nums leading-tight">
            {priceDisplay}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddMasterclassToCart}
          className="px-3.5 py-1.5 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold hover:bg-[#1E40AF] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-3 h-3" aria-hidden="true" />
          <span>{pick('Réserver', 'Secure seat')}</span>
        </button>
      </div>
    </div>
  );
}
