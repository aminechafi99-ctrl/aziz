import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  X,
  Check,
  Calendar,
  CreditCard,
  Building2,
  Bell,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { createBookingRecord, submitCheckoutTransaction } from '../lib/saasService';
import type { AppRoute } from '../App';

export type BookingModalMode = 'consultation' | 'masterclass' | 'workshop-waitlist' | null;

interface BookingModalProps {
  mode: BookingModalMode;
  preselectedNote?: string;
  initialEmail?: string;
  initialPaymentMethod?: 'card' | 'interac' | 'calendar';
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

const TIME_SLOTS_BY_LANG = {
  fr: [
    'Demain · 10 h 00 (Toronto / EST)',
    'Demain · 14 h 30 (Toronto / EST)',
    'Après-demain · 11 h 00 (Toronto / EST)',
    'Samedi · 12 h 00 (Toronto / EST)',
  ],
  en: [
    'Tomorrow · 10:00 AM (Toronto / EST)',
    'Tomorrow · 2:30 PM (Toronto / EST)',
    'In 2 days · 11:00 AM (Toronto / EST)',
    'Saturday · 12:00 PM (Toronto / EST)',
  ],
} as const;

export function BookingModal({
  mode,
  preselectedNote,
  initialEmail,
  initialPaymentMethod = 'card',
  onClose,
  onNavigate,
}: BookingModalProps) {
  const { firebaseUser, profile, platformSettings, signIn } = useAuth();
  const { lang, pick } = useLanguage();
  const timeSlots = TIME_SLOTS_BY_LANG[lang];
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [fullName, setFullName] = useState(
    profile?.displayName || firebaseUser?.displayName || '',
  );
  const [email, setEmail] = useState(
    initialEmail || profile?.email || firebaseUser?.email || '',
  );
  const [country, setCountry] = useState(profile?.country || 'Canada');
  const [projectType, setProjectType] = useState<'carriere' | 'rp_carriere'>('rp_carriere');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'interac' | 'calendar'>(
    initialPaymentMethod,
  );
  const [selectedSlot, setSelectedSlot] = useState<string>(timeSlots[0]);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState<'name' | 'email' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [emailStatuses, setEmailStatuses] = useState<
    Array<{ type: string; status: 'sent' | 'failed' }>
  >([]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (mode && !dlg.open) {
      dlg.showModal();
    } else if (!mode && dlg.open) {
      dlg.close();
    }
  }, [mode]);

  if (!mode) return null;

  const amountCad =
    mode === 'consultation'
      ? platformSettings.consultationPriceCad
      : mode === 'masterclass'
        ? platformSettings.masterclassPriceCad
        : platformSettings.workshopPriceCad;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldError(null);

    let activeUser = firebaseUser;
    if (!activeUser) {
      setSubmitting(true);
      try {
        activeUser = await signIn();
      } finally {
        setSubmitting(false);
      }
      if (!activeUser) {
        setError(
          pick(
            'Connectez-vous avec Google pour enregistrer votre réservation dans votre Espace Client.',
            'Sign in with Google to save your booking inside your Client Portal.',
          ),
        );
        return;
      }
    }

    const resolvedName =
      fullName.trim() ||
      activeUser.displayName ||
      activeUser.email?.split('@')[0] ||
      'Client';
    const resolvedEmail = email.trim() || activeUser.email || '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (resolvedName.length < 2) {
      setFieldError('name');
      setError(pick('Veuillez indiquer votre nom complet.', 'Please enter your full name.'));
      return;
    }
    if (!emailRegex.test(resolvedEmail)) {
      setFieldError('email');
      setError(
        pick('Veuillez saisir une adresse courriel valide.', 'Please enter a valid email address.'),
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'workshop-waitlist') {
        const res = await createBookingRecord({
          clientId: activeUser.uid,
          clientName: resolvedName,
          clientEmail: resolvedEmail,
          country,
          type: 'workshop_waitlist',
          projectScope: 'workshop',
          paymentMethod: 'waitlist',
          amountCad,
          scheduledSlot: pick('Prochaine ouverture Workshop 60 %', 'Next Workshop 60% Cohort'),
          packInterest: preselectedNote || 'The 60% to Market-Ready Experience',
        });
        setFullName(resolvedName);
        setEmail(resolvedEmail);
        setEmailStatuses(res.emailStatuses);
        setSubmittedRef(res.bookingId);
      } else {
        const provider =
          mode === 'consultation'
            ? paymentMethod === 'interac'
              ? 'interac'
              : paymentMethod === 'calendar'
                ? 'calendar'
                : 'stripe'
            : 'stripe';
        const res = await submitCheckoutTransaction({
          clientId: activeUser.uid,
          customerName: resolvedName,
          customerEmail: resolvedEmail,
          country,
          paymentProvider: provider,
          items: [
            {
              id: mode === 'consultation' ? 'consultation' : 'masterclass',
              title:
                preselectedNote ||
                (mode === 'consultation'
                  ? pick('Consultation Stratégique 1-on-1', '1-on-1 Strategic Consultation')
                  : 'Masterclass +100K Canadian'),
              priceCad: amountCad,
              projectScope: mode === 'consultation' ? projectType : undefined,
              scheduledSlot:
                mode === 'consultation'
                  ? selectedSlot
                  : platformSettings.masterclassDateLabel,
            },
          ],
        });
        setFullName(resolvedName);
        setEmail(resolvedEmail);
        setEmailStatuses(res.emailStatuses);
        if (res.stripeCheckoutUrl) {
          window.location.assign(resultUrl(res.stripeCheckoutUrl));
          return;
        }
        setSubmittedRef(res.orderRefs[0] || res.paymentIds[0]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? pick(
              'Impossible d’enregistrer la réservation. Veuillez réessayer.',
              'Unable to save your booking. Please try again.',
            )
          : pick('Erreur inattendue.', 'Unexpected error.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  function resultUrl(url: string): string {
    return url;
  }

  const resetAndClose = () => {
    setSubmittedRef(null);
    setEmailStatuses([]);
    setError('');
    setFieldError(null);
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    onClose();
  };

  const headingByMode = {
    consultation: {
      title: pick('Réserver votre séance 1-on-1', 'Book your 1-on-1 session'),
      subtitle: pick(
        'Consultation Stratégique · 1 heure · Google Meet',
        'Strategic Consultation · 1 hour · Google Meet',
      ),
      cta: !firebaseUser
        ? pick(`Continuer avec Google · ${amountCad} CAD`, `Continue with Google · $${amountCad} CAD`)
        : paymentMethod === 'calendar'
          ? pick('Confirmer le créneau Google Calendar', 'Confirm Google Calendar slot')
          : paymentMethod === 'interac'
            ? pick('Valider par virement Interac', 'Confirm via Interac e-Transfer')
            : pick(`Confirmer · ${amountCad} $ CAD`, `Confirm · $${amountCad} CAD`),
    },
    masterclass: {
      title: pick('Réserver votre place Masterclass', 'Reserve your Masterclass seat'),
      subtitle: `Masterclass +100K Canadian · ${platformSettings.masterclassDateLabel}`,
      cta: !firebaseUser
        ? pick(`Continuer avec Google · ${amountCad} $ CAD`, `Continue with Google · $${amountCad} CAD`)
        : pick(`Acheter ma place · ${amountCad} $ CAD`, `Reserve my seat · $${amountCad} CAD`),
    },
    'workshop-waitlist': {
      title: pick('Accès prioritaire à la réouverture', 'Priority reopening access'),
      subtitle: `The 60% to Market-Ready Experience · $${amountCad} CAD`,
      cta: !firebaseUser
        ? pick('Continuer avec Google & rejoindre la liste', 'Continue with Google & join list')
        : pick('Rejoindre la liste prioritaire', 'Join priority waitlist'),
    },
  }[mode];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="booking-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        resetAndClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) resetAndClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl bg-white text-[#0D171A] border border-[#E2E5E9] p-0 mercury-shadow"
    >
      <div className="p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#E2E5E9]">
          <div className="space-y-0.5">
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-semibold text-[#0D171A]"
            >
              {headingByMode.title}
            </h2>
            <p className="text-[12px] text-[#3F4A50]">{headingByMode.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={pick('Fermer la fenêtre', 'Close modal')}
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-[#F2F3F5] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!submittedRef && (
          <div className="mt-3.5 p-3 rounded-xl bg-[#0D171A] text-white flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-white truncate">
                {preselectedNote ||
                  (mode === 'consultation'
                    ? pick('Consultation Stratégique 1-on-1', '1-on-1 Strategic Consultation')
                    : mode === 'masterclass'
                      ? 'Masterclass +100K Canadian'
                      : pick('Liste prioritaire Workshop 60 %', 'Workshop 60% Priority Waitlist'))}
              </p>
              <p className="text-[11.5px] text-[#B8C3C8] mt-0.5 truncate">
                {mode === 'consultation'
                  ? pick(
                      'Déduit automatiquement sur un package RP + Carrière',
                      'Automatically credited toward a PR + Career package',
                    )
                  : mode === 'masterclass'
                    ? pick('90 minutes en direct sur Google Meet', '90 minutes live on Google Meet')
                    : pick('Notification prioritaire dès réouverture', 'Priority notification upon reopening')}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-base font-bold text-[#93C5FD] tabular-nums">
                {mode === 'workshop-waitlist' ? '$0 CAD' : `$${amountCad} CAD`}
              </p>
              <p className="text-[11px] text-[#B8C3C8]">
                {mode === 'workshop-waitlist'
                  ? `Session $${amountCad} CAD`
                  : pick('Paiement unique', 'One-time payment')}
              </p>
            </div>
          </div>
        )}

        {submittedRef ? (
          <div className="py-4 space-y-4">
            <div className="p-4 rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] space-y-3">
              <div className="flex items-center gap-2.5 text-[13px] text-[#0D171A] font-semibold">
                <span className="w-6 h-6 rounded-full bg-[#0F766E] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>
                  {mode === 'workshop-waitlist'
                    ? pick('Inscription prioritaire confirmée', 'Priority waitlist confirmed')
                    : pick(
                        'Réservation enregistrée dans votre Espace Client',
                        'Booking saved to your Client Portal',
                      )}
                </span>
              </div>
              <p className="text-[12px] text-[#3F4A50] leading-relaxed">
                {pick('Merci', 'Thank you')}{' '}
                <strong className="text-[#0D171A]">{fullName}</strong>.{' '}
                {pick(
                  'Votre dossier est synchronisé dans votre espace client et visible par Aziz Chafi.',
                  'Your record is synced inside your Client Portal and visible to Aziz Chafi.',
                )}
              </p>
              <div className="p-2.5 rounded-lg bg-white border border-[#E2E5E9] text-[11.5px] text-[#3F4A50]">
                {emailStatuses.some((s) => s.status === 'sent') ? (
                  <span>
                    {pick(
                      <>
                        Courriels de <strong className="text-[#0D171A]">confirmation</strong> et de{' '}
                        <strong className="text-[#0D171A]">remerciement</strong> envoyés à{' '}
                        <span className="text-[#0D171A] font-medium">{email}</span>.
                      </>,
                      <>
                        <strong className="text-[#0D171A]">Confirmation</strong> and{' '}
                        <strong className="text-[#0D171A]">thank-you</strong> emails sent to{' '}
                        <span className="text-[#0D171A] font-medium">{email}</span>.
                      </>,
                    )}
                  </span>
                ) : (
                  <span>
                    {pick(
                      <>
                        Courriels de confirmation enregistrés pour{' '}
                        <span className="text-[#0D171A] font-medium">{email}</span> (disponibles dans Mes Emails).
                      </>,
                      <>
                        Confirmation emails logged for{' '}
                        <span className="text-[#0D171A] font-medium">{email}</span> (available under My Emails).
                      </>,
                    )}
                  </span>
                )}
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#E2E5E9] text-[11.5px]">
                <div>
                  <dt className="text-[#5C676E]">{pick('Référence dossier', 'Order reference')}</dt>
                  <dd className="font-semibold text-[#0D171A] mt-0.5 tabular-nums">
                    {submittedRef}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C676E]">{pick('Localisation', 'Location')}</dt>
                  <dd className="font-semibold text-[#0D171A] mt-0.5">{country}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-3.5 py-2 text-[12px] font-medium text-[#3F4A50] hover:text-[#0D171A] cursor-pointer"
              >
                {pick('Fermer', 'Close')}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAndClose();
                  onNavigate('client-dashboard');
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-[12px] font-semibold bg-[#1D4ED8] text-white rounded-full hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                <span>{pick('Ouvrir mon Espace Client', 'Open my Client Portal')}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="pt-4 space-y-3.5" noValidate>
            {mode === 'consultation' && (
              <fieldset className="space-y-1.5">
                <legend className="text-[11.5px] font-semibold text-[#0D171A]">
                  {pick('Votre objectif principal', 'Your primary goal')}
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={projectType === 'rp_carriere'}
                    onClick={() => setProjectType('rp_carriere')}
                    className={`px-3 py-2 rounded-lg text-left text-[12px] font-semibold border transition-colors cursor-pointer ${
                      projectType === 'rp_carriere'
                        ? 'bg-[#0D171A] text-white border-[#0D171A]'
                        : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                    }`}
                  >
                    {pick('Résidence permanente + Carrière', 'Permanent Residency + Career')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={projectType === 'carriere'}
                    onClick={() => setProjectType('carriere')}
                    className={`px-3 py-2 rounded-lg text-left text-[12px] font-semibold border transition-colors cursor-pointer ${
                      projectType === 'carriere'
                        ? 'bg-[#0D171A] text-white border-[#0D171A]'
                        : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                    }`}
                  >
                    {pick('Coaching de carrière seul', 'Career coaching only')}
                  </button>
                </div>
              </fieldset>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="booking-name" className="block text-[11.5px] font-semibold text-[#0D171A]">
                  {pick('Nom complet', 'Full name')}
                </label>
                <input
                  id="booking-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  aria-invalid={fieldError === 'name'}
                  aria-describedby={error && fieldError === 'name' ? 'booking-form-error' : undefined}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={pick('Prénom Nom', 'First Last')}
                  className="w-full px-3 py-2 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="booking-email" className="block text-[11.5px] font-semibold text-[#0D171A]">
                  {pick('Courriel professionnel', 'Professional email')}
                </label>
                <input
                  id="booking-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  aria-invalid={fieldError === 'email'}
                  aria-describedby={error && fieldError === 'email' ? 'booking-form-error' : undefined}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={pick('nom@domaine.com', 'name@company.com')}
                  className="w-full px-3 py-2 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="booking-country" className="block text-[11.5px] font-semibold text-[#0D171A]">
                {pick('Pays de résidence actuel', 'Current country of residence')}
              </label>
              <select
                id="booking-country"
                name="country"
                autoComplete="country-name"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="Canada">Canada</option>
                <option value="Maroc">{pick('Maroc', 'Morocco')}</option>
                <option value="France">France</option>
                <option value="Algérie">{pick('Algérie', 'Algeria')}</option>
                <option value="Tunisie">{pick('Tunisie', 'Tunisia')}</option>
                <option value="Autre pays">{pick('Autre pays', 'Other country')}</option>
              </select>
            </div>

            {mode === 'consultation' && (
              <>
                <fieldset className="space-y-1.5">
                  <legend className="text-[11.5px] font-semibold text-[#0D171A]">
                    {pick('Mode de réservation & règlement', 'Booking & payment method')}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      aria-pressed={paymentMethod === 'card'}
                      onClick={() => setPaymentMethod('card')}
                      className={`px-2.5 py-2 rounded-lg text-[11.5px] font-semibold border flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                        paymentMethod === 'card'
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                      }`}
                    >
                      <CreditCard className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{pick('Carte bancaire', 'Credit card')}</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={paymentMethod === 'interac'}
                      onClick={() => setPaymentMethod('interac')}
                      className={`px-2.5 py-2 rounded-lg text-[11.5px] font-semibold border flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                        paymentMethod === 'interac'
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                      }`}
                    >
                      <Building2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{pick('Virement Interac', 'Interac e-Transfer')}</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={paymentMethod === 'calendar'}
                      onClick={() => setPaymentMethod('calendar')}
                      className={`px-2.5 py-2 rounded-lg text-[11.5px] font-semibold border flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                        paymentMethod === 'calendar'
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                      }`}
                    >
                      <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Google Calendar</span>
                    </button>
                  </div>
                </fieldset>

                <div className="space-y-1">
                  <label htmlFor="booking-slot" className="block text-[11.5px] font-semibold text-[#0D171A]">
                    {pick('Créneau souhaité (Google Meet · 1 heure)', 'Preferred slot (Google Meet · 1 hour)')}
                  </label>
                  <select
                    id="booking-slot"
                    name="slot"
                    value={selectedSlot}
                    onChange={(e) => setSelectedSlot(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {mode === 'workshop-waitlist' && (
              <div className="p-3 rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] flex items-start gap-2.5 text-[12px] text-[#3F4A50]">
                <Bell className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  {pick(
                    'Réservations indisponibles pour le moment. Votre inscription est enregistrée dans votre Espace Client pour recevoir un accès prioritaire dès la réouverture.',
                    'Registration is currently closed. Your priority request is saved inside your Client Portal so you are notified first when seats reopen.',
                  )}
                </p>
              </div>
            )}

            {error && (
              <p
                id="booking-form-error"
                role="alert"
                className="text-[12px] font-semibold text-[#BE123C]"
              >
                {error}
              </p>
            )}

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <p className="inline-flex items-center gap-1.5 text-[11.5px] text-[#5C676E]">
                <Lock className="w-3 h-3 text-[#1D4ED8]" aria-hidden="true" />
                <span>
                  {pick('Dossier chiffré · Accès client isolé', 'Encrypted record · Isolated client access')}
                </span>
              </p>
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-3.5 py-2 text-[12px] font-medium text-[#3F4A50] hover:text-[#0D171A] transition-colors cursor-pointer"
                >
                  {pick('Annuler', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-[12px] font-semibold bg-[#1D4ED8] text-white rounded-full hover:bg-[#1E40AF] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {submitting ? pick('Enregistrement...', 'Saving...') : headingByMode.cta}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
