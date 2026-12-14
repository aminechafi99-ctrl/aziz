import { ChevronRight } from 'lucide-react';
import { getLocalizedSiteData } from '../data/siteContentEn';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { FadeLift } from './MotionPrimitives';
import type { AppRoute } from '../App';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenConsultation: () => void;
}

export function Footer({ onNavigate, onOpenConsultation }: FooterProps) {
  const { firebaseUser, isAdmin, platformSettings } = useAuth();
  const { lang, pick } = useLanguage();
  const { siteConfig } = getLocalizedSiteData(lang);

  return (
    <footer className="bg-[#F2F3F5] text-[#3F4A50] border-t border-[#E2E5E9]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-10">
        <FadeLift>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-7 border-b border-[#E2E5E9]">
            <div className="md:col-span-5 space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-2 text-left cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-md bg-[#0D171A] text-white flex items-center justify-center text-[11px] font-bold"
                >
                  AC
                </span>
                <span className="font-display text-[15px] font-semibold text-[#0D171A] tracking-tight">
                  {siteConfig.brandName}
                </span>
              </button>
              <p className="text-[12px] leading-relaxed text-[#3F4A50] max-w-sm">
                {pick(
                  'Stratégie de Carrière & Résidence Permanente au Canada. Accompagnement exécutif, Masterclass en direct, Workshop 60 % et Espace Client privé.',
                  'Canadian Career Strategy & Permanent Residence. Executive coaching, live Masterclass, 60% Workshop, and private Client Portal.',
                )}
              </p>
              <p className="text-[11px] font-medium text-[#5C676E]">
                {siteConfig.regions.join(' · ')}
              </p>
            </div>

            <nav
              aria-label={pick('Liens du pied de page', 'Footer navigation')}
              className="md:col-span-3 space-y-2.5"
            >
              <p className="text-[11.5px] font-semibold text-[#0D171A]">
                {pick('Programmes', 'Programs')}
              </p>
              <ul className="space-y-1.5 text-[12px]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="text-[#3F4A50] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                  >
                    {pick('Accueil & Catalogue +100K', 'Home & +100K Catalog')}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('masterclass')}
                    className="text-[#3F4A50] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                  >
                    {pick('Masterclass +100K Canadian', '+100K Canadian Masterclass')}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('workshop')}
                    className="text-[#3F4A50] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                  >
                    Workshop 60% to Market-Ready
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        firebaseUser
                          ? isAdmin
                            ? 'admin'
                            : 'client-dashboard'
                          : 'login',
                      )
                    }
                    className="font-semibold text-[#1D4ED8] hover:text-[#0D171A] transition-colors cursor-pointer"
                  >
                    {firebaseUser
                      ? isAdmin
                        ? pick('Console Administrateur', 'Admin Console')
                        : pick('Mon Espace Client', 'My Client Portal')
                      : pick('Espace Client & Connexion', 'Client Portal & Sign in')}
                  </button>
                </li>
              </ul>
            </nav>

            <div className="md:col-span-4 space-y-2.5">
              <p className="text-[11.5px] font-semibold text-[#0D171A]">
                {pick('Point de départ', 'Starting Point')}
              </p>
              <p className="text-[12px] text-[#3F4A50] leading-relaxed">
                {pick(
                  `Consultation Stratégique 1-on-1 (1 heure sur Google Meet, ${platformSettings.consultationPriceCad} $ CAD). Déduite automatiquement si vous poursuivez avec un pack RP + Carrière.`,
                  `1-on-1 Strategic Consultation (1 hour live on Google Meet, $${platformSettings.consultationPriceCad} CAD). Automatically credited toward any PR + Career package.`,
                )}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onOpenConsultation}
                  className="group inline-flex items-center gap-1 px-4 py-2 text-[11.5px] font-semibold bg-[#1D4ED8] text-white rounded-full hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{pick('Réserver la consultation', 'Book Consultation')}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className="w-3 h-3 transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </div>
          </div>
        </FadeLift>

        <div className="pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11.5px] text-[#5C676E]">
          <p className="font-editorial text-[13px] font-medium text-[#0D171A]">
            Remember, with Aziz, careers rise with ease.
          </p>
          <p>
            © {new Date().getFullYear()} Aziz Chafi.{' '}
            {pick('Tous droits réservés.', 'All rights reserved.')}
          </p>
        </div>
      </div>
    </footer>
  );
}
