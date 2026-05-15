'use client';

import {
  createContext, useContext, useEffect, useState, type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  type User,
} from 'firebase/auth';
import { ref, get, set, serverTimestamp } from 'firebase/database';
import { auth, db } from './config';
import type { UserDoc } from '../types';

interface AuthContextValue {
  user:    User | null;
  userDoc: UserDoc | null;
  loading: boolean;
  signIn:            (email: string, password: string) => Promise<void>;
  signUp:            (email: string, password: string, name: string) => Promise<void>;
  signInWithGoogle:  () => Promise<void>;
  signOut:           () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<User | null>(null);
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);

  async function syncUserDoc(firebaseUser: User) {
    const docRef = ref(db, `users/${firebaseUser.uid}`);
    const snap   = await get(docRef);
    if (snap.exists()) {
      setUserDoc({ uid: firebaseUser.uid, ...snap.val() } as UserDoc);
    } else {
      const newDoc: UserDoc = {
        uid:         firebaseUser.uid,
        email:       firebaseUser.email ?? undefined,
        displayName: firebaseUser.displayName || 'New User',
        isCreator:   false,
        createdAt:   Date.now(),
      };
      await set(docRef, { ...newDoc, createdAt: serverTimestamp() });
      setUserDoc(newDoc);
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) await syncUserDoc(firebaseUser);
      else setUserDoc(null);
      setLoading(false);
    });
    return unsub;
  }, []);

  async function signIn(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function signUp(email: string, password: string, name: string) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
  }

  async function signInWithGoogle() {
    await signInWithPopup(auth, new GoogleAuthProvider());
  }

  async function signOut() {
    await firebaseSignOut(auth);
    setUser(null);
    setUserDoc(null);
  }

  return (
    <AuthContext.Provider value={{ user, userDoc, loading, signIn, signUp, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside <AuthProvider>');
  return ctx;
}
