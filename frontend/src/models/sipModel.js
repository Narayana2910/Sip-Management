import apiClient from './apiClient'

export const fetchSips = () =>
  apiClient.get('/api/sip').then((response) => response.data)

export const createSip = (payload) =>
  apiClient.post('/api/sip', payload).then((response) => response.data)

export const processSipInstallment = (sipId) =>
  apiClient.post(`/api/sip/${sipId}/process`).then((response) => response.data)
