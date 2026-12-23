import api from './api';

export function listAvailability(trainerId, day) {
  const params = day ? { day } : {};
  return api
    .get(`/api/trainers/${trainerId}/availability`, { params })
    .then((response) => response.data);
}

export function addAvailability(trainerId, payload) {
  return api
    .post(`/api/trainers/${trainerId}/availability`, payload)
    .then((response) => response.data);
}

export function deleteAvailability(trainerId, availabilityId) {
  return api.delete(`/api/trainers/${trainerId}/availability/${availabilityId}`);
}
