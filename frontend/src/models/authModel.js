import apiClient from './apiClient'

export const loginAdmin = (email, password) =>
  apiClient.post('/api/auth/login', { email, password }).then((response) => response.data)
