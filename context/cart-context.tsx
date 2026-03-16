"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CartItem } from "@/types";
import type { ProductType } from "@prisma/client";

interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "productId"> & { productId: string }) => void;
  removeItem: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = "revstore-cart";

function loadCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    saveCart(next);
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "productId"> & { productId: string }) => {
      const cartItem: CartItem = {
        ...item,
        productType: item.productType ?? "MADE_TO_ORDER",
        requiresSize: item.requiresSize ?? true,
      };
      setItems((prev) => {
        const key = `${cartItem.productId}:${cartItem.size}`;
        const idx = prev.findIndex(
          (i) => i.productId === cartItem.productId && i.size === cartItem.size
        );
        let next: CartItem[];
        if (idx >= 0) {
          next = prev.slice();
          next[idx] = {
            ...next[idx],
            quantity: next[idx].quantity + cartItem.quantity,
          };
        } else {
          next = [...prev, cartItem];
        }
        saveCart(next);
        return next;
      });
    },
    []
  );

  const removeItem = useCallback((productId: string, size: string) => {
    setItems((prev) => {
      const next = prev.filter(
        (i) => !(i.productId === productId && i.size === size)
      );
      saveCart(next);
      return next;
    });
  }, []);

  const updateQuantity = useCallback(
    (productId: string, size: string, quantity: number) => {
      if (quantity < 1) {
        removeItem(productId, size);
        return;
      }
      setItems((prev) => {
        const next = prev.map((i) =>
          i.productId === productId && i.size === size
            ? { ...i, quantity }
            : i
        );
        saveCart(next);
        return next;
      });
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    saveCart([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((acc, i) => acc + i.quantity, 0),
    [items]
  );
  const totalAmount = useMemo(
    () => items.reduce((acc, i) => acc + i.price * i.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems,
      totalAmount,
    }),
    [items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalAmount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
