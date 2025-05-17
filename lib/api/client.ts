import { Platform } from 'react-native';
import type { 
  LoginRequest, 
  RegisterRequest, 
  ApiResponse, 
  User, 
  Product, 
  Category, 
  CartItem, 
  Order 
} from './types';

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const baseUrl = process.env.EXPO_PUBLIC_API_URL;
    if (!baseUrl) {
      throw new Error('API URL not configured');
    }

    const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    };

    // Add origin header for web platform
    if (Platform.OS === 'web') {
      headers['Origin'] = window.location.origin;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        mode: 'cors',
        credentials: Platform.OS === 'web' ? 'include' : 'omit', // Only include credentials on web
      });

      // Handle non-JSON responses
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Invalid response type: ${contentType}`);
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      // Network errors
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error('Unable to connect to the API. Please check your internet connection and try again.');
      }
      
      // Other errors
      if (error instanceof Error) {
        console.error('API request failed:', error.message);
        throw new Error(`API request failed: ${error.message}`);
      }
      
      console.error('API request failed:', error);
      throw new Error('API request failed: Unknown error');
    }
  }

  // Auth Endpoints
  async getCsrfToken(): Promise<void> {
    if (Platform.OS === 'web') {
      await this.request('/sanctum/csrf-cookie', { 
        method: 'GET',
        credentials: 'include'
      });
    }
  }

  async login(credentials: LoginRequest): Promise<ApiResponse<User>> {
    if (Platform.OS === 'web') {
      await this.getCsrfToken();
    }
    return this.request<ApiResponse<User>>('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    if (Platform.OS === 'web') {
      await this.getCsrfToken();
    }
    return this.request<ApiResponse<User>>('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<void> {
    await this.request('/logout', { method: 'POST' });
  }

  async getUser(): Promise<ApiResponse<User>> {
    return this.request<ApiResponse<User>>('/api/user');
  }

  // Product Endpoints
  async getProducts(): Promise<ApiResponse<Product[]>> {
    return this.request<ApiResponse<Product[]>>('/api/products');
  }

  async searchProducts(query: string): Promise<ApiResponse<Product[]>> {
    return this.request<ApiResponse<Product[]>>(`/api/products/search?query=${encodeURIComponent(query)}`);
  }

  // Category Endpoints
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return this.request<ApiResponse<Category[]>>('/api/categories');
  }

  // Cart Endpoints
  async getCart(): Promise<ApiResponse<CartItem[]>> {
    return this.request<ApiResponse<CartItem[]>>('/api/cart');
  }

  async addToCart(productId: number, quantity: number): Promise<ApiResponse<CartItem>> {
    return this.request<ApiResponse<CartItem>>('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity }),
    });
  }

  async updateCartItem(itemId: number, quantity: number): Promise<ApiResponse<CartItem>> {
    return this.request<ApiResponse<CartItem>>(`/api/cart/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  }

  async removeFromCart(itemId: number): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>(`/api/cart/${itemId}`, {
      method: 'DELETE',
    });
  }

  // Order Endpoints
  async getOrders(): Promise<ApiResponse<Order[]>> {
    return this.request<ApiResponse<Order[]>>('/api/orders');
  }

  async createOrder(): Promise<ApiResponse<Order>> {
    return this.request<ApiResponse<Order>>('/api/orders', {
      method: 'POST',
    });
  }
}

export const api = new ApiClient();