'use client';

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useCart } from "@/contexts/cart-context";

const CART_STORAGE_KEY = 'retail-reactor-cart';

export function CartDebug() {
    const { user } = useAuth();
    const { items } = useCart();

    const handleDumpInfo = () => {
        const localCart = localStorage.getItem(CART_STORAGE_KEY);
        console.log("------- CART DEBUG INFO -------");
        console.log("User UID:", user?.id || 'null');
        console.log("localStorage 'retail-reactor-cart':", localCart);
        console.log("Cart Context Items Length:", items.length);
        console.log("Cart Context Items:", items);
        console.log("-------------------------------");
        alert("Debug info has been printed to the console.");
    };

    return (
        <div className="fixed bottom-4 right-4 z-[9999]">
            <Button onClick={handleDumpInfo}>
                Dump Debug Info
            </Button>
        </div>
    );
}
