import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  createUserProfile,
  fetchPlatformSettings,
  getUserProfile,
  listUserNotifications,
} from '../lib/firestoreService';
import { DEFAULT_PLATFORM_SETTINGS } from '../data/seedData';
import { isBootstrapAdminEmail } from '../utils/platformLogic';
import type { PlatformNotification, PlatformSettings, UserProfile } from '../types';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  settings: PlatformSettings;
  notifications: PlatformNotification[];
  unreadCount: number;
  refreshProfile: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  authReady: false,
  firebaseUser: null,
  profile: null,
  isAdmin: false,
  settings: DEFAULT_PLATFORM_SETTINGS,
  notifications: [],
  unreadCount: 0,
  refreshProfile: async () => {},
  refreshSettings: async () => {},
  refreshNotifications: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);

  const refreshSettings = useCallback(async () => {
    const loaded = await fetchPlatformSettings();
    setSettings(loaded);
  }, []);

  const refreshNotifications = useCallback(async () => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified) {
      setNotifications([]);
      return;
    }
    try {
      const items = await listUserNotifications(current.uid);
      setNotifications(items);
    } catch {
      setNotifications([]);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      setProfile(null);
      return;
    }
    if (!current.emailVerified) {
      setProfile(null);
      return;
    }
    try {
      let existing = await getUserProfile(current.uid);
      if (!existing) {
        const isBootAdmin = isBootstrapAdminEmail(current.email);
        const newProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
          uid: current.uid,
          fullName: current.displayName || current.email?.split('@')[0] || 'FFB Scholar',
          email: current.email || '',
          phone: '',
          country: 'Nigeria',
          state: '',
          institution: '',
          educationLevel: 'Secondary (SSCE/JAMB)',
          department: '',
          academicInterests: [],
          role: isBootAdmin ? 'admin' : 'student',
          status: 'active',
          photoUrl: current.photoURL || '',
        };
        await createUserProfile(newProfile);
        existing = await getUserProfile(current.uid);
      }
      setProfile(existing);
    } catch (err) {
      console.error('Unable to synchronize user profile:', err);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user && user.emailVerified) {
        await refreshProfile();
        await refreshNotifications();
      } else {
        setProfile(null);
        setNotifications([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [refreshNotifications, refreshProfile]);

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setNotifications([]);
  };

  const isAdmin =
    Boolean(firebaseUser?.emailVerified) &&
    (profile?.role === 'admin' || isBootstrapAdminEmail(firebaseUser?.email));

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        isAdmin,
        settings,
        notifications,
        unreadCount,
        refreshProfile,
        refreshSettings,
        refreshNotifications,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
