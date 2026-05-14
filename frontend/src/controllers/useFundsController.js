import { useEffect, useState } from 'react'
import { fetchFunds, updateFundNav as updateFundNavRequest } from '../models/fundModel'

export function useFundsController() {
  const [funds, setFunds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [savingFundId, setSavingFundId] = useState('')

  const loadFunds = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetchFunds()
      setFunds(response)
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Unable to load funds.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFunds()
  }, [])

  const updateNav = async (fundId, nav) => {
    setSavingFundId(fundId)
    setError('')
    setMessage('')

    try {
      const response = await updateFundNavRequest(fundId, nav)
      setMessage(response.message ?? 'NAV updated successfully.')
      await loadFunds()
      return response
    } catch (requestError) {
      const nextError =
        requestError.response?.data?.message ?? 'Unable to update fund NAV.'
      setError(nextError)
      throw requestError
    } finally {
      setSavingFundId('')
    }
  }

  return {
    funds,
    loading,
    error,
    message,
    savingFundId,
    refresh: loadFunds,
    updateNav,
  }
}
