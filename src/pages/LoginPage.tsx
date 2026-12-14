import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronRight,
  Check,
  ShieldCheck,
  LayoutDashboard,
  Lock,
  Globe,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTrackLabels, useLanguage } from '../context/LanguageContext';
import { updateUserProfileClient } from '../lib/saasService';
import type { ImmigrationTrack } from '../lib/saasTypes';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import type { AppRoute } from '../App';

interface LoginPageProps {
  onNavigate: (route: AppRoute) => void;
}

type OnboardingStep = 1 | 2 | 3;

const SALARY_OPTIONS = ['100K – 130K CAD', '130K – 180K CAD', '180K – 250K+ CAD'] as const;

const COUNTRIES = ['Canada', 'Maroc', 'France', 'Algérie', 'Tunisie', 'Autre pays'] as const;

const TRACK_OPTIONS: ImmigrationTrack[] = [
  'entree_express',
  'pnp_provincial',
  'deja_au_canada',
  'carriere_seule',
];

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { firebaseUser, isAdmin, loadingProfile, authError, signIn, refreshProfile } =
    useAuth();
  const { lang, pick } = useLanguage();
  const trackLabels = getTrackLabels(lang);

  const goalOptions = [
    {
      id: 'rp_carriere' as const,
      title: pick(
        'Résidence Permanente + Carrière +100K',
        'Permanent Residency + +100K Career',
      ),
      desc: pick(
        'Structurer l’immigration et sécuriser un poste qualifié au Canada.',
        'Structure your immigration pathway and secure a high-skilled role in Canada.',
      ),
    },
    {
      id: 'carriere_canada' as const,
      title: pick(
        'Accélération Carrière +100K au Canada',
        '+100K Career Acceleration in Canada',
      ),
      desc: pick(
        'Déjà au Canada ou RP validée · cibler des rôles exécutifs et le marché caché.',
        'Already in Canada or PR approved · target senior roles and the hidden market.',
      ),
    },
    {
      id: 'formation' as const,
      title: pick('Masterclass & Workshop 60 %', 'Masterclass & 60% Workshop'),
      desc: pick(
        'Accéder aux sessions pratiques, frameworks et replays stratégiques.',
        'Access hands-on sessions, positioning frameworks, and strategic replays.',
      ),
    },
  ];

  const countryLabels: Record<(typeof COUNTRIES)[number], string> = {
    Canada: 'Canada',
    Maroc: pick('Maroc', 'Morocco'),
    France: 'France',
    Algérie: pick('Algérie', 'Algeria'),
    Tunisie: pick('Tunisie', 'Tunisia'),
    'Autre pays': pick('Autre pays', 'Other country'),
  };

  const [step, setStep] = useState<OnboardingStep>(1);
  const [selectedGoal, setSelectedGoal] =
    useState<'rp_carriere' | 'carriere_canada' | 'formation'>('rp_carriere');
  const [targetSalary, setTargetSalary] =
    useState<(typeof SALARY_OPTIONS)[number]>('130K – 180K CAD');
  const [country, setCountry] = useState<(typeof COUNTRIES)[number]>('Canada');
  const [targetRole, setTargetRole] = useState('Senior Manager / Lead');
  const [track, setTrack] = useState<ImmigrationTrack>('entree_express');
  const [signingIn, setSigningIn] = useState(false);

  const activeGoalObj =
    goalOptions.find((g) => g.id === selectedGoal) ?? goalOptions[0];

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    try {
      const user = await signIn();
      if (user) {
        const isAdminEmail =
          user.emailVerified && user.email?.toLowerCase() === 'aminechafi99@gmail.com';
        if (!isAdminEmail) {
          try {
            await updateUserProfileClient(user.uid, {
              displayName: user.displayName || user.email?.split('@')[0] || 'Client',
              country,
              targetRole:
                targetRole.trim() || pick('Poste qualifié +100K', '+100K Qualified Role'),
              targetSalary,
              immigrationTrack: track,
              crsScore: track === 'deja_au_canada' || track === 'carriere_seule' ? 0 : 475,
            });
            await refreshProfile();
          } catch {
            // Keep navigation resilient even if profile patch is skipped
          }
        }
        onNavigate(isAdminEmail ? 'admin' : 'client-dashboard');
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-3rem)] bg-[#FAFAF8] mercury-grid-bg overflow-hidden flex items-center justify-center px-4 py-6 lg:py-8">
      <div className="relative z-10 max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-xl border border-[#E2E5E9] mercury-shadow overflow-hidden">
        {/* Left: Deep Boreal Ink Trajectory Preview */}
        <div className="lg:col-span-5 bg-[#0D171A] text-[#F8FAFC] p-5 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{pick('Retour à l’accueil', 'Back to home')}</span>
            </button>

            <h1 className="font-display text-xl sm:text-2xl font-semibold leading-[1.15] tracking-[-0.02em] text-white">
              {pick(
                'Configurez votre trajectoire +100K en 60 secondes.',
                'Configure your +100K trajectory in 60 seconds.',
              )}
            </h1>

            {/* Live Trajectory Sheet */}
            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/15 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <span className="text-[11.5px] text-[#CBD5E1]">
                  {pick('Profil carrière configuré', 'Configured career profile')}
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-[#93C5FD] tabular-nums">
                  {countryLabels[country]}
                </span>
              </div>

              <div className="space-y-0.5">
                <p className="text-[11.5px] text-[#CBD5E1]">
                  {pick('Cible de rémunération annuelle', 'Target annual compensation')}
                </p>
                <p className="font-mono text-lg font-semibold text-white tabular-nums">
                  {targetSalary}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3 pt-2.5 border-t border-white/10 text-[11.5px]">
                <div>
                  <dt className="text-[#CBD5E1]">{pick('Volet RP', 'PR Track')}</dt>
                  <dd className="text-white font-medium mt-0.5 truncate">
                    {trackLabels[track]}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#CBD5E1]">
                    {pick('Base Méthode 60 %', '60% Method Base')}
                  </dt>
                  <dd className="font-mono text-[#5EEAD4] font-semibold mt-0.5 tabular-nums">
                    60% → 100%
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-[#1D4ED8]/25 border border-[#93C5FD]/40 text-white font-mono text-[11px] font-semibold flex items-center justify-center shrink-0"
            >
              AC
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-white">Aziz Chafi</p>
              <p className="text-[11px] text-[#CBD5E1] truncate">
                Executive Career Strategist · Salesforce · Oracle · Nielsen · Zoho
              </p>
            </div>
          </div>
        </div>

        {/* Right: 3-Step Onboarding & Auth */}
        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between space-y-5 bg-white">
          {firebaseUser ? (
            <div className="my-auto space-y-5">
              <div className="space-y-1.5">
                <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0D171A]">
                  {pick('Bonjour,', 'Welcome,')} {firebaseUser.displayName || firebaseUser.email}
                </h2>
                <p className="text-[12.5px] text-[#3F4A50] leading-relaxed">
                  {isAdmin
                    ? pick(
                        'Votre accès Administrateur est actif. Sélectionnez votre espace de travail.',
                        'Your Admin access is active. Select your workspace.',
                      )
                    : pick(
                        'Votre Espace Client privé, vos réservations et votre workbook 60 % sont prêts.',
                        'Your private Client Portal, bookings, and 60% workbook are ready.',
                      )}
                </p>
              </div>

              <div className="space-y-2.5">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="group w-full py-2.5 px-4 rounded-full bg-[#1D4ED8] text-white text-[12.5px] font-semibold hover:bg-[#1E40AF] transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {pick('Ouvrir la Console Administrateur', 'Open Admin Dashboard')}
                      </span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('client-dashboard')}
                  className={`group w-full py-2.5 px-4 rounded-full text-[12.5px] font-semibold transition-colors flex items-center justify-between cursor-pointer ${
                    isAdmin
                      ? 'bg-[#F2F3F5] text-[#0D171A] border border-[#E2E5E9] hover:border-[#0D171A]'
                      : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{pick('Ouvrir mon Espace Client', 'Open my Client Portal')}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Step Progress Rail */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11.5px] font-semibold text-[#0D171A] tabular-nums">
                    {pick(`Étape 0${step} / 03`, `Step 0${step} / 03`)}
                  </span>
                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-[11.5px] font-semibold text-[#1D4ED8] hover:text-[#0D171A] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {pick('Déjà inscrit ? Connexion directe', 'Already registered? Direct sign-in')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[11.5px] font-medium text-[#5C676E] hover:text-[#0D171A] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {pick('Modifier mon profil', 'Edit my profile')}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                  {[1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1 rounded-full transition-colors duration-200 ${
                        idx <= step ? 'bg-[#1D4ED8]' : 'bg-[#E2E5E9]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0D171A]">
                        {pick(
                          'Quel est votre objectif prioritaire ?',
                          'What is your primary objective?',
                        )}
                      </h2>
                      <p className="text-[12px] text-[#3F4A50]">
                        {pick(
                          'Nous adaptons automatiquement votre tableau de bord et vos frameworks.',
                          'We automatically tailor your dashboard and frameworks.',
                        )}
                      </p>
                    </div>

                    <fieldset className="space-y-2">
                      <legend className="sr-only">
                        {pick('Objectif prioritaire', 'Primary objective')}
                      </legend>
                      {goalOptions.map((goal) => {
                        const active = selectedGoal === goal.id;
                        return (
                          <button
                            key={goal.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSelectedGoal(goal.id)}
                            className={`w-full p-3 rounded-lg border text-left transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                              active
                                ? 'bg-[#0D171A] text-white border-[#0D171A] mercury-subtle-shadow'
                                : 'bg-[#F2F3F5] text-[#0D171A] border-[#E2E5E9] hover:border-[#1D4ED8]'
                            }`}
                          >
                            <div className="space-y-0.5">
                              <p className="text-[12.5px] font-semibold">{goal.title}</p>
                              <p
                                className={`text-[11.5px] leading-relaxed ${
                                  active ? 'text-[#CBD5E1]' : 'text-[#3F4A50]'
                                }`}
                              >
                                {goal.desc}
                              </p>
                            </div>
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                                active
                                  ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                  : 'border-[#CBD5E1] bg-white'
                              }`}
                            >
                              {active && <Check className="w-2.5 h-2.5" aria-hidden="true" />}
                            </span>
                          </button>
                        );
                      })}
                    </fieldset>

                    <fieldset className="space-y-1.5">
                      <legend className="text-[11.5px] font-semibold text-[#0D171A]">
                        {pick(
                          'Fourchette salariale visée au Canada',
                          'Target compensation range in Canada',
                        )}
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                        {SALARY_OPTIONS.map((sal) => {
                          const active = targetSalary === sal;
                          return (
                            <button
                              key={sal}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setTargetSalary(sal)}
                              className={`py-2 px-2.5 rounded-lg border font-mono text-[11.5px] font-semibold tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
                                active
                                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                                  : 'bg-white text-[#3F4A50] border-[#E2E5E9] hover:border-[#0D171A]'
                              }`}
                            >
                              {sal}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="group inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-[12px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                      >
                        <span>{pick('Continuer', 'Continue')}</span>
                        <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0D171A]">
                        {pick('Précisez votre situation actuelle', 'Clarify your current situation')}
                      </h2>
                      <p className="text-[12px] text-[#3F4A50]">
                        {pick(
                          'Ces paramètres préremplissent votre fiche projet RP et votre pipeline.',
                          'These settings prefill your PR project profile and job search pipeline.',
                        )}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor="onboard-country"
                          className="text-[11.5px] font-semibold text-[#0D171A] flex items-center gap-1.5"
                        >
                          <Globe className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
                          <span>{pick('Pays actuel', 'Current country')}</span>
                        </label>
                        <select
                          id="onboard-country"
                          name="country"
                          value={country}
                          onChange={(e) =>
                            setCountry(e.target.value as (typeof COUNTRIES)[number])
                          }
                          className="w-full px-3 py-2 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c}>
                              {countryLabels[c]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="onboard-role"
                          className="text-[11.5px] font-semibold text-[#0D171A] flex items-center gap-1.5"
                        >
                          <Briefcase className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
                          <span>{pick('Poste ciblé au Canada', 'Target role in Canada')}</span>
                        </label>
                        <input
                          id="onboard-role"
                          name="targetRole"
                          type="text"
                          value={targetRole}
                          onChange={(e) => setTargetRole(e.target.value)}
                          placeholder={pick('ex. Senior Program Manager', 'e.g., Senior Program Manager')}
                          className="w-full px-3 py-2 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>
                    </div>

                    <fieldset className="space-y-1.5">
                      <legend className="text-[11.5px] font-semibold text-[#0D171A]">
                        {pick('Volet d’immigration concerné', 'Applicable immigration track')}
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {TRACK_OPTIONS.map((t) => {
                          const active = track === t;
                          return (
                            <button
                              key={t}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setTrack(t)}
                              className={`px-3 py-2 rounded-lg border text-left text-[12px] font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0D171A] text-white border-[#0D171A]'
                                  : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                              }`}
                            >
                              {trackLabels[t]}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="pt-1 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[#3F4A50] hover:text-[#0D171A] cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{pick('Retour', 'Back')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="group inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-[12px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                      >
                        <span>{pick('Passer à la vérification', 'Proceed to sign in')}</span>
                        <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0D171A]">
                        {pick('Activez votre espace sécurisé', 'Activate your secure workspace')}
                      </h2>
                      <p className="text-[12px] text-[#3F4A50] leading-relaxed">
                        {pick(
                          'Connectez-vous avec Google pour ouvrir votre tableau de bord privé. Votre rôle (Client ou Administrateur) est vérifié automatiquement.',
                          'Sign in with Google to open your private dashboard. Your role (Client or Admin) is verified automatically.',
                        )}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] divide-y divide-[#E2E5E9] text-[12px]">
                      <div className="pb-2 flex items-baseline justify-between gap-3">
                        <span className="text-[#5C676E]">{pick('Trajectoire', 'Track')}</span>
                        <span className="font-semibold text-[#0D171A] text-right">
                          {activeGoalObj.title}
                        </span>
                      </div>
                      <div className="py-2 flex items-baseline justify-between gap-3">
                        <span className="text-[#5C676E]">{pick('Poste & Cible', 'Role & Target')}</span>
                        <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums text-right">
                          {targetRole || pick('Poste +100K', '+100K Role')} · {targetSalary}
                        </span>
                      </div>
                      <div className="pt-2 flex items-baseline justify-between gap-3">
                        <span className="text-[#5C676E]">
                          {pick('Localisation & RP', 'Location & PR')}
                        </span>
                        <span className="font-semibold text-[#0D171A] text-right">
                          {countryLabels[country]} · {trackLabels[track]}
                        </span>
                      </div>
                    </div>

                    {authError && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-[12px] font-medium text-[#BE123C]"
                      >
                        {authError}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={signingIn || loadingProfile}
                      onClick={() => void handleGoogleLogin()}
                      className="w-full py-2.5 px-4 rounded-full bg-[#1D4ED8] text-white text-[12.5px] font-semibold hover:bg-[#1E40AF] disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5 cursor-pointer mercury-subtle-shadow"
                    >
                      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#FFFFFF"
                          d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C17.2 3.5 14.8 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
                        />
                      </svg>
                      <span>
                        {signingIn || loadingProfile
                          ? pick('Vérification en cours...', 'Verifying session...')
                          : pick('Continuer avec Google', 'Continue with Google')}
                      </span>
                    </button>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11.5px] text-[#5C676E]">
                      <span className="inline-flex items-center gap-1.5">
                        <Lock className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
                        <span>
                          {pick(
                            'Données isolées par compte · Sécurité Firebase',
                            'Account-isolated data · Firebase Security',
                          )}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="font-medium text-[#3F4A50] hover:text-[#0D171A] text-left sm:text-right cursor-pointer"
                      >
                        {pick('Retour à l’étape 02', 'Back to Step 02')}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
