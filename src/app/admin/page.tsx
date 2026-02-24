'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductsTable from "@/components/admin/products-table";
import OrdersTable from "@/components/admin/orders-table";
import { useAuth } from "@/contexts/auth-context";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import Dashboard from "@/components/admin/dashboard";
import { UserProvider } from "@/contexts/user-context";

export default function AdminPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState("dashboard");

    useEffect(() => {
        const tab = searchParams.get('tab');
        if (tab === 'orders') {
            setActiveTab('orders');
        } else if (tab === 'products') {
            setActiveTab('products');
        } else {
            setActiveTab('dashboard');
        }
    }, [searchParams]);

    useEffect(() => {
        if (!loading && (!user || user.role !== 'admin')) {
            router.push('/login');
        }
    }, [user, loading, router]);

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        // Update URL without reloading the page
        router.push(`/admin?tab=${value}`, { scroll: false });
    };

    if (loading || !user || user.role !== 'admin') {
        return (
            <div className="container mx-auto py-10 px-4 flex justify-center items-center h-[calc(100vh-8rem)]">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    return (
      <UserProvider>
        <div className="container mx-auto py-10 px-4">
          <h1 className="text-4xl font-headline font-bold">Admin Panel</h1>
          <p className="mt-4 text-muted-foreground mb-8">
            Manage your store's products and customer orders.
          </p>

          <Tabs value={activeTab} onValueChange={handleTabChange}>
              <TabsList>
                  <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                  <TabsTrigger value="products">Products</TabsTrigger>
                  <TabsTrigger value="orders">Orders</TabsTrigger>
              </TabsList>
              <TabsContent value="dashboard" className="py-6">
                  <Dashboard />
              </TabsContent>
              <TabsContent value="products" className="py-6">
                  <ProductsTable />
              </TabsContent>
              <TabsContent value="orders" className="py-6">
                  <OrdersTable />
              </TabsContent>
          </Tabs>
        </div>
      </UserProvider>
    );
  }
