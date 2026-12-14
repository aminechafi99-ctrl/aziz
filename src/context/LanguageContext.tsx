import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { motion } from 'motion/react';
import { Globe } from 'lucide-react';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import type {
  AdminNotificationType,
  ApplicationChannel,
  ApplicationStage,
  BookingStatus,
  BookingType,
  EmailDeliveryStatus,
  EmailType,
  ImmigrationTrack,
  OrderStatus,
  PackTier,
  PaymentLifecycleStatus,
  RefundStatus,
  SessionStatus,
} from '../lib/saasTypes';

export type SiteLanguage = 'fr' | 'en';

const STORAGE_KEY = 'aziz_site_lang';

function readInitialLanguage(): SiteLanguage {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'fr') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'fr';
}

interface LanguageContextValue {
  lang: SiteLanguage;
  setLang: (next: SiteLanguage) => void;
  toggleLang: () => void;
  pick: <T>(fr: T, en: T) => T;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<SiteLanguage>(() => readInitialLanguage());

  const setLang = useCallback((next: SiteLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage restriction
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'fr' ? 'en' : 'fr');
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const pick = useCallback(
    <T,>(fr: T, en: T): T => (lang === 'fr' ? fr : en),
    [lang],
  );

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, pick }),
    [lang, setLang, toggleLang, pick],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

interface LanguageToggleProps {
  layoutId?: string;
  compact?: boolean;
  tone?: 'light' | 'dark';
}

export function LanguageToggle({
  layoutId = 'site-lang-indicator',
  compact = false,
  tone = 'light',
}: LanguageToggleProps) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label={lang === 'fr' ? 'Choisir la langue' : 'Select language'}
      className={`inline-flex items-center rounded-full border p-0.5 shrink-0 whitespace-nowrap ${
        tone === 'dark'
          ? 'bg-white/10 border-white/20'
          : 'bg-[#F2F3F5] border-[#E2E5E9]'
      } ${compact ? 'gap-0.5' : 'gap-0.5'}`}
    >
      {!compact && (
        <Globe
          aria-hidden="true"
          className={`w-3 h-3 ml-1.5 mr-0.5 hidden sm:block shrink-0 ${
            tone === 'dark' ? 'text-[#B8C3C8]' : 'text-[#5C676E]'
          }`}
        />
      )}
      {(['fr', 'en'] as const).map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            className={`relative px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? tone === 'dark'
                  ? 'text-[#0D171A]'
                  : 'text-white'
                : tone === 'dark'
                  ? 'text-[#B8C3C8] hover:text-white'
                  : 'text-[#3F4A50] hover:text-[#0D171A]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className={`absolute inset-0 rounded-full ${
                  tone === 'dark' ? 'bg-white' : 'bg-[#0D171A]'
                }`}
              />
            )}
            <span className="relative z-10">{code.toUpperCase()}</span>
          </button>
        );
      })}
    </div>
  );
}

// --- Bilingual SaaS Label Maps ---

export function getPackLabels(lang: SiteLanguage): Record<PackTier, string> {
  if (lang === 'en') {
    return {
      consultation: 'Strategic Consultation',
      pack1: 'Package 1 · Positioning',
      pack2: 'Package 2 · Market Access',
      pack3: 'Package 3 · Offer Signed',
      rp_plus_carriere: 'PR + Elite Career',
    };
  }
  return {
    consultation: 'Consultation Stratégique',
    pack1: 'Pack 1 · Positionnement',
    pack2: 'Pack 2 · Accès Marché',
    pack3: 'Pack 3 · Signature Contrat',
    rp_plus_carriere: 'RP + Carrière Élite',
  };
}

export function getTrackLabels(lang: SiteLanguage): Record<ImmigrationTrack, string> {
  if (lang === 'en') {
    return {
      carriere_seule: 'Career coaching only',
      entree_express: 'Express Entry',
      pnp_provincial: 'Provincial Nominee (PNP)',
      deja_au_canada: 'Already in Canada',
    };
  }
  return {
    carriere_seule: 'Coaching carrière seul',
    entree_express: 'Entrée Express',
    pnp_provincial: 'Programme Provincial (PNP)',
    deja_au_canada: 'Déjà au Canada',
  };
}

export function getBookingTypeLabels(lang: SiteLanguage): Record<BookingType, string> {
  if (lang === 'en') {
    return {
      consultation: 'Consultation (1h)',
      masterclass: '+100K Masterclass',
      workshop_waitlist: 'Workshop Priority List',
    };
  }
  return {
    consultation: 'Consultation (1h)',
    masterclass: 'Masterclass +100K',
    workshop_waitlist: 'Liste d’attente Workshop',
  };
}

export function getBookingStatusLabels(lang: SiteLanguage): Record<BookingStatus, string> {
  if (lang === 'en') {
    return {
      pending: 'Pending',
      confirmed: 'Confirmed',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
  }
  return {
    pending: 'En attente',
    confirmed: 'Confirmée',
    completed: 'Terminée',
    cancelled: 'Annulée',
  };
}

export function getPaymentStatusLabels(
  lang: SiteLanguage,
): Record<PaymentLifecycleStatus, string> {
  if (lang === 'en') {
    return {
      pending: 'Pending',
      succeeded: 'Succeeded',
      failed: 'Failed',
      refunded: 'Refunded',
    };
  }
  return {
    pending: 'En attente',
    succeeded: 'Réussi',
    failed: 'Échoué',
    refunded: 'Remboursé',
  };
}

export function getOrderStatusLabels(lang: SiteLanguage): Record<OrderStatus, string> {
  if (lang === 'en') {
    return {
      pending: 'Pending',
      paid: 'Paid',
      failed: 'Failed',
      refunded: 'Refunded',
      cancelled: 'Cancelled',
    };
  }
  return {
    pending: 'En attente',
    paid: 'Payée',
    failed: 'Échouée',
    refunded: 'Remboursée',
    cancelled: 'Annulée',
  };
}

export function getRefundStatusLabels(lang: SiteLanguage): Record<RefundStatus, string> {
  if (lang === 'en') {
    return {
      none: 'None',
      partial: 'Partial',
      refunded: 'Refunded',
    };
  }
  return {
    none: 'Aucun',
    partial: 'Partiel',
    refunded: 'Remboursé',
  };
}

export function getEmailTypeLabels(lang: SiteLanguage): Record<EmailType, string> {
  if (lang === 'en') {
    return {
      thank_you: 'Thank-you email',
      order_confirmation: 'Order confirmation',
      payment_receipt: 'Payment receipt',
      masterclass_access: 'Masterclass access',
      workshop_access: 'Workshop access',
      consultation_confirmation: 'Consultation confirmation',
    };
  }
  return {
    thank_you: 'Email de remerciement',
    order_confirmation: 'Confirmation de commande',
    payment_receipt: 'Reçu de paiement',
    masterclass_access: 'Accès Masterclass',
    workshop_access: 'Accès Workshop',
    consultation_confirmation: 'Confirmation Consultation',
  };
}

export function getEmailDeliveryLabels(
  lang: SiteLanguage,
): Record<EmailDeliveryStatus, string> {
  if (lang === 'en') {
    return {
      pending: 'Queued',
      sent: 'Sent (API)',
      delivered: 'Delivered (Webhook)',
      bounced: 'Bounced',
      opened: 'Opened (Webhook)',
      clicked: 'Clicked (Webhook)',
      failed: 'Failed',
      retried: 'Retried',
    };
  }
  return {
    pending: 'En file d’attente',
    sent: 'Envoyé (API)',
    delivered: 'Livré (Webhook)',
    bounced: 'Rebond (Bounced)',
    opened: 'Ouvert (Webhook)',
    clicked: 'Cliqué (Webhook)',
    failed: 'Échoué',
    retried: 'Relancé',
  };
}

export function getNotificationTypeLabels(
  lang: SiteLanguage,
): Record<AdminNotificationType, string> {
  if (lang === 'en') {
    return {
      payment_succeeded: 'New payment',
      customer_registered: 'New client',
      email_failed: 'Email failure',
      refund_occurred: 'Refund',
      consultation_booked: 'Consultation booked',
    };
  }
  return {
    payment_succeeded: 'Nouveau paiement',
    customer_registered: 'Nouveau client',
    email_failed: 'Échec courriel',
    refund_occurred: 'Remboursement',
    consultation_booked: 'Consultation réservée',
  };
}

export function getChannelLabels(lang: SiteLanguage): Record<ApplicationChannel, string> {
  if (lang === 'en') {
    return {
      ats_direct: 'Direct ATS',
      marche_cache: 'Hidden Market',
      linkedin_decideur: 'LinkedIn Decision-Maker',
      reference: 'Internal Referral',
    };
  }
  return {
    ats_direct: 'ATS Direct',
    marche_cache: 'Marché caché',
    linkedin_decideur: 'Décideur LinkedIn',
    reference: 'Référence interne',
  };
}

export function getStageLabels(lang: SiteLanguage): Record<ApplicationStage, string> {
  if (lang === 'en') {
    return {
      cible: 'Target Role',
      cv_ats_envoye: 'ATS Resume Sent',
      entretien_rh: 'HR Interview',
      entretien_final: 'Final Interview',
      offre_recue: 'Offer Received',
      signe: 'Contract Signed',
      cloture: 'Closed',
    };
  }
  return {
    cible: 'Poste ciblé',
    cv_ats_envoye: 'CV ATS envoyé',
    entretien_rh: 'Entretien RH',
    entretien_final: 'Entretien final',
    offre_recue: 'Offre reçue',
    signe: 'Contrat signé',
    cloture: 'Clôturé',
  };
}

export function getSessionStatusLabels(lang: SiteLanguage): Record<SessionStatus, string> {
  if (lang === 'en') {
    return {
      scheduled: 'Scheduled',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
  }
  return {
    scheduled: 'Planifiée',
    completed: 'Terminée',
    cancelled: 'Annulée',
  };
}
