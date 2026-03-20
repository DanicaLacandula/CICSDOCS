import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signingIn: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  switchRole: (newRole: 'admin' | 'student') => Promise<void>;
  isAdminEmail: boolean;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        setUser(user);
        if (user) {
          const adminEmails = ['danica.lacandula@neu.edu.ph', 'jcesperanza@neu.edu.ph', 'lacanduladanica@gmail.com'];
          const isAdminEmail = adminEmails.includes(user.email || '');
          
          if (!user.email?.endsWith('@neu.edu.ph') && !isAdminEmail) {
            await signOut(auth);
            setProfile(null);
            setError('Access denied: Only @neu.edu.ph emails are allowed. Please use your university account.');
            setLoading(false);
            return;
          }

          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          } else {
            // New user
            const newProfile: UserProfile = {
              uid: user.uid,
              email: user.email!,
              displayName: user.displayName || 'User',
              role: isAdminEmail ? 'admin' : 'student',
              isBlocked: false,
              createdAt: new Date().toISOString(),
            };
            await setDoc(docRef, newProfile);
            setProfile(newProfile);
          }
        } else {
          setProfile(null);
        }
      } catch (err: any) {
        console.error('Auth state change error:', err);
        setError('Database error: Failed to load user profile. Please try again.');
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const signIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setError(null);
    try {
      // Use the resolver explicitly if needed, though it's set in initializeAuth
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        console.log('Sign in popup closed by user');
      } else if (error.code === 'auth/cancelled-popup-request') {
        console.log('Sign in request cancelled (already pending)');
      } else if (error.code === 'auth/network-request-failed' || error.code === 'auth/internal-error') {
        setError('Sign-in error: The browser blocked the authentication request. This can happen due to strict privacy settings or browser extensions. Please check your settings and try again.');
      } else if (error.message?.includes('Pending promise')) {
        setError('Sign-in error: A previous sign-in attempt is still pending. Please refresh the page and try again.');
      } else {
        setError(error.message || 'An unexpected error occurred during sign in.');
        console.error('Sign in error:', error);
      }
    } finally {
      // Add a small delay before allowing another sign-in attempt to avoid race conditions
      setTimeout(() => setSigningIn(false), 500);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const clearError = () => setError(null);

  const isAdminEmail = user ? ['danica.lacandula@neu.edu.ph', 'jcesperanza@neu.edu.ph', 'lacanduladanica@gmail.com'].includes(user.email || '') : false;

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const docRef = doc(db, 'users', user.uid);
    await setDoc(docRef, data, { merge: true });
    setProfile(prev => prev ? { ...prev, ...data } : null);
  };

  const switchRole = async (newRole: 'admin' | 'student') => {
    if (!user) return;
    if (!isAdminEmail && newRole === 'admin') return;

    await updateProfile({ role: newRole });
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signingIn, signIn, logout, updateProfile, switchRole, isAdminEmail, error, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
