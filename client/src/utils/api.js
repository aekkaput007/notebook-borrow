const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
  }
  return data;
}

export const api = {
  // Notebooks
  getNotebooks: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/notebooks${query ? `?${query}` : ''}`);
  },
  getNotebookByIdentifier: (identifier) => {
    return request(`/notebooks/${encodeURIComponent(identifier)}`);
  },
  createNotebook: (data) => {
    return request('/notebooks', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateNotebook: (id, data) => {
    return request(`/notebooks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteNotebook: (id) => {
    return request(`/notebooks/${id}`, {
      method: 'DELETE'
    });
  },

  // Borrow & Return
  borrowNotebook: (data) => {
    return request('/borrow', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  returnNotebook: (data) => {
    let admin_username = data.admin_username;
    if (!admin_username) {
      try {
        const saved = localStorage.getItem('notebook_admin_user');
        if (saved) {
          const user = JSON.parse(saved);
          admin_username = user.username;
        }
      } catch {}
    }
    return request('/return', {
      method: 'POST',
      body: JSON.stringify({ ...data, admin_username })
    });
  },

  // History & Overdue
  getRecords: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/records${query ? `?${query}` : ''}`);
  },
  getOverdue: () => {
    return request('/overdue');
  },

  // Dashboard Stats
  getStats: () => {
    return request('/stats');
  },

  // Admin Auth
  loginAdmin: (credentials) => {
    return request('/admin/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }
};

