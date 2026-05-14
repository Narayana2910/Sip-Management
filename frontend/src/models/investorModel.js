import apiClient from './apiClient'

export const fetchInvestors = () =>
  apiClient.get('/api/investors').then((response) => response.data)

export const fetchInvestorHoldings = (investorId) =>
  apiClient.get(`/api/investors/${investorId}/holdings`).then((response) => response.data)

export const fetchInvestorNetworth = (investorId) =>
  apiClient.get(`/api/investors/${investorId}/networth`).then((response) => response.data)

export const fetchInvestorTransactions = (investorId) =>
  apiClient.get(`/api/investors/${investorId}/transactions`).then((response) => response.data)
