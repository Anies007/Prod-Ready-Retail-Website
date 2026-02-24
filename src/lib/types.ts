import type { ImagePlaceholder } from '@/lib/placeholder-images';

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: ImagePlaceholder;
  category: string;
  stockQuantity: number;
  featured?: boolean;
};

export type ProductFormData = Omit<Product, 'id' | 'image'> & { imageId: string; imageUrl?: string; };

export type CartItem = {
  id: string; // This will be the product id
  name: string;
  price: number;
  image: ImagePlaceholder;
  quantity: number;
  stockQuantity: number;
};

export type User = {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
};

export type Order = {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: CartItem[];
  total: number;
  status: 'Pending' | 'Completed' | 'Shipped' | 'Cancelled';
  createdAt: any; 
};
