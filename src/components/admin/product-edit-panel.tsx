'use client';

import { useState } from 'react';
import { Product, ProductFormData } from '@/lib/types';
import { useProducts } from '@/contexts/product-context';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

export function ProductEditPanel({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { updateProduct } = useProducts();
  const [imageSource, setImageSource] = useState(product?.image?.imageUrl.startsWith('https://images.unsplash.com') ? 'placeholder' : 'url');


  if (!product) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const imageId = formData.get('imageId') as string || 'product-9';
    const imageUrl = formData.get('imageUrl') as string;

    const productData: ProductFormData = {
        name: formData.get('name') as string,
        price: Number(formData.get('price')),
        description: formData.get('description') as string,
        category: formData.get('category') as string,
        stockQuantity: Number(formData.get('stockQuantity')),
        featured: formData.get('featured') === 'on',
        imageId: imageSource === 'placeholder' ? imageId : '',
        imageUrl: imageSource === 'url' ? imageUrl : undefined,
    };

    setIsSubmitting(true);
    try {
      await updateProduct(product.id, productData);
      onClose(); // Close AFTER successful update
    } catch (error: any) {
      alert('Failed to update: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-card text-card-foreground shadow-xl p-6 overflow-y-auto z-50 transition-transform duration-300 ease-in-out">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-xl font-bold font-headline">Edit Product</h2>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name" className="block text-sm font-medium mb-1">Name</Label>
          <input
            id="name"
            name="name"
            defaultValue={product.name}
            className="w-full border rounded px-3 py-2 bg-input"
            required
            disabled={isSubmitting}
          />
        </div>

        <div>
          <Label htmlFor="price" className="block text-sm font-medium mb-1">Price</Label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            defaultValue={product.price}
            className="w-full border rounded px-3 py-2 bg-input"
            required
            disabled={isSubmitting}
          />
        </div>

        <div>
            <Label htmlFor="stockQuantity" className="block text-sm font-medium mb-1">Stock Quantity</Label>
            <input
                id="stockQuantity"
                name="stockQuantity"
                type="number"
                defaultValue={product.stockQuantity}
                className="w-full border rounded px-3 py-2 bg-input"
                required
                disabled={isSubmitting}
            />
        </div>

        <div>
            <Label htmlFor="category" className="block text-sm font-medium mb-1">Category</Label>
            <input
                id="category"
                name="category"
                defaultValue={product.category}
                className="w-full border rounded px-3 py-2 bg-input"
                disabled={isSubmitting}
            />
        </div>
        
        <div>
          <Label className="block text-sm font-medium mb-2">Image</Label>
          <RadioGroup defaultValue={imageSource} onValueChange={(value) => setImageSource(value)} className="mb-2">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="placeholder" id="r1" />
              <Label htmlFor="r1">Choose a placeholder</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="url" id="r2" />
              <Label htmlFor="r2">Use an image URL</Label>
            </div>
          </RadioGroup>

          {imageSource === 'placeholder' ? (
            <select 
                name="imageId" 
                id="imageId"
                defaultValue={product.image.id}
                className="w-full border rounded px-3 py-2 bg-input"
                disabled={isSubmitting}
            >
                {PlaceHolderImages.map(img => (
                    <option key={img.id} value={img.id}>{img.description}</option>
                ))}
            </select>
          ) : (
            <input
                id="imageUrl"
                name="imageUrl"
                defaultValue={product.image.imageUrl.startsWith('https://images.unsplash.com') ? '' : product.image.imageUrl}
                className="w-full border rounded px-3 py-2 bg-input"
                placeholder="https://example.com/image.png"
                disabled={isSubmitting}
            />
          )}
        </div>


        <div>
          <Label htmlFor="description" className="block text-sm font-medium mb-1">Description</Label>
          <textarea
            id="description"
            name="description"
            defaultValue={product.description}
            className="w-full border rounded px-3 py-2 bg-input"
            rows={4}
            disabled={isSubmitting}
          />
        </div>

        <div className="flex items-center gap-4">
            <input type="checkbox" id="featured" name="featured" defaultChecked={product.featured} disabled={isSubmitting} />
            <Label htmlFor="featured">Featured Product</Label>
        </div>


        <div className="flex gap-2 pt-4 border-t">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-muted"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
