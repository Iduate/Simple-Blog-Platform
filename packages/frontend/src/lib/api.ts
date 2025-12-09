import type { AuthResponse, PaginatedPosts, Post, UserProfile } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

const parsePayload = async (response: Response) => {
  const raw = await response.text();
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new Error('Invalid server response');
  }
};

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await parsePayload(response);

  if (!response.ok) {
    const message = (payload as { error?: string } | null)?.error ?? 'Unexpected server error';
    throw new Error(message);
  }

  if (payload === null || payload === undefined) {
    throw new Error('No data received from server');
  }

  return (payload as { data?: T }).data ?? (payload as T);
};

const request = async <T>(path: string, options: RequestInit = {}, token?: string) => {
  const headers = new Headers(options.headers ?? {});
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });
  return handleResponse<T>(response);
};

export const authApi = {
  register: (payload: { email: string; password: string; displayName: string; role: 'AUTHOR' | 'READER' }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) })
};

export const postApi = {
  listPublic: (params: { page?: number; pageSize?: number; tag?: string; category?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('pageSize', String(params.pageSize));
    if (params.tag) query.set('tag', params.tag);
    if (params.category) query.set('category', params.category);
    if (params.search) query.set('search', params.search);
    const qs = query.toString();
    return request<PaginatedPosts>(`/posts${qs ? `?${qs}` : ''}`);
  },
  getPublic: (id: string) => request<Post>(`/posts/${id}`),
  listAuthor: (token: string) => request<Post[]>('/author/posts', { method: 'GET' }, token),
  getAuthor: (token: string, id: string) => request<Post>(`/author/posts/${id}`, { method: 'GET' }, token),
  create: (token: string, payload: Partial<Post>) =>
    request<Post>('/author/posts', { method: 'POST', body: JSON.stringify(payload) }, token),
  update: (token: string, id: string, payload: Partial<Post>) =>
    request<Post>(`/author/posts/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token),
  remove: (token: string, id: string) =>
    request<void>(`/author/posts/${id}`, { method: 'DELETE' }, token)
};

export const authorApi = {
  list: () => request<UserProfile[]>('/authors')
};
