import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken });

        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (err) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  refreshToken: (refreshToken) => api.post('/auth/refresh-token', { refreshToken }),
};

export const siteApi = {
  getAll: () => api.get('/sites'),
  create: (data) => api.post('/sites', data),
  update: (id, data) => api.put(`/sites/${id}`, data),
  delete: (id) => api.delete(`/sites/${id}`),
};

export const rowApi = {
  getAll: (params) => api.get('/rows', { params }),
  create: (data) => api.post('/rows', data),
  update: (id, data) => api.put(`/rows/${id}`, data),
  delete: (id) => api.delete(`/rows/${id}`),
  bulkUpdate: (rows) => api.post('/rows/bulk', { rows }),
  import: (siteId, rows) => api.post('/rows/import', { siteId, rows }),
};

export const wpApi = {
  validate: (siteId) => api.post('/wp/validate', { siteId }),
  getPageIdBySlug: (siteId, slug) => api.post('/wp/page-id', { siteId, slug }),
  updatePageAcf: (siteId, pageId, acfData) => api.post('/wp/update-acf', { siteId, pageId, acfData }),
  getPages: (siteId, params) => api.get('/wp/pages', { params: { siteId, ...params } }),
  getPosts: (siteId, params) => api.get('/wp/posts', { params: { siteId, ...params } }),
  getStats: (siteId) => api.get('/wp/stats', { params: { siteId } }),
  createPost: (siteId, data) => api.post('/wp/create-post', { siteId, ...data }),
  createPage: (siteId, data) => api.post('/wp/create-page', { siteId, ...data }),
  getCategories: (siteId) => api.get('/wp/categories', { params: { siteId } }),
  getTags: (siteId) => api.get('/wp/tags', { params: { siteId } }),
  getMedia: (siteId, params) => api.get('/wp/media', { params: { siteId, ...params } }),
};

export const billingApi = {
  getInfo: () => api.get('/billing'),
  getStatus: () => api.get('/billing/status'),
  getUpiDetails: () => api.get('/billing/upi'),
  submitPayment: (plan, transactionId) => api.post('/billing/payment-request', { plan, transactionId }),
  createCheckout: (priceId) => api.post('/billing/checkout', { priceId }),
  createPortal: () => api.post('/billing/portal'),
};

export const adminApi = {
  getPayments: () => api.get('/admin/payments'),
  approvePayment: (id) => api.post(`/admin/payments/${id}/approve`),
  rejectPayment: (id, reason) => api.post(`/admin/payments/${id}/reject`, { reason }),
  getUsers: () => api.get('/admin/users'),
  updateUserPlan: (userId, plan) => api.put(`/admin/users/${userId}/plan`, { plan }),
};

export const usageApi = {
  track: (type, count) => api.post('/usage/track', { type, count }),
  getStatus: () => api.get('/usage/status'),
};

export const chatApi = {
  getHistories: () => api.get('/chats'),
  getMessages: (chatId) => api.get(`/chats/${chatId}`),
  createChat: (title, messages) => api.post('/chats', { title, messages }),
  addMessage: (chatId, role, content) => api.post(`/chats/${chatId}/messages`, { role, content }),
  updateTitle: (chatId, title) => api.put(`/chats/${chatId}`, { title }),
  deleteChat: (chatId) => api.delete(`/chats/${chatId}`),
};

export const siteFieldApi = {
  getAll: (siteId) => api.get(`/sites/${siteId}/fields`),
  create: (siteId, data) => api.post(`/sites/${siteId}/fields`, data),
  update: (id, data) => api.put(`/fields/${id}`, data),
  delete: (id) => api.delete(`/fields/${id}`),
};
