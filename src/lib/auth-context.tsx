"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth as useFirebaseAuth, useFirestore } from '@/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';

export type PrimaryRole = 'user' | 'worker' | 'municipality' | 'shopkeeper';
export type SubRole = 'normal_user' | 'shopkeeper' | null;

interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  primaryRole: PrimaryRole;
  subRole: SubRole;
  points: number;
  credits: number;
  shopName?: string;
  shopType?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const auth = useFirebaseAuth();
  const db = useFirestore();

  useEffect(() => {
    let unsubscribeFirestore: () => void = () => {};

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Listen for real-time profile updates
        const docRef = doc(db, 'users', firebaseUser.uid);
        unsubscribeFirestore = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: data.fullName || firebaseUser.displayName,
              primaryRole: data.primaryRole as PrimaryRole,
              subRole: data.subRole as SubRole,
              points: data.points || 0,
              credits: data.credits || 0,
              shopName: data.shopName,
              shopType: data.shopType,
            });
          }
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeFirestore();
    };
  }, [auth, db]);

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const refreshProfile = async () => {
    if (auth.currentUser) {
      const docRef = doc(db, 'users', auth.currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUser(prev => prev ? { ...prev, ...data } : null);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, logout, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
