'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, ImageOff, PlusCircle } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import Image from 'next/image';
import { useProducts } from '@/contexts/product-context';
import { Skeleton } from '../ui/skeleton';
import type { Product, ProductFormData } from '@/lib/types';
import { Button } from '../ui/button';
import { ProductEditPanel } from './product-edit-panel';
import { ConfirmDialog } from '../ui/confirm-dialog';
import { ProductForm } from './product-form';
import { BulkUploadForm } from './bulk-upload-form';

export default function ProductsTable() {
  const { products, loading, deleteProduct, addProduct, addMultipleProducts } =
    useProducts();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    productId: string | null;
    productName: string;
  }>({
    isOpen: false,
    productId: null,
    productName: '',
  });

  const handleDeleteClick = (product: Product) => {
    setDeleteConfirm({
      isOpen: true,
      productId: product.id,
      productName: product.name,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.productId) return;

    try {
      await deleteProduct(deleteConfirm.productId);
      setDeleteConfirm({ isOpen: false, productId: null, productName: '' });
    } catch (error) {
      alert('Failed to delete product');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ isOpen: false, productId: null, productName: '' });
  };

  const handleAddProduct = async (productData: ProductFormData) => {
    setIsSubmitting(true);
    try {
      await addProduct(productData);
      setIsAddFormOpen(false);
    } catch (error: any) {
      console.error('Failed to add product:', error);
      alert('Failed to add product: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkUpload = async (products: ProductFormData[]) => {
    setIsSubmitting(true);
    try {
      await addMultipleProducts(products);
      setIsBulkUploadOpen(false);
    } catch (error: any) {
      console.error('Failed to upload products:', error);
      alert('Failed to upload products: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex justify-end gap-2 mb-4">
        <Button onClick={() => setIsAddFormOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Product
        </Button>
        <Button variant="outline" onClick={() => setIsBulkUploadOpen(true)}>
          Bulk Upload
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="w-[100px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={`skeleton-product-${i}`}>
                  <TableCell>
                    <Skeleton className="h-[66px] w-[50px] rounded-md" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-[250px]" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-[100px]" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-4 w-[60px] ml-auto" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-4 w-[40px] ml-auto" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-8 ml-auto rounded-md" />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    {product.image && product.image.imageUrl ? (
                      <Image
                        src={product.image.imageUrl}
                        alt={product.name}
                        width={50}
                        height={66}
                        className="object-cover rounded-md"
                        data-ai-hint={product.image.imageHint}
                      />
                    ) : (
                      <div className="w-[50px] h-[66px] flex items-center justify-center bg-muted rounded-md">
                        <ImageOff className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell className="text-right">
                    {formatPrice(product.price)}
                  </TableCell>
                  <TableCell className="text-right">
                    {product.stockQuantity}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={() => setEditingProduct(product)}
                        >
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(product)}
                          className="text-red-600 focus:text-red-600 focus:bg-red-50"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {isAddFormOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsAddFormOpen(false)}
          />
          <div className="fixed right-0 top-0 h-full w-96 bg-card text-card-foreground shadow-xl p-6 overflow-y-auto z-50">
            <ProductForm
              isSubmitting={isSubmitting}
              onSubmit={handleAddProduct}
              onClose={() => setIsAddFormOpen(false)}
            />
          </div>
        </>
      )}

      {isBulkUploadOpen && (
        <>
           <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsBulkUploadOpen(false)}
          />
          <div className="fixed right-0 top-0 h-full w-96 bg-card text-card-foreground shadow-xl p-6 overflow-y-auto z-50">
              <BulkUploadForm 
                onUpload={handleBulkUpload}
                onClose={() => setIsBulkUploadOpen(false)}
                isUploading={isSubmitting}
              />
          </div>
        </>
      )}

      <ProductEditPanel
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
      />

      {editingProduct && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setEditingProduct(null)}
        />
      )}

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteConfirm.productName}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </>
  );
}
