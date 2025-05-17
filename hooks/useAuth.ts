import { useState, useEffect } from 'react';
import { api } from '@/lib/api/client';
import { router } from 'expo-router';
import type { User } from '@/lib/api/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      setLoading(true);
      const response = await api.getUser();
      setUser(response.data);
      setError(null);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function login(email: string, password: string) {
    try {
      setLoading(true);
      setError(null);
      const response = await api.login({ email, password });
      setUser(response.data);
      router.replace('/');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function register(name: string, email: string, password: string, phone: string) {
    try {
      setLoading(true);
      setError(null);
      await api.register({ name, email, password, phone });
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      setLoading(true);
      await api.logout();
      setUser(null);
      router.replace('/');
    } catch (err: any) {
      setError(err.message || 'Logout failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return {
    user,
    loading,
    error,
    login,
    register,
    logout,
  };
}