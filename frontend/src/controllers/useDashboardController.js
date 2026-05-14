import { useEffect, useState } from 'react'
import { fetchDashboardSummary } from '../models/dashboardModel'
import { fetchFunds } from '../models/fundModel'
import { fetchInvestors } from '../models/investorModel'
import { fetchSips } from '../models/sipModel'

export function useDashboardController() {
  const [summary, setSummary] = useState(null)
  const [funds, setFunds] = useState([])
  const [investors, setInvestors] = useState([])
  const [sips, setSips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadSummary = async () => {
    setLoading(true)
    setError('')

    try {
      const [
        summaryResponse,
        fundsResponse,
        investorsResponse,
        sipsResponse,
      ] = await Promise.all([
        fetchDashboardSummary(),
        fetchFunds(),
        fetchInvestors(),
        fetchSips(),
      ])

      setSummary(summaryResponse)
      setFunds(fundsResponse)
      setInvestors(investorsResponse)
      setSips(sipsResponse)
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Unable to load dashboard summary.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSummary()
  }, [])

  return {
    summary,
    funds,
    investors,
    sips,
    loading,
    error,
    refresh: loadSummary,
  }
}
