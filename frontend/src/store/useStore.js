import { create } from 'zustand';
import axios from 'axios';

let rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5003/api';
if (rawApiUrl && !rawApiUrl.endsWith('/api') && !rawApiUrl.endsWith('/api/')) {
  rawApiUrl = rawApiUrl.endsWith('/') ? `${rawApiUrl}api` : `${rawApiUrl}/api`;
}
const API_BASE = rawApiUrl;

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

let clerkGetToken = null;
export const setClerkGetToken = (fn) => { clerkGetToken = fn; };

api.interceptors.request.use(async (config) => {
  if (clerkGetToken) {
    try {
      const token = await clerkGetToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch (err) {
      console.error('Error fetching Clerk token:', err);
    }
  }
  return config;
});

const getSystemTheme = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const applyTheme = (preference) => {
  const resolved = preference === 'system' ? getSystemTheme() : preference;
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
  return resolved;
};

export const useStore = create((set, get) => ({
  // Authentication state — existing behavior preserved.
  user: JSON.parse(localStorage.getItem('lms_user')) || null,
  isAuthenticated: !!localStorage.getItem('lms_user'),

  setUser: (user) => {
    if (user) {
      localStorage.setItem('lms_user', JSON.stringify(user));
      set({ user, isAuthenticated: true });
    } else {
      localStorage.removeItem('lms_user');
      set({ user: null, isAuthenticated: false });
    }
  },

  logout: () => {
    localStorage.removeItem('lms_user');
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (userData) => {
    const updated = { ...get().user, ...userData };
    localStorage.setItem('lms_user', JSON.stringify(updated));
    set({ user: updated });
  },

  // Language state — existing behavior preserved.
  language: localStorage.getItem('lms_language') || 'en',
  setLanguage: (lang) => {
    localStorage.setItem('lms_language', lang);
    set({ language: lang });
  },

  // Appearance preference: light | dark | system.
  theme: localStorage.getItem('lms_theme') || 'system',
  resolvedTheme: 'light',
  setTheme: (preference) => {
    const safePreference = ['light', 'dark', 'system'].includes(preference) ? preference : 'system';
    localStorage.setItem('lms_theme', safePreference);
    const resolvedTheme = applyTheme(safePreference);
    set({ theme: safePreference, resolvedTheme });
  },
  toggleTheme: () => {
    const next = get().resolvedTheme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
  initTheme: () => {
    const preference = localStorage.getItem('lms_theme') || 'system';
    const resolvedTheme = applyTheme(preference);
    set({ theme: preference, resolvedTheme });

    // Keep System mode in sync if the operating-system preference changes.
    if (get()._themeMediaHandler) {
      window.matchMedia?.('(prefers-color-scheme: dark)')
        .removeEventListener?.('change', get()._themeMediaHandler);
    }
    const handler = () => {
      if (get().theme === 'system') {
        const nextResolved = applyTheme('system');
        set({ resolvedTheme: nextResolved });
      }
    };
    window.matchMedia?.('(prefers-color-scheme: dark)')
      .addEventListener?.('change', handler);
    set({ _themeMediaHandler: handler });
  },

  // Toast notifications — existing behavior preserved.
  toasts: [],
  addToast: (message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
    }, 4000);
  },
  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
  },
}));

// Existing 401 session handling preserved.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('lms_user');
      useStore.setState({ user: null, isAuthenticated: false });
      if (window.Clerk) window.Clerk.signOut();
      if (!['/login', '/register', '/'].includes(window.location.pathname)) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
