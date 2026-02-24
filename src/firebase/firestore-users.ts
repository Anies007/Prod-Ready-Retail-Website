'use client';

import {
  collection,
  getDocs,
  Firestore,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { User } from '@/lib/types';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';

const USERS_COLLECTION = 'users';

const userConverter = {
    fromFirestore: (snapshot: QueryDocumentSnapshot): User => {
        const data = snapshot.data();
        return {
            id: snapshot.id,
            email: data.email,
            name: data.name,
            role: data.role,
        };
    },
    toFirestore: () => {
        throw new Error('User converter is read-only');
    }
}

export const getAllUsers = async (db: Firestore): Promise<User[]> => {
    const usersCol = collection(db, USERS_COLLECTION).withConverter(userConverter);
    try {
        const snapshot = await getDocs(usersCol);
        return snapshot.docs.map((doc) => doc.data());
    } catch (e) {
        errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
                path: usersCol.path,
                operation: 'list',
            })
        );
        return [];
    }
};
