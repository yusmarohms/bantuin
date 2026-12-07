
// Centralized Laravel API client for BANTUIN

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'bantuin.api-token';

export function setAuthToken(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('Token autentikasi tidak valid.');
  }

  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function getAuthToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearAuthToken() {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  headers.set('Accept', 'application/json');

  if (options.body !== undefined && !isFormData) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    throw new Error(
      'Tidak dapat terhubung ke server Laravel. Pastikan backend berjalan.',
      { cause: error },
    );
  }

  const contentType = response.headers.get('content-type') || '';

  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload !== null
        ? payload.message || 'Permintaan ke server gagal.'
        : payload || 'Permintaan ke server gagal.';

    const apiError = new Error(message);
    apiError.status = response.status;
    apiError.errors =
      typeof payload === 'object' && payload !== null
        ? payload.errors || null
        : null;

    throw apiError;
  }

  return payload;
}

// AUTENTIKASI

export async function login(email, password) {
  const result = await request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  setAuthToken(result.token);

  return result;
}

export function getCurrentUser() {
  return request('/me');
}

export async function logout() {
  try {
    return await request('/logout', {
      method: 'POST',
    });
  } finally {
    clearAuthToken();
  }
}

export function register(data) {
  return request('/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function resendVerificationEmail(email) {
  return request('/email/verification-notification', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

// PASSWORD RESET

export function forgotPassword(email) {
  return request('/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(data) {
  return request('/reset-password', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// PROFIL PENGGUNA

export function updateProfile(data) {
  return request('/profile', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function updateProfilePhoto(file) {
  const formData = new FormData();
  formData.append('avatar', file);

  return request('/profile/photo', {
    method: 'POST',
    body: formData,
  });
}

// TASK / PEKERJAAN

export function getTasks(params = {}) {
  const query = new URLSearchParams(params).toString();

  return request(`/tasks${query ? `?${query}` : ''}`);
}

export function createTask(taskData) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData),
  });
}

export function getTask(id) {
  return request(`/tasks/${encodeURIComponent(id)}`);
}

export function updateTask(id, taskData) {
  return request(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(taskData),
  });
}

export function deleteTask(id) {
  return request(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export { API_BASE_URL };
