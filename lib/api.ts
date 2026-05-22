import axios from 'axios';
import Cookies from 'js-cookie';

// Configure base URL for Django backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });

          const { access } = response.data;
          Cookies.set('access_token', access, { expires: 1 }); // 1 day

          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // If refresh fails, clear tokens and redirect to login
        Cookies.remove('access_token');
        Cookies.remove('refresh_token');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// Auth API functions
export const authAPI = {
  register: async (data: RegisterData) => {
    const response = await api.post('/auth/register/', data);
    return response.data;
  },

  login: async (data: LoginData) => {
    const response = await api.post('/auth/login/', data);
    const { access, refresh, user } = response.data;
    
    // Store tokens
    Cookies.set('access_token', access, { expires: 1 });
    Cookies.set('refresh_token', refresh, { expires: 7 });
    
    return { user, access, refresh };
  },

  logout: async () => {
    try {
      const refreshToken = Cookies.get('refresh_token');
      if (refreshToken) {
        await api.post('/auth/logout/', { refresh: refreshToken });
      }
    } finally {
      Cookies.remove('access_token');
      Cookies.remove('refresh_token');
    }
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me/');
    return response.data;
  },
};

// Types
export interface RegisterData {
  email: string;
  password: string;
  password_confirm: string;
  full_name: string;
  age: number;
  education_level: 'high_school' | 'undergraduate' | 'graduate';
  location_type: 'urban' | 'semi_urban' | 'rural';
  digital_literacy: number;
  informed_consent: boolean;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  age: number;
  education_level: string;
  location_type: string;
  digital_literacy: number;
  is_admin: boolean;
  created_at: string;
}

// Posts API functions
export const postsAPI = {
  getPosts: async () => {
    const response = await api.get('/posts/');
    return response.data;
  },

  sharePost: async (postId: number) => {
    const response = await api.post(`/posts/${postId}/share/`);
    return response.data;
  },

  reactToPost: async (postId: number) => {
    const response = await api.post(`/posts/${postId}/react/`);
    return response.data;
  },

  getFactCheck: async (postId: number) => {
    const response = await api.get(`/posts/${postId}/factcheck/`);
    return response.data;
  },

  getUserFeed: async () => {
    const response = await api.get('/posts/feed/');
    return response.data;
  },
};

// Post Types
export interface Post {
  id: number;
  title: string;
  content: string;
  created_at: string;
  share_count: number;
  react_count: number;
  is_factcheck_revealed: boolean;
  factcheck_content?: string;
  user_has_shared: boolean;
  user_has_reacted: boolean;
  user_has_viewed_factcheck: boolean;
  experiment: {
    id: number;
    name: string;
    information_type: string;
  };
}

export interface PostInteraction {
  id: number;
  action: 'share' | 'react' | 'view_factcheck';
  timestamp: string;
}

// Network API functions
export const networkAPI = {
  getNetworkGraph: async (postId?: number) => {
    const params = postId ? `?post=${postId}` : '';
    const response = await api.get(`/network/graph/${params}`);
    return response.data;
  },

  getNetworkStats: async (postId?: number) => {
    const params = postId ? `?post=${postId}` : '';
    const response = await api.get(`/network/graph/stats/${params}`);
    return response.data;
  },

  getExperiments: async () => {
    const response = await api.get('/experiments/');
    return response.data;
  },

  getPosts: async (experimentId?: number) => {
    const params = experimentId ? `?experiment=${experimentId}` : '';
    const response = await api.get(`/posts/${params}`);
    return response.data;
  },
};

export default api;