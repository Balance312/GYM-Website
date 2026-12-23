import api from './api';

export function listPlans() {
  return api.get('/api/membership-plans').then((response) => response.data);
}

export function getPlan(id) {
  return api.get(`/api/membership-plans/${id}`).then((response) => response.data);
}

export function createPlan(payload) {
  return api.post('/api/membership-plans', payload).then((response) => response.data);
}

export function archivePlan(id) {
  return api.patch(`/api/membership-plans/${id}/archive`).then((response) => response.data);
}
