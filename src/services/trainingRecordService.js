import api from './api';

export function createTrainingRecord(sessionId, payload) {
  return api
    .post(`/api/sessions/${sessionId}/training-record`, payload)
    .then((response) => response.data);
}

export function listMemberTrainingRecords(memberId) {
  return api
    .get(`/api/members/${memberId}/training-records`)
    .then((response) => response.data);
}

export function getTrainingRecord(id) {
  return api.get(`/api/training-records/${id}`).then((response) => response.data);
}
