import { create } from 'zustand';
import { authApi, siteApi, rowApi, siteFieldApi } from '../utils/apiClient';

const TOKEN_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';
const THEME_KEY = 'cms_theme';

const getInitialAuth = () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const refresh = localStorage.getItem(REFRESH_KEY);
    if (token && refresh) return { token, refreshToken: refresh };
  } catch {}
  return null;
};

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;
  } catch {}
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

let rowIdCounter = 0;

const createEmptyRow = () => ({
  id: ++rowIdCounter,
  status: 'idle',
  message: '',
});

const initialAuth = getInitialAuth();
const initialTheme = getInitialTheme();

export const useStore = create((set, get) => ({
  user: null,
  token: initialAuth?.token || null,
  refreshToken: initialAuth?.refreshToken || null,
  isAuthenticated: !!initialAuth,
  loading: false,
  initialLoading: true,

  sites: [],
  activeSiteId: null,
  customFields: [],

  theme: initialTheme,
  rows: [createEmptyRow()],
  isUpdating: false,
  toasts: [],

  toggleTheme: () => {
    const newTheme = get().theme === 'light' ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, newTheme);
    set({ theme: newTheme });
  },

  login: (token, refreshToken, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(REFRESH_KEY, refreshToken);
    set({ token, refreshToken, user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    set({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      loading: false,
      initialLoading: false,
      sites: [],
      activeSiteId: null,
      rows: [createEmptyRow()],
    });
  },

  setUser: (user) => set({ user }),

  loadProfile: async () => {
    try {
      const { data } = await authApi.getMe();
      set({ user: data.user, initialLoading: false });
      return data;
    } catch {
      get().logout();
      return null;
    }
  },

  loadSites: async () => {
    try {
      const { data } = await siteApi.getAll();
      set({ sites: data.sites });
      if (data.sites.length > 0 && !get().activeSiteId) {
        set({ activeSiteId: data.sites[0].id });
      }
      set({ initialLoading: false });
      return data.sites;
    } catch (err) {
      set({ initialLoading: false });
      return [];
    }
  },

  setActiveSite: (siteId) => set({ activeSiteId: siteId }),

  loadCustomFields: async (siteId) => {
    try {
      const { data } = await siteFieldApi.getAll(siteId || get().activeSiteId);
      set({ customFields: data.fields });
      return data.fields;
    } catch {
      set({ customFields: [] });
      return [];
    }
  },

  loadRows: async (siteId) => {
    try {
      const targetSiteId = siteId || get().activeSiteId;
      const { data: fieldsData } = await siteFieldApi.getAll(targetSiteId);
      const fieldDefs = fieldsData.fields || [];
      set({ customFields: fieldDefs });

      const { data } = await rowApi.getAll({ siteId: targetSiteId });
      if (data.rows.length > 0) {
        const mapped = data.rows.map((r) => {
          const row = {
            id: r.id,
            status: r.status,
            message: r.message,
          };
          fieldDefs.forEach((field) => {
            const snakeName = field.name;
            const camelName = field.name.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
            row[snakeName] = r[snakeName] ?? r[camelName] ?? '';
          });
          return row;
        });
        set({ rows: mapped });
      } else {
        set({ rows: [createEmptyRow()] });
      }
    } catch {
      set({ rows: [createEmptyRow()] });
    }
  },

  addRow: () =>
    set((state) => ({
      rows: [...state.rows, createEmptyRow()],
    })),

  removeRow: (id) =>
    set((state) => ({
      rows: state.rows.length > 1 ? state.rows.filter((r) => r.id !== id) : state.rows,
    })),

  resetRow: (id) =>
    set((state) => ({
      rows: state.rows.map((r) =>
        r.id === id
          ? { id, status: 'idle', message: '' }
          : r
      ),
    })),

  updateRow: (id, field, value) =>
    set((state) => ({
      rows: state.rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    })),

  updateCustomField: (id, fieldName, value) =>
    set((state) => ({
      rows: state.rows.map((r) =>
        r.id === id ? { ...r, [fieldName]: value } : r
      ),
    })),

  setRows: (rows) =>
    set(() => ({
      rows: rows.map((r) => ({
        ...createEmptyRow(),
        ...r,
        status: 'idle',
        message: '',
      })),
    })),

  setRowStatus: (id, status, message = '') =>
    set((state) => ({
      rows: state.rows.map((r) => (r.id === id ? { ...r, status, message } : r)),
    })),

  setIsUpdating: (isUpdating) => set({ isUpdating }),

  addToast: (type, message) => {
    const id = Date.now();
    set((state) => ({
      toasts: [...state.toasts, { id, type, message }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3500);
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
