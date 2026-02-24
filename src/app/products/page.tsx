"use client";

import { useProducts } from "@/contexts/product-context";
import { Product } from "@/lib/types";
import ProductCard from "@/components/products/product-card";

export default function ProductsPage() {
  const { products } = useProducts();
  return (
    <div className="container mx-auto py-10 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-headline font-bold">Our Collection</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Explore our curated selection of high-quality products.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {products.map((product: Product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
