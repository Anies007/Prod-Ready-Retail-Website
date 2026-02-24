import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/auth-context";
import { CartProvider } from "@/contexts/cart-context";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { ProductProvider } from "@/contexts/product-context";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { OrderProvider } from "@/contexts/order-context";
import { UserProvider } from "@/contexts/user-context";

export const metadata: Metadata = {
  title: "Retail Reactor",
  description:
    "A production-ready retail application built with Next.js and Firebase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=PT+Sans:wght@400;700&family=Source+Code+Pro&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background font-body antialiased"
        )}
      >
        <FirebaseClientProvider>
          <AuthProvider>
            <ProductProvider>
              <CartProvider>
                <OrderProvider>
                  <UserProvider>
                    <div className="relative flex min-h-dvh flex-col bg-background">
                      <Header />
                      <main className="flex-1">{children}</main>
                      <Footer />
                    </div>
                    <Toaster />
                  </UserProvider>
                </OrderProvider>
              </CartProvider>
            </ProductProvider>
          </AuthProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
