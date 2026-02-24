'use client';

import { useState } from 'react';
import { ProductFormData } from '@/lib/types';
import { Button } from '../ui/button';
import Link from 'next/link';

interface BulkUploadFormProps {
  onUpload: (products: (ProductFormData | Omit<ProductFormData, 'imageUrl'>)[]) => Promise<void>;
  onClose: () => void;
  isUploading: boolean;
}

const EXAMPLE_JSON = [
    {
      "name": "Vintage Leather Jacket",
      "price": 149.99,
      "description": "A classic leather jacket with a timeless look.",
      "category": "Apparel",
      "stockQuantity": 15,
      "imageId": "product-1"
    },
    {
      "name": "Silk Scarf",
      "price": 39.99,
      "description": "A beautiful silk scarf with a vibrant pattern.",
      "category": "Accessories",
      "stockQuantity": 50,
      "imageId": "product-2",
      "imageUrl": "https://picsum.photos/seed/scarf/400/600"
    }
  ]

export function BulkUploadForm({ onUpload, onClose, isUploading }: BulkUploadFormProps) {
  const [jsonInput, setJsonInput] = useState(JSON.stringify(EXAMPLE_JSON, null, 2));
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const products = JSON.parse(jsonInput);
      if (!Array.isArray(products)) {
        throw new Error('Input must be a JSON array.');
      }
      // Basic validation for each product
      products.forEach((p, i) => {
        if (!p.name || !p.price || !p.stockQuantity) {
            throw new Error(`Product at index ${i} is missing required fields (name, price, stockQuantity).`);
        }
        if (!p.imageId && !p.imageUrl) {
            throw new Error(`Product at index ${i} must have either an 'imageId' or an 'imageUrl'.`);
        }
      });

      await onUpload(products);
    } catch (err: any) {
      setError(`Invalid JSON or data format: ${err.message}`);
    }
  };

  return (
    <>
        <div className="flex justify-between items-center mb-6 border-b pb-4">
            <h2 className="text-xl font-bold font-headline">Bulk Upload Products</h2>
            <button
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 h-full flex flex-col">
            <div>
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor="json-input" className="block text-sm font-medium">
                        Products JSON Array
                    </label>
                    <Link href="/sample-products.json" download="sample-products.json" className="text-sm text-primary hover:underline">
                        Download Sample
                    </Link>
                </div>
                <textarea
                    id="json-input"
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    className="w-full border rounded px-3 py-2 bg-input font-code text-sm h-96"
                    placeholder="Paste your JSON here..."
                    disabled={isUploading}
                />
                 <p className="text-xs text-muted-foreground mt-1">Each product must have an `imageId` or an `imageUrl`.</p>
            </div>
            {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                    {error}
                </div>
            )}
            <div className="flex gap-2 mt-auto pt-4 border-t">
                <Button type="submit" disabled={isUploading} className="flex-1">
                    {isUploading ? 'Uploading...' : 'Upload Products'}
                </Button>
                <Button type="button" variant="outline" onClick={onClose} disabled={isUploading}>
                    Cancel
                </Button>
            </div>
        </form>
    </>
  );
}
