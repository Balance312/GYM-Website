import api from './api';

export function listMembers({ name, page, size, sort } = {}) {
  const params = { page, size };
  if (name) params.name = name;
  if (sort) params.sort = sort;
  return api.get('/api/members', { params }).then((response) => response.data);
}

export function getMember(id) {
  return api.get(`/api/members/${id}`).then((response) => response.data);
}

export function getMyProfile() {
  return api.get('/api/members/me').then((response) => response.data);
}

export function createMember(payload) {
  return api.post('/api/members', payload).then((response) => response.data);
}

export function updateMember(id, payload) {
  return api.put(`/api/members/${id}`, payload).then((response) => response.data);
}

export function deactivateMember(id) {
  return api.delete(`/api/members/${id}`);
}

export function reactivateMember(id) {
  return api.patch(`/api/members/${id}/reactivate`).then((response) => response.data);
}

export function listMemberships(memberId) {
  return api.get(`/api/members/${memberId}/memberships`).then((response) => response.data);
}

export function purchaseMembership(memberId, payload) {
  return api
    .post(`/api/members/${memberId}/memberships`, payload)
    .then((response) => response.data);
}
