"use client";

import {
    collection,
    getDocs,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    writeBatch,
    Firestore,
    DocumentData,
    QueryDocumentSnapshot,
    runTransaction,
    increment,
    setDoc,
} from "firebase/firestore";
import { Product, CartItem } from "@/lib/types";
import { errorEmitter } from "./error-emitter";
import { FirestorePermissionError } from "./errors";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import type { ProductFormData } from '@/lib/types';

const PRODUCT_COLLECTION = "products";

const getProductPayload = (productData: ProductFormData) => {
    let image;
    if (productData.imageUrl) {
        image = {
            id: `custom-${Date.now()}`,
            description: productData.name,
            imageUrl: productData.imageUrl,
            imageHint: 'custom image'
        }
    } else {
        image = PlaceHolderImages.find(p => p.id === productData.imageId) || PlaceHolderImages.find(p => p.id === 'product-9')!;
    }

    return {
        name: productData.name,
        description: productData.description,
        price: productData.price,
        image: image,
        category: productData.category,
        featured: productData.featured || false,
        stockQuantity: productData.stockQuantity,
    }
}

export const getProducts = async (db: Firestore): Promise<Product[]> => {
    const productsCol = collection(db, PRODUCT_COLLECTION);
    try {
        const snapshot = await getDocs(productsCol);
        return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Product));
    } catch (e) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: productsCol.path,
            operation: 'list'
        }));
        return [];
    }
};

export const addProduct = async (db: Firestore, productData: ProductFormData): Promise<Product> => {
    const productPayload = getProductPayload(productData);

    if (productPayload.name.includes('error')) {
        return Promise.reject(new Error("Failed to add product due to an error."));
    }
    const productsCol = collection(db, PRODUCT_COLLECTION);

    try {
        const docRef = await addDoc(productsCol, productPayload);
        return { id: docRef.id, ...productPayload };
    } catch (e) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: productsCol.path,
            operation: 'create',
            requestResourceData: productPayload,
        }));
        throw e;
    }
};

export const addMultipleProducts = async (db: Firestore, productsData: ProductFormData[]): Promise<void> => {
    const productsCol = collection(db, PRODUCT_COLLECTION);
    const batch = writeBatch(db);

    const productsToCreate = productsData.map(product => getProductPayload(product as ProductFormData));

    productsToCreate.forEach(product => {
        const docRef = doc(productsCol);
        batch.set(docRef, product);
    });

    try {
        await batch.commit();
    } catch (e) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: productsCol.path,
            operation: 'write',
            requestResourceData: productsToCreate,
        }));
        throw e;
    }
};

export const updateProduct = async (db: Firestore, productId: string, productData: ProductFormData): Promise<void> => {
    const productPayload = getProductPayload(productData);

    if (productPayload.name.includes('error')) {
        return Promise.reject(new Error("Failed to update product due to an error."));
    }
    const productRef = doc(db, PRODUCT_COLLECTION, productId);
    try {
        await setDoc(productRef, productPayload, { merge: true });
    } catch (e) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: productRef.path,
            operation: 'update',
            requestResourceData: productPayload,
        }));
        throw e;
    }
};

export const deleteProduct = async (db: Firestore, productId: string): Promise<void> => {
    const productRef = doc(db, PRODUCT_COLLECTION, productId);
    try {
        await deleteDoc(productRef);
    } catch (e) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: productRef.path,
            operation: 'delete'
        }));
        throw e;
    }
};

export const updateProductStock = async (db: Firestore, items: CartItem[]): Promise<void> => {
    try {
        await runTransaction(db, async (transaction) => {
            for (const item of items) {
                const productRef = doc(db, PRODUCT_COLLECTION, item.id);
                const productDoc = await transaction.get(productRef);
                if (!productDoc.exists()) {
                    throw new Error(`Product with ID ${item.id} not found.`);
                }

                const currentStock = productDoc.data().stockQuantity;
                if (currentStock < item.quantity) {
                    throw new Error(`Not enough stock for ${item.name}. Only ${currentStock} left.`);
                }

                transaction.update(productRef, {
                    stockQuantity: increment(-item.quantity)
                });
            }
        });
    } catch (e: any) {
        console.error("Stock update transaction failed: ", e);
        throw e;
    }
};
