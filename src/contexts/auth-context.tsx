'use client';

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useCallback,
} from 'react';
import type { User } from '@/lib/types';
import { useFirebase } from '@/firebase/provider';
import {
  onAuthStateChanged,
  signInAnonymously,
  signOut as firebaseSignOut,
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'password';

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, firestore } = useFirebase();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const grantAdminRole = useCallback(async (uid: string) => {
    if (!firestore) return;
    const adminRoleRef = doc(firestore, 'roles_admin', uid);
    await setDoc(adminRoleRef, { admin: true });
  }, [firestore]);

  const setupAdminUser = useCallback(async (firebaseUser: FirebaseUser) => {
    if (!firestore) {
      throw new Error("Firestore is not initialized.");
    }
    const userRef = doc(firestore, 'users', firebaseUser.uid);
    await grantAdminRole(firebaseUser.uid);
    const userData = { id: firebaseUser.uid, email: firebaseUser.email, role: 'admin' as const, name: 'Admin User' };
    await setDoc(userRef, userData, { merge: true });
    return userData;
  }, [firestore, grantAdminRole]);

  useEffect(() => {
    if (!auth || !firestore) {
      setLoading(false);
      return;
    };

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      console.log('Auth state changed:', firebaseUser ? `User: ${firebaseUser.uid}` : 'No user');

      try {
        if (firebaseUser) {
          let appUser: User;
          const userDocRef = doc(firestore, 'users', firebaseUser.uid);

          console.log('Fetching user profile for:', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            console.log('User profile found');
            appUser = userDoc.data() as User;
          } else {
            console.log('User profile not found, creating...');
            if (firebaseUser.email === ADMIN_EMAIL && !firebaseUser.isAnonymous) {
              appUser = await setupAdminUser(firebaseUser);
            } else {
              appUser = {
                id: firebaseUser.uid,
                email: firebaseUser.isAnonymous ? 'anonymous' : firebaseUser.email || 'anonymous',
                name: firebaseUser.isAnonymous ? 'Guest' : firebaseUser.displayName || 'User',
                role: 'customer' as const,
              };
              await setDoc(userDocRef, appUser, { merge: true });
            }
          }
          setUser(appUser);
          setLoading(false);
        } else {
          // No user is signed in, so we sign in anonymously.
          console.log('No user session, signing in anonymously...');
          try {
            const { user: anonUser } = await signInAnonymously(auth);
            console.log('Anonymous sign-in success:', anonUser.uid);
            // The next onAuthStateChanged call will handle profile creation
          } catch (error) {
            console.error("Anonymous sign-in failed", error);
            setUser(null);
            setLoading(false);
          }
        }
      } catch (error) {
        console.error('Error in auth state change handler:', error);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [auth, firestore, setupAdminUser]);

  const signIn = async (email: string, password: string) => {
    if (!auth) throw new Error("Firebase not initialized.");

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      throw new Error("Invalid credentials. Only admins can log in.");
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        try {
          await createUserWithEmailAndPassword(auth, email, password);
        } catch (creationError: any) {
          console.error("Failed to create admin user:", creationError);
          setLoading(false);
          throw new Error(`Could not create admin user: ${creationError.message}`);
        }
      } else {
        console.error("Admin sign-in failed:", error);
        setLoading(false);
        throw new Error(`Admin sign-in failed: ${error.message}`);
      }
    }
  };

  const signOut = async () => {
    if (!auth) return;
    setLoading(true);
    await firebaseSignOut(auth);
    // onAuthStateChanged will handle signing in anonymously
  };

  const value = { user, loading, signIn, signOut };

  /* 
     Removing blocking loader to prevent "stuck in loading" issues if Firebase is slow.
     Components should handle loading states locally via the 'loading' property from useAuth().
  */
  // if (loading) {
  //   return (
  //       <div className="flex items-center justify-center h-screen w-full">
  //           <Loader2 className="h-8 w-8 animate-spin" />
  //       </div>
  //   )
  // }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
