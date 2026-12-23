import api from './api';

export function createPrescriptions(recordId, prescriptions) {
  return api
    .post(`/api/training-records/${recordId}/prescriptions`, { prescriptions })
    .then((response) => response.data);
}

export function listRecordPrescriptions(recordId) {
  return api
    .get(`/api/training-records/${recordId}/prescriptions`)
    .then((response) => response.data);
}

export function listMemberPrescriptions(memberId) {
  return api
    .get(`/api/members/${memberId}/prescriptions`)
    .then((response) => response.data);
}
