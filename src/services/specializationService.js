import api from './api';

export function listSpecializations() {
  return api.get('/api/specialization').then((response) => response.data);
}

export function getSpecialization(id) {
  return api.get(`/api/specialization/${id}`).then((response) => response.data);
}

export function createSpecialization(payload) {
  return api.post('/api/specialization', payload).then((response) => response.data);
}

export function deleteSpecialization(id) {
  return api.delete(`/api/specialization/${id}`);
}

export function listSpecializationTrainers(id) {
  return api.get(`/api/specialization/${id}/trainers`).then((response) => response.data);
}
