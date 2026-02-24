'use client';

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';
import type { Order } from '@/lib/types';
import { useFirebase } from '@/firebase/provider';
import { useAuth } from './auth-context';
import {
  addOrder as addOrderToFirestore,
  getOrdersByUser,
  getAllOrders,
  updateOrderStatus as updateOrderStatusInFirestore,
} from '@/firebase/firestore-orders';
import { useToast } from '@/hooks/use-toast';
import { sendTelegramOrderNotification } from '@/app/actions/telegram';
import { updateProductStock } from '@/firebase/firestore';

interface OrderContextType {
  orders: Order[];
  addOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>) => Promise<string | undefined>;
  updateOrderStatus: (orderId: string, userId: string, status: Order['status']) => Promise<void>;
  loading: boolean;
  isMutating: boolean;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const { firestore } = useFirebase();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const loadOrders = async () => {
      if (!firestore || !user || authLoading) {
        setLoading(false);
        setOrders([]);
        return;
      };
      setLoading(true);
      try {
        const userOrders = user.role === 'admin' ? await getAllOrders(firestore) : await getOrdersByUser(firestore, user.id);
        setOrders(userOrders);
      } catch (error) {
        console.error('Failed to load orders', error);
        toast({
          variant: 'destructive',
          title: 'Error loading orders',
          description: 'Could not fetch order data from the database.',
        });
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, [firestore, user, authLoading, toast]);

  const addOrder = async (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>) => {
    if (!firestore) throw new Error('Firestore is not initialized.');
    setIsMutating(true);
    try {
      const newOrder = await addOrderToFirestore(firestore, orderData);

      // Decrement stock - we treat this as a non-blocking background task
      // so that if rules aren't updated yet, the order still goes through.
      try {
        await updateProductStock(firestore, orderData.items);
      } catch (stockError) {
        console.warn('Inventory update failed, but order was placed:', stockError);
        // We don't throw here to avoid the global error overlay
      }

      setOrders(prevOrders => [newOrder, ...prevOrders]);
      toast({
        title: 'Order Placed!',
        description: 'Your order has been successfully placed.',
      });

      // Send Telegram notification
      try {
        await sendTelegramOrderNotification(newOrder);
      } catch (telegramError) {
        console.error("Failed to send Telegram notification:", telegramError);
        // We don't show a toast here to avoid confusing the user.
        // The primary action (placing the order) was successful.
      }

      return newOrder.id;
    } catch (e: any) {
      console.error('Error adding order:', e);
      toast({
        variant: 'destructive',
        title: 'Order Failed',
        description: e.message || 'Could not place your order.',
      });
    } finally {
      setIsMutating(false);
    }
  };

  const updateOrderStatus = async (orderId: string, userId: string, status: Order['status']) => {
    if (!firestore) throw new Error('Firestore is not initialized.');
    setIsMutating(true);
    try {
      await updateOrderStatusInFirestore(firestore, orderId, userId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast({
        title: "Order Status Updated",
        description: `Order ${orderId} has been updated to ${status}.`
      });
    } catch (e: any) {
      console.error('Error updating order status:', e);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: e.message || "Could not update the order status.",
      });
    } finally {
      setIsMutating(false);
    }
  }

  const value = { orders, addOrder, updateOrderStatus, loading, isMutating };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
}
