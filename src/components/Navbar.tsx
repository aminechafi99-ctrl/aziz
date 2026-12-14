import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { LanguageToggle, useLanguage } from '../context/LanguageContext';
import { EDITORIAL_EASE, ScrollProgressRail } from './MotionPrimitives';
import type { AppRoute } from '../App';

interface NavbarProps {
  currentRoute: AppRoute;
  cartCount: number;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenCart: () => void;
}

export function Navbar({
  currentRoute,
  cartCount,
  onNavigate,
  onOpenCart,
}: NavbarProps) {
  const { firebaseUser, isAdmin } = useAuth();
  const { pick } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hasDarkHero =
    currentRoute === 'home' ||
    currentRoute === 'masterclass' ||
    currentRoute === 'workshop';
  const transparentDark = hasDarkHero && !scrolled && !mobileOpen;

  const handleNav = (route: AppRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  const accountRoute: AppRoute = firebaseUser
    ? isAdmin
      ? 'admin'
      : 'client-dashboard'
    : 'login';

  const accountLabel = firebaseUser
    ? isAdmin
      ? pick('Console Admin', 'Admin Console')
      : pick('Espace Client', 'Client Portal')
    : pick('Connexion', 'Sign in');

  const navLinks: Array<{
    label: string;
    route: AppRoute;
    sectionId?: string;
    active: boolean;
  }> = [
    { label: pick('Accueil', 'Home'), route: 'home', active: currentRoute === 'home' },
    {
      label: 'Masterclass',
      route: 'masterclass',
      active: currentRoute === 'masterclass',
    },
    { label: 'Workshop', route: 'workshop', active: currentRoute === 'workshop' },
    { label: pick('Packs', 'Packages'), route: 'home', sectionId: 'packs', active: false },
    {
      label: accountLabel,
      route: accountRoute,
      active: currentRoute === accountRoute,
    },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        transparentDark
          ? 'bg-[#0D171A]/95 text-white border-b border-transparent'
          : 'bg-[#FAFAF8]/95 backdrop-blur-md text-[#0D171A] border-b border-[#E2E5E9]'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4">
        {/* Zone 1: Authoritative Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex items-center gap-2 text-left whitespace-nowrap shrink-0 group cursor-pointer"
        >
          <span
            aria-hidden="true"
            className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-bold tracking-tight transition-colors ${
              transparentDark
                ? 'bg-white text-[#0D171A] group-hover:bg-[#93C5FD]'
                : 'bg-[#0D171A] text-white group-hover:bg-[#1D4ED8]'
            }`}
          >
            AC
          </span>
          <span className="font-display text-[15px] font-semibold tracking-[-0.025em]">
            Aziz Chafi
          </span>
        </button>

        {/* Zone 2: Single-line Primary Navigation */}
        <nav
          aria-label={pick('Navigation principale', 'Main navigation')}
          className="hidden md:flex items-center gap-5 lg:gap-6 text-[12px] font-medium"
        >
          {navLinks.map((link) => (
            <button
              key={`${link.route}-${link.sectionId ?? 'top'}`}
              type="button"
              onClick={() => handleNav(link.route, link.sectionId)}
              className={`relative py-0.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                link.active
                  ? transparentDark
                    ? 'text-white font-semibold'
                    : 'text-[#0D171A] font-semibold'
                  : transparentDark
                    ? 'text-[#B8C3C8] hover:text-white'
                    : 'text-[#3F4A50] hover:text-[#0D171A]'
              }`}
            >
              <span>{link.label}</span>
              {link.active && (
                <motion.span
                  layoutId="nav-active-underline"
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full ${
                    transparentDark ? 'bg-[#93C5FD]' : 'bg-[#1D4ED8]'
                  }`}
                />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Language Switch + Primary Bag Action */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <LanguageToggle
            layoutId="navbar-lang-desktop"
            tone={transparentDark ? 'dark' : 'light'}
          />

          <button
            type="button"
            onClick={onOpenCart}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11.5px] font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              transparentDark
                ? 'bg-[#1D4ED8] text-white hover:bg-[#2563EB]'
                : 'bg-[#0D171A] text-white hover:bg-[#1D4ED8]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{pick('Panier', 'Bag')}</span>
            <span className="tabular-nums opacity-90">({cartCount})</span>
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="md:hidden flex items-center gap-1.5">
          <LanguageToggle
            layoutId="navbar-lang-mobile"
            compact
            tone={transparentDark ? 'dark' : 'light'}
          />
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={pick(`Ouvrir le panier (${cartCount})`, `Open bag (${cartCount})`)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-semibold rounded-full whitespace-nowrap cursor-pointer ${
              transparentDark
                ? 'bg-[#1D4ED8] text-white'
                : 'bg-[#0D171A] text-white'
            }`}
          >
            <ShoppingBag className="w-3 h-3" aria-hidden="true" />
            <span className="tabular-nums">{cartCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen
                ? pick('Fermer le menu', 'Close menu')
                : pick('Ouvrir le menu', 'Open menu')
            }
            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
              transparentDark
                ? 'text-white hover:bg-white/10'
                : 'text-[#0D171A] hover:bg-[#F2F3F5]'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <ScrollProgressRail />

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label={pick('Navigation mobile', 'Mobile navigation')}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="md:hidden border-t border-[#E2E5E9] bg-[#FAFAF8] text-[#0D171A] px-4 py-3 space-y-0.5 shadow-lg"
          >
            {navLinks.map((link) => (
              <button
                key={`mobile-${link.route}-${link.sectionId ?? 'top'}`}
                type="button"
                onClick={() => handleNav(link.route, link.sectionId)}
                className={`block w-full text-left py-2 text-[13px] font-medium cursor-pointer ${
                  link.active ? 'text-[#1D4ED8] font-semibold' : 'text-[#3F4A50]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
