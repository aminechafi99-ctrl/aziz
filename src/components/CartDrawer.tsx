import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  Check,
  Lock,
  ShieldCheck,
  CreditCard,
  Building2,
  Calendar,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { submitCheckoutTransaction } from '../lib/saasService';
import type { AppRoute } from '../App';

import consultationImg from '../assets/images/product_consultation_desk_1797033271430.jpg';
import masterclassImg from '../assets/images/product_masterclass_blueprint_1797033272421.jpg';
import workshopImg from '../assets/images/product_workshop_workbook_1797033272420.jpg';
import blueprintHeroImg from '../assets/images/hero_executive_blueprint_1797035754222.jpg';
import elitePackImg from '../assets/images/product_elite_pack_1797035754446.jpg';

export const PRODUCT_IMAGES = {
  consultation: consultationImg,
  masterclass: masterclassImg,
  workshop: workshopImg,
  blueprintHero: blueprintHeroImg,
  elitePack: elitePackImg,
} as const;

export type CartProductType = 'consultation' | 'masterclass' | 'workshop';

export interface CartItem {
  id: CartProductType;
  title: string;
  subtitle: string;
  priceCad: number;
  image: string;
  variantLabel?: string;
  projectScope?: 'carriere' | 'rp_carriere';
  slot?: string;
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

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onAddItem: (item: CartItem) => void;
  onRemoveItem: (id: CartProductType) => void;
  onClearCart: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onAddItem,
  onRemoveItem,
  onClearCart,
  onNavigate,
}: CartDrawerProps) {
  const { firebaseUser, profile, platformSettings, signIn } = useAuth();
  const { lang, pick } = useLanguage();
  const timeSlots = TIME_SLOTS_BY_LANG[lang];
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [fullName, setFullName] = useState(
    profile?.displayName || firebaseUser?.displayName || '',
  );
  const [email, setEmail] = useState(profile?.email || firebaseUser?.email || '');
  const [country, setCountry] = useState(profile?.country || 'Canada');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'interac' | 'calendar'>(
    'card',
  );
  const [selectedSlot, setSelectedSlot] = useState<string>(timeSlots[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState<'name' | 'email' | null>(null);
  const [orderRefs, setOrderRefs] = useState<string[] | null>(null);
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [emailStatuses, setEmailStatuses] = useState<
    Array<{ type: string; status: 'sent' | 'failed' }>
  >([]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open]);

  const subtotal = items.reduce((sum, item) => sum + item.priceCad, 0);
  const hasConsultation = items.some((i) => i.id === 'consultation');
  const hasMasterclass = items.some((i) => i.id === 'masterclass');

  const handleQuickAddMasterclass = () => {
    onAddItem({
      id: 'masterclass',
      title: 'Masterclass +100K Canadian',
      subtitle: platformSettings.masterclassDateLabel,
      priceCad: platformSettings.masterclassPriceCad,
      image: PRODUCT_IMAGES.masterclass,
      variantLabel: pick('90 min en direct · Google Meet', '90 min live · Google Meet'),
    });
  };

  const handleQuickAddConsultation = () => {
    onAddItem({
      id: 'consultation',
      title: pick('Consultation Stratégique 1-on-1', '1-on-1 Strategic Consultation'),
      subtitle: pick(
        '1 heure avec Aziz Chafi · Google Meet',
        '1 hour with Aziz Chafi · Google Meet',
      ),
      priceCad: platformSettings.consultationPriceCad,
      image: PRODUCT_IMAGES.consultation,
      variantLabel: pick('RP + Carrière', 'PR + Career'),
      projectScope: 'rp_carriere',
      slot: timeSlots[0],
    });
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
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
            'Connectez-vous avec Google pour finaliser votre commande et recevoir votre accès client.',
            'Sign in with Google to complete your order and unlock your client portal.',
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
        pick(
          'Veuillez saisir une adresse courriel valide.',
          'Please enter a valid email address.',
        ),
      );
      return;
    }

    setSubmitting(true);
    try {
      const provider =
        paymentMethod === 'interac'
          ? 'interac'
          : paymentMethod === 'calendar'
            ? 'calendar'
            : 'stripe';

      const result = await submitCheckoutTransaction({
        clientId: activeUser.uid,
        customerName: resolvedName,
        customerEmail: resolvedEmail,
        country,
        paymentProvider: provider,
        items: items.map((item) => ({
          id: item.id,
          title: item.title,
          priceCad: item.priceCad,
          projectScope: item.projectScope ?? 'rp_carriere',
          scheduledSlot:
            item.id === 'consultation'
              ? item.slot || selectedSlot
              : item.id === 'masterclass'
                ? platformSettings.masterclassDateLabel
                : pick('Session Workshop 60 %', 'Workshop 60% Session'),
        })),
      });

      setFullName(resolvedName);
      setEmail(resolvedEmail);
      setConfirmedTotal(subtotal);
      setEmailStatuses(result.emailStatuses);
      onClearCart();

      if (result.stripeCheckoutUrl) {
        window.location.assign(result.stripeCheckoutUrl);
        return;
      }

      setOrderRefs(result.orderRefs);
    } catch {
      setError(
        pick(
          'Impossible de finaliser la commande. Veuillez réessayer.',
          'Unable to complete checkout. Please try again.',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setOrderRefs(null);
    setEmailStatuses([]);
    setError('');
    setFieldError(null);
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    onClose();
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
      className="fixed inset-y-0 right-0 ml-auto m-0 h-dvh max-h-dvh w-full max-w-sm bg-white text-[#0D171A] border-l border-[#E2E5E9] p-0 mercury-shadow"
    >
      <div className="h-full flex flex-col bg-white">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#E2E5E9] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="font-display text-base font-semibold text-[#0D171A]"
            >
              {pick('Votre panier', 'Your bag')}
            </h2>
            <span className="text-[12px] text-[#5C676E] tabular-nums">({items.length})</span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={pick('Fermer le panier', 'Close bag')}
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#5C676E] hover:text-[#0D171A] hover:bg-[#F2F3F5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {orderRefs ? (
            <div className="space-y-4 py-1">
              <div className="p-4 rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#0F766E] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-base font-semibold text-[#0D171A]">
                      {pick('Commande confirmée', 'Order confirmed')}
                    </p>
                    <p className="text-[11.5px] text-[#3F4A50]">
                      {pick(
                        'Synchronisée dans votre Espace Client',
                        'Synced to your Client Portal',
                      )}
                    </p>
                  </div>
                </div>

                <p className="text-[12px] text-[#3F4A50] leading-relaxed">
                  {pick('Merci', 'Thank you')}{' '}
                  <strong className="text-[#0D171A]">{fullName}</strong>.{' '}
                  {pick(
                    'Votre réservation a été enregistrée et transmise à Aziz Chafi. Vous retrouverez vos liens Google Meet et votre suivi dans votre espace privé.',
                    'Your booking has been saved and shared with Aziz Chafi. You will find your Google Meet links and roadmap inside your private portal.',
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
                          <span className="text-[#0D171A] font-medium">{email}</span> (historique visible dans votre Espace Client).
                        </>,
                        <>
                          Confirmation emails logged for{' '}
                          <span className="text-[#0D171A] font-medium">{email}</span> (history visible in your Client Portal).
                        </>,
                      )}
                    </span>
                  )}
                </div>

                <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E5E9] text-[11.5px]">
                  <div>
                    <dt className="text-[#5C676E]">{pick('Référence', 'Reference')}</dt>
                    <dd className="font-semibold text-[#0D171A] mt-0.5 truncate tabular-nums">
                      {orderRefs[0]}
                    </dd>
                  </div>
                  <div className="text-right">
                    <dt className="text-[#5C676E]">{pick('Total', 'Total')}</dt>
                    <dd className="font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                      ${confirmedTotal} CAD
                    </dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onNavigate('client-dashboard');
                }}
                className="w-full py-2.5 px-5 rounded-full bg-[#1D4ED8] text-white text-[12.5px] font-semibold hover:bg-[#1E40AF] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{pick('Ouvrir mon Espace Client', 'Open my Client Portal')}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-9 h-9 mx-auto rounded-full bg-[#F2F3F5] border border-[#E2E5E9] flex items-center justify-center text-[#5C676E]">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-base font-semibold text-[#0D171A]">
                  {pick('Votre panier est vide', 'Your bag is empty')}
                </p>
                <p className="text-[12px] text-[#3F4A50] max-w-xs mx-auto">
                  {pick(
                    'Démarrez par une Consultation Stratégique 1-on-1 ou réservez votre place à la prochaine Masterclass +100K.',
                    'Start with a 1-on-1 Strategic Consultation or reserve your seat for the next +100K Masterclass.',
                  )}
                </p>
              </div>
              <div className="space-y-2 pt-1 text-left">
                <button
                  type="button"
                  onClick={handleQuickAddConsultation}
                  className="w-full p-2.5 rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] transition-colors flex items-center justify-between gap-2.5 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={PRODUCT_IMAGES.consultation}
                      alt={pick('Consultation Stratégique', 'Strategic Consultation')}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-[#0D171A] truncate">
                        {pick('Consultation Stratégique (1h)', 'Strategic Consultation (1h)')}
                      </p>
                      <p className="text-[11.5px] text-[#1D4ED8] font-semibold tabular-nums">
                        ${platformSettings.consultationPriceCad} CAD
                      </p>
                    </div>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleQuickAddMasterclass}
                  className="w-full p-2.5 rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] hover:border-[#1D4ED8] transition-colors flex items-center justify-between gap-2.5 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={PRODUCT_IMAGES.masterclass}
                      alt="Masterclass +100K Canadian"
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-[#0D171A] truncate">
                        Masterclass +100K Canadian
                      </p>
                      <p className="text-[11.5px] text-[#1D4ED8] font-semibold tabular-nums">
                        ${platformSettings.masterclassPriceCad} CAD
                      </p>
                    </div>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[#E2E5E9]">
                {items.map((item) => (
                  <li key={item.id} className="py-3 first:pt-0 flex gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-12 h-12 rounded-lg object-cover border border-[#E2E5E9] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[12.5px] font-semibold text-[#0D171A] leading-snug">
                          {item.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={pick(`Retirer ${item.title}`, `Remove ${item.title}`)}
                          className="p-1 text-[#5C676E] hover:text-[#BE123C] transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11.5px] text-[#5C676E]">{item.subtitle}</p>
                      {item.variantLabel && (
                        <p className="text-[11.5px] font-medium text-[#3F4A50]">
                          {pick('Option', 'Option')}: {item.variantLabel}
                        </p>
                      )}
                      <p className="text-[12.5px] font-semibold text-[#0D171A] tabular-nums pt-0.5">
                        ${item.priceCad} CAD
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {!(hasConsultation && hasMasterclass) && (
                <div className="p-3 rounded-xl bg-[#F2F3F5] border border-[#E2E5E9] space-y-2">
                  <p className="text-[11.5px] font-semibold text-[#0D171A]">
                    {pick('Souvent réservé ensemble', 'Frequently booked together')}
                  </p>
                  {!hasMasterclass ? (
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[#0D171A] truncate">
                          Masterclass +100K Canadian
                        </p>
                        <p className="text-[11px] text-[#5C676E] tabular-nums">
                          {pick('90 min en direct', '90 min live')} · ${platformSettings.masterclassPriceCad} CAD
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleQuickAddMasterclass}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white border border-[#0D171A] text-[#0D171A] hover:bg-[#0D171A] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {pick('+ Ajouter', '+ Add')}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[#0D171A] truncate">
                          {pick('Consultation Stratégique 1-on-1', '1-on-1 Strategic Consultation')}
                        </p>
                        <p className="text-[11px] text-[#5C676E] tabular-nums">
                          {pick('1h privée', '1h private')} · ${platformSettings.consultationPriceCad} CAD
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleQuickAddConsultation}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white border border-[#0D171A] text-[#0D171A] hover:bg-[#0D171A] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {pick('+ Ajouter', '+ Add')}
                      </button>
                    </div>
                  )}
                </div>
              )}

              <form
                id="cart-checkout-form"
                onSubmit={(e) => void handleCheckout(e)}
                className="space-y-3 pt-3 border-t border-[#E2E5E9]"
                noValidate
              >
                <p className="text-[12.5px] font-semibold text-[#0D171A]">
                  {pick('Vos coordonnées de confirmation', 'Your confirmation details')}
                </p>

                <div className="space-y-2.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="cart-full-name"
                      className="block text-[11.5px] font-semibold text-[#0D171A]"
                    >
                      {pick('Nom complet', 'Full name')}
                    </label>
                    <input
                      id="cart-full-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      aria-invalid={fieldError === 'name'}
                      aria-describedby={error && fieldError === 'name' ? 'cart-form-error' : undefined}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={pick('Prénom Nom', 'First Last')}
                      className="w-full px-3 py-1.5 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="cart-email"
                      className="block text-[11.5px] font-semibold text-[#0D171A]"
                    >
                      {pick('Courriel professionnel', 'Professional email')}
                    </label>
                    <input
                      id="cart-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      aria-invalid={fieldError === 'email'}
                      aria-describedby={error && fieldError === 'email' ? 'cart-form-error' : undefined}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={pick('nom@domaine.com', 'name@company.com')}
                      className="w-full px-3 py-1.5 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="cart-country"
                      className="block text-[11.5px] font-semibold text-[#0D171A]"
                    >
                      {pick('Pays de résidence', 'Country of residence')}
                    </label>
                    <select
                      id="cart-country"
                      name="country"
                      autoComplete="country-name"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg text-[12.5px] text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                    >
                      <option value="Canada">Canada</option>
                      <option value="Maroc">{pick('Maroc', 'Morocco')}</option>
                      <option value="France">France</option>
                      <option value="Algérie">{pick('Algérie', 'Algeria')}</option>
                      <option value="Tunisie">{pick('Tunisie', 'Tunisia')}</option>
                      <option value="Autre pays">{pick('Autre pays', 'Other country')}</option>
                    </select>
                  </div>
                </div>

                {hasConsultation && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="cart-slot"
                        className="block text-[11.5px] font-semibold text-[#0D171A]"
                      >
                        {pick('Créneau Consultation (Google Meet)', 'Consultation Time Slot (Google Meet)')}
                      </label>
                      <select
                        id="cart-slot"
                        name="slot"
                        value={selectedSlot}
                        onChange={(e) => setSelectedSlot(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg text-[12px] font-medium text-[#0D171A] bg-[#F2F3F5] border border-[#E2E5E9]"
                      >
                        {timeSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>

                    <fieldset className="space-y-1.5">
                      <legend className="text-[11.5px] font-semibold text-[#0D171A]">
                        {pick('Mode de règlement', 'Payment method')}
                      </legend>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          aria-pressed={paymentMethod === 'card'}
                          onClick={() => setPaymentMethod('card')}
                          className={`py-1.5 px-2 rounded-lg text-[11.5px] font-semibold border flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                            paymentMethod === 'card'
                              ? 'bg-[#0D171A] text-white border-[#0D171A]'
                              : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                          }`}
                        >
                          <CreditCard className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{pick('Carte', 'Card')}</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={paymentMethod === 'interac'}
                          onClick={() => setPaymentMethod('interac')}
                          className={`py-1.5 px-2 rounded-lg text-[11.5px] font-semibold border flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                            paymentMethod === 'interac'
                              ? 'bg-[#0D171A] text-white border-[#0D171A]'
                              : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                          }`}
                        >
                          <Building2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Interac</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={paymentMethod === 'calendar'}
                          onClick={() => setPaymentMethod('calendar')}
                          className={`py-1.5 px-2 rounded-lg text-[11.5px] font-semibold border flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                            paymentMethod === 'calendar'
                              ? 'bg-[#0D171A] text-white border-[#0D171A]'
                              : 'bg-[#F2F3F5] text-[#3F4A50] border-[#E2E5E9] hover:border-[#1D4ED8]'
                          }`}
                        >
                          <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Calendar</span>
                        </button>
                      </div>
                    </fieldset>
                  </div>
                )}

                {error && (
                  <p
                    id="cart-form-error"
                    role="alert"
                    className="text-[11.5px] font-semibold text-[#BE123C]"
                  >
                    {error}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {!orderRefs && items.length > 0 && (
          <div className="px-4 py-3.5 border-t border-[#E2E5E9] bg-[#F2F3F5] space-y-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[12px] font-medium text-[#3F4A50]">
                {pick('Sous-total', 'Subtotal')}
              </span>
              <span className="text-base font-bold text-[#0D171A] tabular-nums">
                ${subtotal} CAD
              </span>
            </div>
            {hasConsultation && (
              <p className="text-[11.5px] text-[#0F766E] font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {pick(
                    `Les ${platformSettings.consultationPriceCad} CAD sont déduits si vous choisissez un pack RP + Carrière.`,
                    `$${platformSettings.consultationPriceCad} CAD is credited if you upgrade to a PR + Career package.`,
                  )}
                </span>
              </p>
            )}
            <button
              type="submit"
              form="cart-checkout-form"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-full bg-[#1D4ED8] text-white text-[12.5px] font-semibold hover:bg-[#1E40AF] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {submitting
                  ? pick('Validation en cours...', 'Processing checkout...')
                  : !firebaseUser
                    ? pick(
                        `Continuer avec Google · ${subtotal} $ CAD`,
                        `Continue with Google · $${subtotal} CAD`,
                      )
                    : pick(
                        `Finaliser la commande · ${subtotal} $ CAD`,
                        `Complete order · $${subtotal} CAD`,
                      )}
              </span>
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
