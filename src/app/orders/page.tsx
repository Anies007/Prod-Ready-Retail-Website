'use client';

import { useOrders } from '@/contexts/order-context';
import { useAuth } from '@/contexts/auth-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { formatPrice } from '@/lib/utils';
import { Loader2, ShoppingCart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function OrdersPage() {
  const { orders, loading } = useOrders();
  const { user } = useAuth();

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Shipped':
        return 'default';
      case 'Completed':
        return 'default';
      case 'Pending':
        return 'secondary';
      case 'Cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-4xl font-headline font-bold">My Orders</h1>
      <p className="mt-4 text-muted-foreground mb-8">
        View your order history and track your current orders.
      </p>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 text-center border-2 border-dashed rounded-lg p-12">
          <ShoppingCart size={48} className="text-muted-foreground" />
          <h3 className="text-xl font-semibold">No orders yet</h3>
          <p className="text-muted-foreground">
            You haven't placed any orders. Let's change that!
          </p>
          <Button asChild>
            <Link href="/products">Start Shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">Order #{order.id.slice(0, 7)}</CardTitle>
                    <CardDescription>
                      Placed on{' '}
                      {order.createdAt?.seconds
                        ? new Date(order.createdAt.seconds * 1000).toLocaleDateString()
                        : 'Just now'}
                    </CardDescription>
                  </div>
                  <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible>
                  <AccordionItem value="item-1">
                    <AccordionTrigger>View Items ({order.items.length})</AccordionTrigger>
                    <AccordionContent>
                      <div className="flex flex-col gap-4 pt-4">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-4">
                            <div className="relative h-16 w-16 overflow-hidden rounded-md border">
                              <Image
                                src={item.image.imageUrl}
                                alt={item.name}
                                fill
                                className="object-cover"
                                data-ai-hint={item.image.imageHint}
                              />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium">{item.name}</p>
                              <p className="text-sm text-muted-foreground">
                                Quantity: {item.quantity}
                              </p>
                            </div>
                            <p>{formatPrice(item.price * item.quantity)}</p>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
              <CardFooter className="bg-muted/50 p-6 flex justify-end">
                <p className="font-bold text-lg">
                  Total: {formatPrice(order.total)}
                </p>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
