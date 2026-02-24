"use client";

import Image from "next/image";
import { notFound, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/utils";
import { ShoppingCart, AlertCircle } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "@/contexts/cart-context";
import { useToast } from "@/hooks/use-toast";
import Recommendations from "@/components/products/recommendations";
import { useProducts } from "@/contexts/product-context";

export default function ProductDetailPage() {
  const params = useParams();
  const { id: productId } = params;
  const { products } = useProducts();
  const product = products.find((p) => p.id === productId);
  const { addToCart } = useCart();
  const { toast } = useToast();

  if (!product) {
    notFound();
  }

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      stockQuantity: product.stockQuantity,
    });
    toast({
        title: "Added to cart",
        description: `${product.name} has been added to your cart.`,
        duration: 2000,
    });
  };

  const isOutOfStock = product.stockQuantity <= 0;
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= 5;

  return (
    <>
    <div className="container mx-auto my-12 px-4">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
        <div className="aspect-[3/4] md:aspect-square relative bg-card rounded-lg overflow-hidden border">
          <Image
            src={product.image.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            data-ai-hint={product.image.imageHint}
          />
        </div>
        <div className="flex flex-col">
          <h1 className="text-3xl lg:text-4xl font-bold font-headline">
            {product.name}
          </h1>
          <p className="text-2xl lg:text-3xl text-primary font-semibold my-4">
            {formatPrice(product.price)}
          </p>
          <Separator />
          <p className="mt-6 text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <div className="mt-8">
             {isLowStock && (
                <div className="mb-4 flex items-center gap-2 text-destructive font-medium">
                    <AlertCircle className="h-5 w-5" />
                    <p>Only {product.stockQuantity} left in stock!</p>
                </div>
            )}
             {isOutOfStock && (
                <p className="mb-4 text-destructive font-bold">Out of stock</p>
             )}
            <Button size="lg" className="w-full md:w-auto" onClick={handleAddToCart} disabled={isOutOfStock}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </Button>
          </div>
        </div>
      </div>
    </div>
    <Recommendations />
    </>
  );
}

    