import api from './api';

export function listTrainers({ name, specialization, page, size, sort } = {}) {
  const params = { page, size };
  if (name) params.name = name;
  if (specialization) params.specialization = specialization;
  if (sort) params.sort = sort;
  return api.get('/api/trainers', { params }).then((response) => response.data);
}

export function getTrainer(id) {
  return api.get(`/api/trainers/${id}`).then((response) => response.data);
}

export function createTrainer(payload) {
  return api.post('/api/trainers', payload).then((response) => response.data);
}

export function updateTrainer(id, payload) {
  return api.put(`/api/trainers/${id}`, payload).then((response) => response.data);
}

export function deactivateTrainer(id) {
  return api.delete(`/api/trainers/${id}`);
}

export function reactivateTrainer(id) {
  return api.patch(`/api/trainers/${id}`).then((response) => response.data);
}

export function assignSpecialization(trainerId, specializationId) {
  return api
    .put(`/api/trainers/${trainerId}/specialization`, { specializationId })
    .then((response) => response.data);
}

export async function findTrainerByUserEmail(email) {
  let page = 0;
  let totalPages;

  do {
    const data = await listTrainers({ page, size: 100, sort: 'name,asc' });
    const match = data.content.find(
      (trainer) => trainer.email && trainer.email.toLowerCase() === email.toLowerCase(),
    );
    if (match) return match;
    totalPages = data.totalPages;
    page += 1;
  } while (page < totalPages);

  return null;
}
