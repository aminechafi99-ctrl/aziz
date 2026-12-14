import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useAuth } from './context/AuthContext';
import { useLanguage } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BookingModal, type BookingModalMode } from './components/BookingModal';
import {
  CartDrawer,
  type CartItem,
  type CartProductType,
} from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { MasterclassPage } from './pages/MasterclassPage';
import { WorkshopPage } from './pages/WorkshopPage';
import { LoginPage } from './pages/LoginPage';
import { ClientDashboard } from './pages/ClientDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

export type AppRoute =
  | 'home'
  | 'masterclass'
  | 'workshop'
  | 'login'
  | 'client-dashboard'
  | 'admin';

function getRouteFromLocation(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (hash === 'masterclass') return 'masterclass';
  if (hash === 'workshop') return 'workshop';
  if (hash === 'login') return 'login';
  if (hash === 'dashboard' || hash === 'client-dashboard') return 'client-dashboard';
  if (hash === 'admin') return 'admin';
  return 'home';
}

export default function App() {
  const { authReady, firebaseUser, isAdmin, loadingProfile } = useAuth();
  const { lang, pick } = useLanguage();
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    getRouteFromLocation(),
  );
  const [modalMode, setModalMode] = useState<BookingModalMode>(null);
  const [modalNote, setModalNote] = useState<string | undefined>(undefined);
  const [modalInitialEmail, setModalInitialEmail] = useState<string | undefined>(
    undefined,
  );
  const [modalPaymentMethod, setModalPaymentMethod] = useState<
    'card' | 'interac' | 'calendar'
  >('card');

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const handleAddToCart = useCallback((item: CartItem, openDrawer = true) => {
    setCartItems((prev) => {
      const exists = prev.some((existing) => existing.id === item.id);
      if (exists) {
        return prev.map((existing) => (existing.id === item.id ? item : existing));
      }
      return [...prev, item];
    });
    if (openDrawer) {
      setCartOpen(true);
    }
  }, []);

  const handleRemoveFromCart = useCallback((id: CartProductType) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentRoute(getRouteFromLocation());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutState = params.get('checkout');
    const sessionId = params.get('session_id');
    if (checkoutState === 'success' || checkoutState === 'cancel') {
      if (checkoutState === 'success' && sessionId) {
        try {
          window.sessionStorage.setItem('aziz_checkout_session_id', sessionId);
        } catch {
          // Ignore storage restrictions
        }
      }
      const cleanUrl = `${window.location.pathname}${
        checkoutState === 'success' ? '#dashboard' : '#accueil'
      }`;
      window.history.replaceState(null, '', cleanUrl);
      if (checkoutState === 'success') {
        setCurrentRoute('client-dashboard');
      }
    }
  }, []);

  useEffect(() => {
    const titles: Record<AppRoute, string> =
      lang === 'en'
        ? {
            home: 'Aziz Chafi · Home · +100K Career & Immigration Coaching',
            masterclass: '+100K Canadian Masterclass · The Blueprint · Aziz Chafi',
            workshop: 'The 60% to Market-Ready Experience · Workshop · Aziz Chafi',
            login: 'Sign in · Client Portal & Admin Console · Aziz Chafi',
            'client-dashboard': 'Client Portal · Aziz Chafi',
            admin: 'Admin Console · Aziz Chafi',
          }
        : {
            home: 'Aziz Chafi · Accueil · Coaching Carrière & Immigration +100K',
            masterclass: 'Masterclass +100K Canadian · Le Blueprint · Aziz Chafi',
            workshop: 'The 60% to Market-Ready Experience · Workshop · Aziz Chafi',
            login: 'Connexion · Espace Client & Console Admin · Aziz Chafi',
            'client-dashboard': 'Espace Client · Aziz Chafi',
            admin: 'Console Administrateur · Aziz Chafi',
          };
    document.title = titles[currentRoute];
  }, [currentRoute, lang]);

  const handleNavigate = useCallback((route: AppRoute, sectionId?: string) => {
    setCurrentRoute(route);
    const hashMap: Record<AppRoute, string> = {
      home: '#accueil',
      masterclass: '#masterclass',
      workshop: '#workshop',
      login: '#login',
      'client-dashboard': '#dashboard',
      admin: '#admin',
    };
    const targetHash = hashMap[route];
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }

    if (sectionId) {
      let attempts = 0;
      const scrollToTarget = () => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        attempts += 1;
        if (attempts < 12) {
          window.setTimeout(scrollToTarget, 60);
        }
      };
      window.setTimeout(scrollToTarget, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openConsultation = useCallback(
    (options?: {
      note?: string;
      email?: string;
      paymentMethod?: 'card' | 'interac' | 'calendar';
    }) => {
      setModalNote(options?.note);
      setModalInitialEmail(options?.email);
      setModalPaymentMethod(options?.paymentMethod ?? 'card');
      setModalMode('consultation');
    },
    [],
  );

  const openMasterclassBooking = useCallback(() => {
    setModalNote(pick('Masterclass +100K Canadian', '+100K Canadian Masterclass'));
    setModalInitialEmail(undefined);
    setModalMode('masterclass');
  }, [pick]);

  const openWorkshopWaitlist = useCallback(() => {
    setModalNote('The 60% to Market-Ready Experience ($290 CAD)');
    setModalInitialEmail(undefined);
    setModalMode('workshop-waitlist');
  }, []);

  const isWorkspaceRoute =
    currentRoute === 'client-dashboard' || currentRoute === 'admin';

  const renderProtectedWorkspace = () => {
    if (!authReady || loadingProfile) {
      return (
        <main
          id="main-content"
          tabIndex={-1}
          className="min-h-screen bg-[#FAFAF8] flex items-center justify-center p-6"
        >
          <div className="bg-white border border-[#E2E5E9] rounded-xl px-5 py-3.5 text-[12.5px] font-medium text-[#3F4A50] mercury-subtle-shadow">
            {pick(
              'Vérification de votre session sécurisée...',
              'Verifying your secure session...',
            )}
          </div>
        </main>
      );
    }

    if (!firebaseUser) {
      return (
        <>
          <Navbar
            currentRoute="login"
            cartCount={cartItems.length}
            onNavigate={handleNavigate}
            onOpenCart={() => setCartOpen(true)}
          />
          <main id="main-content" tabIndex={-1} className="flex-1">
            <LoginPage onNavigate={handleNavigate} />
          </main>
          <Footer
            onNavigate={(page, sectionId) => handleNavigate(page, sectionId)}
            onOpenConsultation={() => openConsultation()}
          />
        </>
      );
    }

    if (currentRoute === 'admin') {
      if (!isAdmin) {
        return (
          <ClientDashboard
            onNavigate={handleNavigate}
            onOpenConsultation={openConsultation}
            onOpenMasterclass={openMasterclassBooking}
          />
        );
      }
      return <AdminDashboard onNavigate={handleNavigate} />;
    }

    return (
      <ClientDashboard
        onNavigate={handleNavigate}
        onOpenConsultation={openConsultation}
        onOpenMasterclass={openMasterclassBooking}
      />
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#0D171A]">
        <a href="#main-content" className="skip-link">
          {pick('Aller au contenu principal', 'Skip to main content')}
        </a>

        {isWorkspaceRoute ? (
          renderProtectedWorkspace()
        ) : (
          <>
            <Navbar
              currentRoute={currentRoute}
              cartCount={cartItems.length}
              onNavigate={handleNavigate}
              onOpenCart={() => setCartOpen(true)}
            />

            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentRoute}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {currentRoute === 'home' && (
                    <HomePage
                      onNavigate={(route, sectionId) => handleNavigate(route, sectionId)}
                      onOpenConsultation={openConsultation}
                      onAddToCart={handleAddToCart}
                    />
                  )}
                  {currentRoute === 'masterclass' && (
                    <MasterclassPage
                      onNavigate={(route) => handleNavigate(route)}
                      onOpenMasterclassBooking={openMasterclassBooking}
                      onAddToCart={handleAddToCart}
                    />
                  )}
                  {currentRoute === 'workshop' && (
                    <WorkshopPage
                      onNavigate={(route) => handleNavigate(route)}
                      onOpenWorkshopWaitlist={openWorkshopWaitlist}
                      onAddToCart={handleAddToCart}
                    />
                  )}
                  {currentRoute === 'login' && <LoginPage onNavigate={handleNavigate} />}
                </motion.div>
              </AnimatePresence>
            </main>

            <Footer
              onNavigate={(page, sectionId) => handleNavigate(page, sectionId)}
              onOpenConsultation={() => openConsultation()}
            />
          </>
        )}

        <CartDrawer
          open={cartOpen}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onAddItem={(item) => handleAddToCart(item, false)}
          onRemoveItem={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onNavigate={handleNavigate}
        />

        <BookingModal
          key={`${modalMode ?? 'closed'}-${modalPaymentMethod}-${modalNote ?? ''}-${modalInitialEmail ?? ''}`}
          mode={modalMode}
          preselectedNote={modalNote}
          initialEmail={modalInitialEmail}
          initialPaymentMethod={modalPaymentMethod}
          onClose={() => setModalMode(null)}
          onNavigate={handleNavigate}
        />
      </div>
    </MotionConfig>
  );
}
