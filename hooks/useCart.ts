import { useState, useEffect } from 'react';
import { api } from '@/lib/api/client';
import type { CartItem } from '@/lib/api/types';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchCart() {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getCart();
      setItems(response.data);
    } catch (err) {
      setError('Ошибка при загрузке корзины');
    } finally {
      setLoading(false);
    }
  }

  async function addItem(productId: number, quantity: number) {
    try {
      setError(null);
      await api.addToCart(productId, quantity);
      await fetchCart();
    } catch (err) {
      setError('Ошибка при добавлении товара в корзину');
      throw err;
    }
  }

  async function updateItem(itemId: number, quantity: number) {
    try {
      setError(null);
      await api.updateCartItem(itemId, quantity);
      await fetchCart();
    } catch (err) {
      setError('Ошибка при обновлении количества товара');
      throw err;
    }
  }

  async function removeItem(itemId: number) {
    try {
      setError(null);
      await api.removeFromCart(itemId);
      await fetchCart();
    } catch (err) {
      setError('Ошибка при удалении товара из корзины');
      throw err;
    }
  }

  useEffect(() => {
    fetchCart();
  }, []);

  return {
    items,
    loading,
    error,
    addItem,
    updateItem,
    removeItem,
    refresh: fetchCart,
  };
}