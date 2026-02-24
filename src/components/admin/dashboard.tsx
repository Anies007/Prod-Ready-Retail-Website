'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useOrders } from "@/contexts/order-context";
import { useUsers } from "@/contexts/user-context";
import { Package, ShoppingCart, Users, XCircle, CheckCircle2, Truck } from "lucide-react";

export default function Dashboard() {
    const { orders, loading: ordersLoading } = useOrders();
    const { users, loading: usersLoading } = useUsers();

    const totalCustomers = users.filter(u => u.role !== 'admin').length;
    const totalOrders = orders.length;

    const orderStatusCounts = orders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const dashboardMetrics = [
        { title: "Total Customers", value: totalCustomers, icon: Users, loading: usersLoading },
        { title: "Total Orders", value: totalOrders, icon: Package, loading: ordersLoading },
        { title: "Pending Orders", value: orderStatusCounts['Pending'] || 0, icon: ShoppingCart, loading: ordersLoading },
        { title: "Shipped Orders", value: orderStatusCounts['Shipped'] || 0, icon: Truck, loading: ordersLoading },
        { title: "Completed Orders", value: orderStatusCounts['Completed'] || 0, icon: CheckCircle2, loading: ordersLoading },
        { title: "Cancelled Orders", value: orderStatusCounts['Cancelled'] || 0, icon: XCircle, loading: ordersLoading },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dashboardMetrics.map((metric) => (
                <Card key={metric.title}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {metric.title}
                        </CardTitle>
                        <metric.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {metric.loading ? (
                             <div className="h-8 w-1/4 bg-muted animate-pulse rounded-md" />
                        ) : (
                            <div className="text-2xl font-bold">{metric.value}</div>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
