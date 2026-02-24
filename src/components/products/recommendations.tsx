
"use client";

import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { getPersonalizedRecommendations } from "@/ai/flows/personalized-product-recommendations";
import { Product } from "@/lib/types";
import ProductCard from "./product-card";
import { useAuth } from "@/contexts/auth-context";
import { Skeleton } from "../ui/skeleton";
import { useProducts } from "@/contexts/product-context";

const RECOMMENDATIONS_CACHE_KEY = 'personalized-recommendations';

export default function Recommendations() {
  const { user } = useAuth();
  const { products: allProducts, loading: productsLoading } = useProducts();
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || productsLoading) {
        if (!user) setLoading(false);
        return;
    }

    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        const cachedData = sessionStorage.getItem(RECOMMENDATIONS_CACHE_KEY);
        if (cachedData) {
          const productIds = JSON.parse(cachedData) as string[];
          const filtered = allProducts.filter(p => productIds.includes(p.id));
          setRecommendedProducts(filtered);
          return;
        }

        const mockPurchaseHistory = ["product-1", "product-5"];
        const mockBrowsingHistory = ["product-2", "product-7", "product-8"];
        
        const recommendations = await getPersonalizedRecommendations({
          userId: user.id,
          purchaseHistory: mockPurchaseHistory,
          browsingHistory: mockBrowsingHistory,
        });
        
        const recommendedIds = recommendations.recommendedProducts.map(id => id.replace('product-', ''));
        const filteredProducts = allProducts.filter(p => recommendedIds.includes(p.id));
        
        setRecommendedProducts(filteredProducts);
        sessionStorage.setItem(RECOMMENDATIONS_CACHE_KEY, JSON.stringify(recommendedIds));

      } catch (error) {
        console.error("Failed to fetch recommendations:", error);
        setRecommendedProducts(allProducts.filter(p => p.featured).slice(0, 4));
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [user, allProducts, productsLoading]);

  if (!user) {
    return null;
  }
  
  if (loading) {
    return (
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-headline font-bold text-center mb-8">
          Just For You
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[400px] w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (recommendedProducts.length === 0) {
    return null;
  }

  return (
    <section className="bg-card py-16">
        <div className="container mx-auto px-4">
            <h2 className="text-3xl font-headline font-bold text-center mb-8">
                Just For You
            </h2>
            <Carousel
                opts={{
                align: "start",
                loop: true,
                }}
                className="w-full"
            >
                <CarouselContent>
                {recommendedProducts.map((product) => (
                    <CarouselItem key={product.id} className="md:basis-1/2 lg:basis-1/4">
                        <div className="p-1 h-full">
                            <ProductCard product={product} />
                        </div>
                    </CarouselItem>
                ))}
                </CarouselContent>
                <CarouselPrevious className="hidden lg:flex" />
                <CarouselNext className="hidden lg:flex" />
            </Carousel>
        </div>
    </section>
  );
}
