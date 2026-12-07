'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  addToCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from '@/lib/api';
import type {
  ApiResult,
  CartMutationResponse,
  CartResponse,
} from '@/types/api';

export interface CartContextValue {
  cart: CartResponse | null;
  totalQuantity: number;
  isLoading: boolean;
  cartError: string | null;
  refreshCart: () => Promise<ApiResult<CartResponse>>;
  addItem: (
    variantId: number,
    quantity?: number,
  ) => Promise<ApiResult<CartMutationResponse>>;
  updateItem: (
    variantId: number,
    quantity: number,
  ) => Promise<ApiResult<CartMutationResponse>>;
  removeItem: (variantId: number) => Promise<ApiResult<null>>;
}

const CartContext = createContext<CartContextValue | null>(null);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [cartError, setCartError] = useState<string | null>(null);

  const refreshCart = useCallback(async (): Promise<
    ApiResult<CartResponse>
  > => {
    const result = await fetchCart();
    if (result.data) {
      setCart(result.data);
      setCartError(null);
    } else {
      setCartError(result.error);
    }
    setIsLoading(false);
    return result;
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialCart() {
      const result = await fetchCart();
      if (!active) return;
      if (result.data) {
        setCart(result.data);
        setCartError(null);
      } else {
        setCartError(result.error);
      }
      setIsLoading(false);
    }

    void loadInitialCart();
    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback(
    async (
      variantId: number,
      quantity = 1,
    ): Promise<ApiResult<CartMutationResponse>> => {
      const result = await addToCart(variantId, quantity);
      if (!result.error) {
        await refreshCart();
      }
      return result;
    },
    [refreshCart],
  );

  const updateItem = useCallback(
    async (
      variantId: number,
      quantity: number,
    ): Promise<ApiResult<CartMutationResponse>> => {
      const result = await updateCartItem(variantId, quantity);
      if (!result.error || result.status === 404) {
        await refreshCart();
      }
      return result;
    },
    [refreshCart],
  );

  const removeItem = useCallback(
    async (variantId: number): Promise<ApiResult<null>> => {
      const result = await removeCartItem(variantId);
      if (!result.error || result.status === 404) {
        await refreshCart();
      }
      return result;
    },
    [refreshCart],
  );

  const totalQuantity = cart?.total_quantity ?? 0;

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      totalQuantity,
      isLoading,
      cartError,
      refreshCart,
      addItem,
      updateItem,
      removeItem,
    }),
    [
      cart,
      totalQuantity,
      isLoading,
      cartError,
      refreshCart,
      addItem,
      updateItem,
      removeItem,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
