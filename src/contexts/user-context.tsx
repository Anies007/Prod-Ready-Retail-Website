'use client';

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';
import type { User } from '@/lib/types';
import { useFirebase } from '@/firebase/provider';
import { useAuth } from './auth-context';
import { getAllUsers } from '@/firebase/firestore-users';
import { useToast } from '@/hooks/use-toast';

interface UserContextType {
  users: User[];
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { firestore } = useFirebase();
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const loadUsers = async () => {
      if (!firestore || !user || user.role !== 'admin') {
        setLoading(false);
        setUsers([]);
        return;
      };
      setLoading(true);
      try {
        const allUsers = await getAllUsers(firestore);
        setUsers(allUsers);
      } catch (error) {
        console.error('Failed to load users', error);
        toast({
          variant: 'destructive',
          title: 'Error loading users',
          description: 'Could not fetch user data from the database.',
        });
      } finally {
        setLoading(false);
      }
    };
    if (user && user.role === 'admin') {
        loadUsers();
    }
  }, [firestore, user, toast]);

  const value = { users, loading };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUsers() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
}
