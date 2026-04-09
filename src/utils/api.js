import axios from 'axios';

const WP_URL = import.meta.env.VITE_WP_URL.replace(/\/+$/, '');
const WP_USERNAME = import.meta.env.VITE_WP_USERNAME;
const WP_PASSWORD = import.meta.env.VITE_WP_PASSWORD;

const getAuthHeader = () => {
  const encoded = btoa(`${WP_USERNAME}:${WP_PASSWORD}`);
  return `Basic ${encoded}`;
};

export const validateCredentials = async () => {
  try {
    const res = await axios.get(`${WP_URL}/wp-json/wp/v2/pages?per_page=1`, {
      headers: { Authorization: getAuthHeader() },
      timeout: 15000,
    });
    return { success: true, status: res.status };
  } catch (err) {
    if (err.response?.status === 401) {
      return { success: false, error: 'Invalid credentials. Check username and application password.' };
    }
    if (err.response?.status === 403) {
      return { success: false, error: 'Access denied. Ensure Application Passwords are enabled.' };
    }
    if (err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED') {
      return { success: false, error: 'Network error. Check the WordPress URL and CORS settings.' };
    }
    return {
      success: false,
      error: err.response?.data?.message || err.message || 'Unknown error',
    };
  }
};

export const getPageIdBySlug = async (slug) => {
  try {
    const res = await axios.get(`${WP_URL}/wp-json/wp/v2/pages`, {
      params: { slug },
      headers: { Authorization: getAuthHeader() },
      timeout: 15000,
    });
    if (res.data.length === 0) {
      return { success: false, error: `Page with slug "${slug}" not found` };
    }
    return { success: true, id: res.data[0].id };
  } catch (err) {
    if (err.response?.status === 401) {
      return { success: false, error: 'Unauthorized. Credentials may be invalid.' };
    }
    return {
      success: false,
      error: err.response?.data?.message || err.message || 'Failed to fetch page ID',
    };
  }
};

export const updatePageAcf = async (pageId, acfData) => {
  try {
    const res = await axios.post(
      `${WP_URL}/wp-json/wp/v2/pages/${pageId}`,
      { acf: acfData },
      {
        headers: { Authorization: getAuthHeader() },
        timeout: 15000,
      }
    );
    return { success: true, data: res.data };
  } catch (err) {
    if (err.response?.status === 401) {
      return { success: false, error: 'Unauthorized. Credentials may be invalid.' };
    }
    if (err.response?.status === 404) {
      return { success: false, error: `Page ID ${pageId} not found` };
    }
    return {
      success: false,
      error: err.response?.data?.message || err.message || 'Failed to update page',
    };
  }
};

export const getPages = async (page = 1, perPage = 20, search = '') => {
  try {
    const params = { page, per_page: perPage, _embed: true };
    if (search) params.search = search;
    const res = await axios.get(`${WP_URL}/wp-json/wp/v2/pages`, {
      params,
      headers: { Authorization: getAuthHeader() },
      timeout: 15000,
    });
    const total = parseInt(res.headers['x-wp-total'] || '0', 10);
    const totalPages = parseInt(res.headers['x-wp-totalpages'] || '0', 10);
    return { success: true, data: res.data, total, totalPages };
  } catch (err) {
    return {
      success: false,
      error: err.response?.data?.message || err.message || 'Failed to fetch pages',
    };
  }
};

export const getPosts = async (page = 1, perPage = 20, search = '') => {
  try {
    const params = { page, per_page: perPage, _embed: true };
    if (search) params.search = search;
    const res = await axios.get(`${WP_URL}/wp-json/wp/v2/posts`, {
      params,
      headers: { Authorization: getAuthHeader() },
      timeout: 15000,
    });
    const total = parseInt(res.headers['x-wp-total'] || '0', 10);
    const totalPages = parseInt(res.headers['x-wp-totalpages'] || '0', 10);
    return { success: true, data: res.data, total, totalPages };
  } catch (err) {
    return {
      success: false,
      error: err.response?.data?.message || err.message || 'Failed to fetch posts',
    };
  }
};

export const getStats = async () => {
  try {
    const [pagesRes, postsRes, mediaRes] = await Promise.all([
      axios.get(`${WP_URL}/wp-json/wp/v2/pages`, {
        params: { per_page: 1 },
        headers: { Authorization: getAuthHeader() },
        timeout: 15000,
      }),
      axios.get(`${WP_URL}/wp-json/wp/v2/posts`, {
        params: { per_page: 1 },
        headers: { Authorization: getAuthHeader() },
        timeout: 15000,
      }),
      axios.get(`${WP_URL}/wp-json/wp/v2/media`, {
        params: { per_page: 1 },
        headers: { Authorization: getAuthHeader() },
        timeout: 15000,
      }),
    ]);
    return {
      success: true,
      pages: parseInt(pagesRes.headers['x-wp-total'] || '0', 10),
      posts: parseInt(postsRes.headers['x-wp-total'] || '0', 10),
      media: parseInt(mediaRes.headers['x-wp-total'] || '0', 10),
    };
  } catch (err) {
    return {
      success: false,
      error: err.message || 'Failed to fetch stats',
      pages: 0,
      posts: 0,
      media: 0,
    };
  }
};
