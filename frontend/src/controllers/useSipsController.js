import { useEffect, useState } from 'react'
import { fetchSips, processSipInstallment } from '../models/sipModel'

export function useSipsController() {
  const [sips, setSips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processingSipId, setProcessingSipId] = useState(null)

  const loadSips = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetchSips()
      setSips(response)
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Unable to load SIPs.')
    } finally {
      setLoading(false)
    }
  }

  const processSip = async (sipId) => {
    setProcessingSipId(sipId)
    setError('')

    try {
      await processSipInstallment(sipId)
      await loadSips()
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Unable to process this SIP.')
    } finally {
      setProcessingSipId(null)
    }
  }

  useEffect(() => {
    loadSips()
  }, [])

  return {
    sips,
    loading,
    error,
    processingSipId,
    refresh: loadSips,
    processSip,
  }
}
