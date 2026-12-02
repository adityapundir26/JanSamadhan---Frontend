// All server communication uses the Fetch API.
// The base URL comes from an environment variable (see .env.example).
export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const fileUrl = (path) => (path ? `${BASE_URL}${path}` : '');

let refreshRequest;
const refreshAccessToken = async () => {
  if (!refreshRequest) {
    refreshRequest = fetch(`${BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) throw new Error(data.message || 'Session expired');
      localStorage.setItem('token', data.token);
      return data.token;
    }).finally(() => { refreshRequest = null; });
  }
  return refreshRequest;
};

export async function api(path, { method = 'GET', body, isForm = false } = {}) {
  const skipRefresh = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh', '/api/auth/logout']
    .includes(path.split('?')[0]);
  const send = async (token) => {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body && !isForm) headers['Content-Type'] = 'application/json';
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  };

  let result;
  try {
    result = await send(localStorage.getItem('token'));
    if (result.res.status === 401 && !skipRefresh) {
      try {
        const token = await refreshAccessToken();
        result = await send(token);
      } catch {
        localStorage.removeItem('token');
      }
    }
  } catch {
    throw new Error('Cannot reach the server. Please check your connection and try again.');
  }
  const { res, data } = result;
  if (path === '/api/auth/refresh' && res.ok && data.token) localStorage.setItem('token', data.token);
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}
