import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, signInWithGoogle, signOutUser } from '../lib/firebase';
import {
  checkIsAdminUser,
  ensureUserProfile,
  fetchPlatformSettings,
} from '../lib/saasService';
import {
  DEFAULT_PLATFORM_SETTINGS,
  type PlatformSettingsRecord,
  type UserProfile,
} from '../lib/saasTypes';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loadingProfile: boolean;
  authError: string | null;
  platformSettings: PlatformSettingsRecord;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshPlatformSettings: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettingsRecord>(
    DEFAULT_PLATFORM_SETTINGS,
  );

  const refreshPlatformSettings = useCallback(async () => {
    const next = await fetchPlatformSettings();
    setPlatformSettings(next);
  }, []);

  const hydrateProfile = useCallback(async (user: User) => {
    setLoadingProfile(true);
    setAuthError(null);
    try {
      const adminFlag = await checkIsAdminUser(user);
      const userProfile = await ensureUserProfile(user, adminFlag);
      setIsAdmin(adminFlag);
      setProfile(userProfile);
    } catch (err) {
      setIsAdmin(false);
      setProfile(null);
      const raw = err instanceof Error ? err.message : '';
      if (raw.includes('offline')) {
        setAuthError(
          'Connexion temporairement interrompue avec la base de données. Veuillez réessayer.',
        );
      } else if (raw.includes('Missing or insufficient permissions')) {
        setAuthError(
          'Accès refusé lors du chargement du profil. Vérifiez votre compte connecté.',
        );
      } else {
        setAuthError('Impossible de charger votre profil utilisateur.');
      }
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    void refreshPlatformSettings();
  }, [refreshPlatformSettings]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void hydrateProfile(user);
      } else {
        setProfile(null);
        setIsAdmin(false);
        setLoadingProfile(false);
      }
    });
    return unsubscribe;
  }, [hydrateProfile]);

  const signIn = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    try {
      const credential = await signInWithGoogle();
      return credential.user;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Échec de la connexion Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
      return null;
    }
  }, []);

  const signOut = useCallback(async () => {
    await signOutUser();
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (firebaseUser) {
      await hydrateProfile(firebaseUser);
    }
  }, [firebaseUser, hydrateProfile]);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        isAdmin,
        loadingProfile,
        authError,
        platformSettings,
        signIn,
        signOut,
        refreshProfile,
        refreshPlatformSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
