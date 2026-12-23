import api, { AUTH_TOKEN_STORAGE_KEY, AUTH_USER_STORAGE_KEY } from './api';

export async function login({ email, password }) {
  const { data } = await api.post('/api/auth/login', { email, password });

  localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
  localStorage.setItem(
    AUTH_USER_STORAGE_KEY,
    JSON.stringify({
      id: data.id,
      memberId: data.memberId ?? null,
      trainerId: data.trainerId ?? null,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      gender: data.gender,
      dateOfBirth: data.dateOfBirth,
      role: data.role,
      createdAt: data.createdAt,
    }),
  );

  return data;
}

export function registerMember(payload) {
  return api.post('/api/members', payload).then((response) => response.data);
}

export function readStoredUser() {
  const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  localStorage.removeItem(AUTH_USER_STORAGE_KEY);
}
