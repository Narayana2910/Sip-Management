import apiClient from './apiClient'

export const fetchFunds = () =>
  apiClient.get('/api/funds').then((response) => response.data)

export const updateFundNav = (fundId, nav) =>
  apiClient.put(`/api/funds/${fundId}/nav`, { nav }).then((response) => response.data)
