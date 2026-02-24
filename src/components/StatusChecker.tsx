'use client';

import { useEffect, useState } from 'react';
import { useFirebase } from '@/firebase/provider';
import { collection, getDocs } from 'firebase/firestore';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function StatusChecker() {
    const { firestore, auth } = useFirebase();
    const { user, loading: authLoading } = useAuth();
    const [firestoreStatus, setFirestoreStatus] = useState<'loading' | 'ok' | 'error'>('loading');
    const [firestoreError, setFirestoreError] = useState<string | null>(null);

    useEffect(() => {
        const checkFirestore = async () => {
            if (!firestore) return;
            try {
                // Try to read products collection
                const productsCol = collection(firestore, 'products');
                await getDocs(productsCol);
                setFirestoreStatus('ok');
            } catch (err: any) {
                console.error('Firestore check failed:', err);
                setFirestoreStatus('error');
                setFirestoreError(err.message);
            }
        };

        checkFirestore();
    }, [firestore]);

    return (
        <div className="flex flex-col gap-4 max-w-md mx-auto p-4">
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">System Connectivity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <span>Firebase Auth</span>
                        {authLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        ) : user ? (
                            <div className="flex items-center gap-1 text-green-600 font-medium">
                                <CheckCircle className="h-5 w-5" /> Connected
                            </div>
                        ) : (
                            <div className="flex items-center gap-1 text-red-600 font-medium">
                                <XCircle className="h-5 w-5" /> Disconnected
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between">
                        <span>Firestore Database</span>
                        {firestoreStatus === 'loading' ? (
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        ) : firestoreStatus === 'ok' ? (
                            <div className="flex items-center gap-1 text-green-600 font-medium">
                                <CheckCircle className="h-5 w-5" /> Working
                            </div>
                        ) : (
                            <div className="flex items-center gap-1 text-red-600 font-medium">
                                <XCircle className="h-5 w-5" /> Error
                            </div>
                        )}
                    </div>
                    {firestoreError && (
                        <p className="text-xs text-red-500 mt-2 bg-red-50 p-2 rounded border border-red-100 italic">
                            {firestoreError}
                        </p>
                    )}

                    <div className="pt-4 border-t flex flex-col gap-2">
                        <div className="text-sm">
                            <p><strong>Auth ID:</strong> <span className="text-xs font-mono">{auth?.currentUser?.uid || 'null'}</span></p>
                            <p><strong>User ID:</strong> <span className="text-xs font-mono">{user?.id || 'null'}</span></p>
                            <p><strong>Role:</strong> {user?.role || 'Guest'}</p>
                        </div>

                        <button
                            onClick={async () => {
                                if (!firestore) return;
                                try {
                                    const { PlaceHolderImages } = await import('@/lib/placeholder-images');
                                    const { addDoc, collection } = await import('firebase/firestore');
                                    const productsCol = collection(firestore, 'products');

                                    alert('Seeding started...');
                                    for (const p of PlaceHolderImages.filter(i => i.id.startsWith('product-'))) {
                                        await addDoc(productsCol, {
                                            name: p.description,
                                            description: `Premium ${p.description} from our curated collection.`,
                                            price: Math.floor(Math.random() * 500) + 100,
                                            image: p,
                                            category: 'Apparel',
                                            stockQuantity: 10,
                                            featured: true
                                        });
                                    }
                                    alert('Seeding complete! Refresh the page.');
                                } catch (err: any) {
                                    alert('Seeding failed: ' + err.message);
                                }
                            }}
                            className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded w-fit hover:opacity-80 transition-opacity"
                        >
                            Seed Initial Products
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
