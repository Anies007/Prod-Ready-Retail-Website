'use client';

import {
  collection,
  getDocs,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  serverTimestamp,
  Firestore,
  DocumentData,
  QueryDocumentSnapshot,
  writeBatch,
  query,
  where,
  orderBy,
  getDoc,
} from 'firebase/firestore';
import { Order } from '@/lib/types';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';
import { getAllUsers } from './firestore-users';

const USERS_COLLECTION = 'users';
const ORDERS_COLLECTION = 'orders';

const orderConverter = {
  toFirestore: (order: Omit<Order, 'id'>): DocumentData => {
    return {
      userId: order.userId,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      shippingAddress: order.shippingAddress,
      items: order.items,
      total: order.total,
      status: order.status,
      createdAt:
        order.createdAt === 'server' ? serverTimestamp() : order.createdAt,
    };
  },
  fromFirestore: (snapshot: QueryDocumentSnapshot): Order => {
    const data = snapshot.data();
    return {
      id: snapshot.id,
      userId: data.userId,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      shippingAddress: data.shippingAddress,
      items: data.items,
      total: data.total,
      status: data.status,
      createdAt: data.createdAt,
    };
  },
};

export const addOrder = async (
  db: Firestore,
  orderData: Omit<Order, 'id' | 'createdAt' | 'status'>
): Promise<Order> => {
  const userOrdersCollection = collection(
    db,
    USERS_COLLECTION,
    orderData.userId,
    ORDERS_COLLECTION
  ).withConverter(orderConverter);

  const newOrder: Omit<Order, 'id'> = {
    ...orderData,
    status: 'Pending',
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(userOrdersCollection, newOrder);
    return { id: docRef.id, ...newOrder } as Order;
  } catch (e) {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: userOrdersCollection.path,
        operation: 'create',
        requestResourceData: newOrder,
      })
    );
    throw e;
  }
};

export const getOrdersByUser = async (
  db: Firestore,
  userId: string
): Promise<Order[]> => {
  const userOrdersRef = collection(
    db,
    USERS_COLLECTION,
    userId,
    ORDERS_COLLECTION
  ).withConverter(orderConverter);
  const q = query(userOrdersRef, orderBy('createdAt', 'desc'));
  try {
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  } catch (e) {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: userOrdersRef.path,
        operation: 'list',
      })
    );
    return [];
  }
};

export const getAllOrders = async (db: Firestore): Promise<Order[]> => {
  const allUsers = await getAllUsers(db);
  if (!allUsers) return [];

  let allOrders: Order[] = [];

  for (const userDoc of allUsers) {
    if (userDoc.role === 'admin') continue;
    const userOrders = await getOrdersByUser(db, userDoc.id);
    allOrders = [...allOrders, ...userOrders];
  }

  allOrders.sort((a, b) => {
    const timeA = a.createdAt?.seconds || 0;
    const timeB = b.createdAt?.seconds || 0;
    return timeB - timeA;
  });

  return allOrders;
};

export const updateOrderStatus = async (
  db: Firestore,
  orderId: string,
  userId: string,
  status: Order['status']
): Promise<void> => {
  const orderRef = doc(
    db,
    USERS_COLLECTION,
    userId,
    ORDERS_COLLECTION,
    orderId
  );

  try {
    await updateDoc(orderRef, { status: status });
  } catch (e) {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: orderRef.path,
        operation: 'update',
        requestResourceData: { status },
      })
    );
    throw e;
  }
};
