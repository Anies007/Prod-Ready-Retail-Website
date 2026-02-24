'use client';

import {
  createContext,
  useContext,
  useReducer,
  ReactNode,
  useEffect,
  useRef,
} from 'react';
import type { CartItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './auth-context';
import { useFirebase } from '@/firebase/provider';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

type CartState = {
  items: CartItem[];
};

type CartAction =
  | { type: 'SET_STATE'; payload: CartState }
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: { id: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' };

const CART_STORAGE_KEY = 'retail-reactor-cart';

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'SET_STATE':
      console.log("merged cart set: ", action.payload);
      return action.payload;
    case 'ADD_ITEM': {
      const existingItemIndex = state.items.findIndex(
        (item) => item.id === action.payload.id
      );
      if (existingItemIndex > -1) {
        const updatedItems = [...state.items];
        const newQuantity =
          updatedItems[existingItemIndex].quantity + action.payload.quantity;
        if (newQuantity > action.payload.stockQuantity) {
          updatedItems[existingItemIndex].quantity =
            action.payload.stockQuantity;
        } else {
          updatedItems[existingItemIndex].quantity = newQuantity;
        }
        return { ...state, items: updatedItems };
      }
      return { ...state, items: [...state.items, action.payload] };
    }
    case 'REMOVE_ITEM': {
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload.id),
      };
    }
    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.id !== action.payload.id),
        };
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      };
    }
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
};

// Default state for cart
const DEFAULT_CART_STATE: CartState = { items: [] };


interface CartContextType {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const { firestore } = useFirebase();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initial load from local storage
  useEffect(() => {
    const localCartData = localStorage.getItem(CART_STORAGE_KEY);
    if (localCartData) {
      try {
        const parsedData = JSON.parse(localCartData);
        if (parsedData && parsedData.items) {
          dispatch({ type: 'SET_STATE', payload: parsedData });
        }
      } catch (error) {
        console.error("Failed to parse cart from localStorage", error);
      }
    }
  }, []);

  // Effect to sync cart from Firestore for logged-in users AFTER initial render
  useEffect(() => {
    const syncFirestoreCart = async () => {
      // Wait until auth is resolved and we have a logged-in (non-anonymous) user
      if (authLoading || !user || user.email === 'anonymous' || !firestore) {
        return;
      }

      const cartRef = doc(firestore, 'carts', user.id);
      try {
        const docSnap = await getDoc(cartRef);
        if (docSnap.exists()) {
          const firestoreCartItems = docSnap.data().items || [];
          console.log("Firestore cart loaded: ", { items: firestoreCartItems });
          dispatch({
            type: 'SET_STATE',
            payload: { items: firestoreCartItems },
          });
        }
        // If Firestore cart doesn't exist but local cart does, it will be synced up by the next effect
      } catch (error) {
        console.error("Failed to load cart from Firestore:", error);
      }
    };

    syncFirestoreCart();
  }, [user, firestore, authLoading]);

  // Effect to sync state to localStorage and (debounced) to Firestore.
  useEffect(() => {
    // Always save to localStorage immediately for snappy UX
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));

    const isRealUser = user && user.email !== 'anonymous';
    // Debounced save to Firestore for logged-in users
    if (isRealUser && firestore) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(async () => {
        const cartRef = doc(firestore, 'carts', user.id);
        try {
          await setDoc(cartRef, {
            items: state.items,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          console.error('Failed to sync cart to Firestore:', error);
          errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
              path: cartRef.path,
              operation: 'write',
              requestResourceData: { items: state.items },
            })
          );
        }
      }, 500);
    }
  }, [state, user, firestore]);

  const addToCart = (item: CartItem) => {
    const existingItem = state.items.find((i) => i.id === item.id);
    if (existingItem && existingItem.quantity >= item.stockQuantity) {
      toast({
        variant: 'destructive',
        title: 'Stock limit reached',
        description: `You cannot add more of ${item.name}.`,
        duration: 2000,
      });
      return;
    }
    dispatch({ type: 'ADD_ITEM', payload: item });
  };

  const removeFromCart = (id: string) =>
    dispatch({ type: 'REMOVE_ITEM', payload: { id } });

  const updateQuantity = (id: string, quantity: number) => {
    const item = state.items.find((i) => i.id === id);
    if (item && quantity > item.stockQuantity) {
      toast({
        variant: 'destructive',
        title: 'Stock limit reached',
        description: `Only ${item.stockQuantity} of ${item.name} available.`,
        duration: 2000,
      });
      return;
    }
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  };

  const clearCart = () => dispatch({ type: 'CLEAR_CART' });

  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = state.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const value = {
    items: state.items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
