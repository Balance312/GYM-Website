import api from './api';

export function listAllSessions({ status, startDate, endDate, page, size, sort } = {}) {
  const params = { page, size };
  if (status) params.status = status;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  if (sort) params.sort = sort;
  return api.get('/api/sessions', { params }).then((response) => response.data);
}

export function listMemberSessions(memberId, { status, startDate, endDate } = {}) {
  const params = {};
  if (status) params.status = status;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  return api
    .get(`/api/members/${memberId}/sessions`, { params })
    .then((response) => response.data);
}

export function listTrainerSessions(trainerId, { status, startDate, endDate } = {}) {
  const params = {};
  if (status) params.status = status;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  return api
    .get(`/api/trainers/${trainerId}/sessions`, { params })
    .then((response) => response.data);
}

export function getSession(id) {
  return api.get(`/api/sessions/${id}`).then((response) => response.data);
}

export function bookSession(payload) {
  return api.post('/api/sessions', payload).then((response) => response.data);
}

export function confirmSession(id) {
  return api.patch(`/api/sessions/${id}/confirm`).then((response) => response.data);
}

export function cancelSession(id) {
  return api.patch(`/api/sessions/${id}/cancel`).then((response) => response.data);
}

export function completeSession(id) {
  return api.patch(`/api/sessions/${id}/complete`).then((response) => response.data);
}

export function markNoShow(id) {
  return api.patch(`/api/sessions/${id}/no-show`).then((response) => response.data);
}

export function getAvailableSlots(trainerId, date) {
  return api
    .get(`/api/trainers/${trainerId}/available-slots`, { params: { date } })
    .then((response) => response.data);
}
