
'use client';

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';
import type { Product } from '@/lib/types';
import {
  addProduct as addProductToFirestore,
  addMultipleProducts as addMultipleProductsToFirestore,
  deleteProduct as deleteProductFromFirestore,
  updateProduct as updateProductInFirestore,
} from '@/firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { collection, onSnapshot } from 'firebase/firestore';
import { ProductFormData } from '@/components/admin/product-form';

interface ProductContextType {
  products: Product[];
  addProduct: (product: ProductFormData) => Promise<void>;
  addMultipleProducts: (products: ProductFormData[]) => Promise<void>;
  updateProduct: (id: string, product: ProductFormData) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  loading: boolean;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { firestore } = useFirebase();
  const { toast } = useToast();

  useEffect(() => {
    if (!firestore) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const productsCol = collection(firestore, 'products');
    const unsubscribe = onSnapshot(
      productsCol,
      (snapshot) => {
        const productsFromDb = snapshot.docs.map(
          (doc) => ({ ...doc.data(), id: doc.id } as Product)
        );
        setProducts(productsFromDb);
        setLoading(false);
      },
      (error) => {
        console.error('Failed to subscribe to products', error);
        toast({
          variant: 'destructive',
          title: 'Error loading products',
          description: 'Could not fetch real-time product data.',
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, toast]);

  const addProduct = async (productData: ProductFormData) => {
    if (!firestore) throw new Error('Database not connected.');
    try {
      await addProductToFirestore(firestore, productData);
      toast({
        title: 'Product Added',
        description: `${productData.name} has been successfully added.`,
      });
    } catch (e: any) {
      console.error('Error adding product:', e);
      toast({
        variant: 'destructive',
        title: 'Error Adding Product',
        description: e.message || 'An unexpected error occurred.',
      });
      throw e;
    }
  };

  const addMultipleProducts = async (productsData: ProductFormData[]) => {
    if (!firestore) throw new Error('Database not connected.');
    try {
      await addMultipleProductsToFirestore(firestore, productsData);
      toast({
        title: 'Bulk Upload Successful',
        description: `${productsData.length} products have been successfully added.`,
      });
    } catch (e: any) {
      console.error('Error adding multiple products:', e);
      toast({
        variant: 'destructive',
        title: 'Error Adding Products',
        description: e.message || 'An unexpected error occurred.',
      });
      throw e;
    }
  };

  const updateProduct = async (id: string, productData: ProductFormData) => {
    if (!firestore) throw new Error('Database not connected.');
    try {
      await updateProductInFirestore(firestore, id, productData);
      toast({
        title: 'Product Updated',
        description: `${productData.name} has been successfully updated.`,
      });
    } catch (e: any) {
      console.error('Error updating product:', e);
      toast({
        variant: 'destructive',
        title: 'Error Updating Product',
        description: e.message || 'An unexpected error occurred.',
      });
      throw e;
    }
  };

  const deleteProduct = async (id: string) => {
    if (!firestore) throw new Error('Database not connected.');
    try {
      await deleteProductFromFirestore(firestore, id);
      toast({
        title: 'Product Deleted',
        description: 'The product has been successfully deleted.',
      });
    } catch (e: any) {
      console.error('Error deleting product:', e);
      toast({
        variant: 'destructive',
        title: 'Error Deleting Product',
        description: e.message || 'An unexpected error occurred.',
      });
      throw e;
    }
  };

  const value = {
    products,
    addProduct,
    addMultipleProducts,
    updateProduct,
    deleteProduct,
    loading,
  };

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
}
