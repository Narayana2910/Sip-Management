import apiClient from './apiClient'

export const fetchDashboardSummary = () =>
  apiClient.get('/api/dashboard/summary').then((response) => response.data)
