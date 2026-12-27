import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Cart } from '@app-types/index';
import { cartService } from '@services/cartService';
import { useAuth } from './AuthContext';
import LoginRequiredModal from '../components/shared/LoginRequiredModal';

interface CartContextType {
  cart: Cart | null;
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  addToCart: (productId: number, quantity: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { isAuthenticated, isAdmin, isLoading: isAuthLoading } = useAuth();

  // Load cart when user logs in
  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      refreshCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated, isAdmin]);

  const refreshCart = async () => {
    if (!isAuthenticated || isAdmin) return;

    setIsLoading(true);
    try {
      const cartData = await cartService.getCart();
      setCart(cartData);
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = async (productId: number, quantity: number) => {
    if (!isAuthLoading && !isAuthenticated) {
      setShowLoginModal(true);
      throw new Error('ログインが必要です');
    }

    setIsLoading(true);
    try {
      const updatedCart = await cartService.addItem(productId, quantity);
      setCart(updatedCart);
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    setIsLoading(true);
    try {
      const updatedCart = await cartService.updateItem(itemId, quantity);
      setCart(updatedCart);
    } finally {
      setIsLoading(false);
    }
  };

  const removeItem = async (itemId: number) => {
    setIsLoading(true);
    try {
      const updatedCart = await cartService.removeItem(itemId);
      setCart(updatedCart);
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = async () => {
    setIsLoading(true);
    try {
      await cartService.clearCart();
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  };

  // APIが返す item_count (camelCase変換後: itemCount) を優先し、フォールバックで items から集計
  const itemCount = (cart as any)?.itemCount ?? cart?.items?.reduce((count, item) => count + item.quantity, 0) ?? 0;
  const subtotal = cart ? cartService.calculateSubtotal(cart.items) : 0;

  const value: CartContextType = {
    cart,
    itemCount,
    subtotal,
    isLoading,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {showLoginModal && <LoginRequiredModal onClose={() => setShowLoginModal(false)} />}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
