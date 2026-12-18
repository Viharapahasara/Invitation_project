/**
 * ============================================================================
 * AUTHENTICATION CONTEXT
 * ============================================================================
 * Subscribes to Firebase `onAuthStateChanged` and exposes an `authReady` gate
 * so Firestore reads/subscriptions wait until auth state has settled.
 */

import { onAuthStateChanged, type User } from 'firebase/auth';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { auth, signInWithGoogle, signOutUser } from '../firebase';
import { syncUserProfile } from '../services/invitationService';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void syncUserProfile(firebaseUser).catch((err) => {
          console.error('Profile sync error:', err);
        });
      }
    });

    return unsubscribe;
  }, []);

  async function handleSignIn(): Promise<User | null> {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithGoogle();
      return result.user;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign in with Google right now.';
      setAuthError(message);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSignOut(): Promise<void> {
    setAuthLoading(true);
    try {
      await signOutUser();
    } finally {
      setAuthLoading(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        authLoading,
        authError,
        signIn: handleSignIn,
        signOut: handleSignOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
