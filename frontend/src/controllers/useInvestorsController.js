import { useEffect, useState } from 'react'
import {
  fetchInvestors,
  fetchInvestorHoldings,
  fetchInvestorNetworth,
  fetchInvestorTransactions,
} from '../models/investorModel'
import { fetchFunds } from '../models/fundModel'
import { createSip as createSipRequest } from '../models/sipModel'

const getToday = () => new Date().toISOString().slice(0, 10)

const createInitialSipForm = () => ({
  investor_id: '',
  fund_id: '',
  sip_amount: '',
  sip_date: getToday(),
  frequency: 'Monthly',
  start_date: getToday(),
  status: 'Active',
})

export function useInvestorsController() {
  const [investors, setInvestors] = useState([])
  const [funds, setFunds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedInvestorId, setSelectedInvestorId] = useState('')
  const [holdings, setHoldings] = useState([])
  const [transactions, setTransactions] = useState([])
  const [networth, setNetworth] = useState({ networth: 0 })
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [showSipForm, setShowSipForm] = useState(false)
  const [sipForm, setSipForm] = useState(createInitialSipForm())
  const [sipError, setSipError] = useState('')
  const [sipMessage, setSipMessage] = useState('')
  const [creatingSip, setCreatingSip] = useState(false)

  const loadInvestors = async () => {
    setLoading(true)
    setError('')

    try {
      const [investorsResponse, fundsResponse] = await Promise.all([
        fetchInvestors(),
        fetchFunds(),
      ])
      setInvestors(investorsResponse)
      setFunds(fundsResponse)
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Unable to load investors.')
    } finally {
      setLoading(false)
    }
  }

  const loadInvestorDetails = async (investorId, options = {}) => {
    setSelectedInvestorId(investorId)
    setDetailsLoading(true)
    setDetailsError('')
    setSipError('')
    setSipMessage('')
    setShowSipForm(Boolean(options.openSipForm))

    try {
      const [holdingsResponse, networthResponse, transactionsResponse] = await Promise.all([
        fetchInvestorHoldings(investorId),
        fetchInvestorNetworth(investorId),
        fetchInvestorTransactions(investorId),
      ])

      setHoldings(holdingsResponse)
      setNetworth(networthResponse ?? { networth: 0 })
      setTransactions(transactionsResponse)
      setSipForm((currentForm) => ({
        ...currentForm,
        investor_id: investorId,
        fund_id: currentForm.fund_id || funds[0]?.fund_id || '',
      }))
    } catch (requestError) {
      setDetailsError(requestError.response?.data?.message ?? 'Unable to load investor details.')
    } finally {
      setDetailsLoading(false)
    }
  }

  const handleSipFormChange = (field, value) => {
    setSipForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }))
  }

  const createSip = async () => {
    setCreatingSip(true)
    setSipError('')
    setSipMessage('')

    try {
      const response = await createSipRequest({
        ...sipForm,
        sip_amount: Number(sipForm.sip_amount),
      })

      setSipMessage(response.message ?? 'SIP created successfully.')
      setSipForm((currentForm) => ({
        ...createInitialSipForm(),
        investor_id: currentForm.investor_id,
        fund_id: currentForm.fund_id,
      }))

      await Promise.all([
        loadInvestors(),
        selectedInvestorId ? loadInvestorDetails(selectedInvestorId, { openSipForm: true }) : Promise.resolve(),
      ])

      return response
    } catch (requestError) {
      setSipError(requestError.response?.data?.message ?? 'Unable to create SIP.')
      throw requestError
    } finally {
      setCreatingSip(false)
    }
  }

  useEffect(() => {
    loadInvestors()
  }, [])

  useEffect(() => {
    if (!selectedInvestorId || sipForm.fund_id || !funds.length) {
      return
    }

    setSipForm((currentForm) => ({
      ...currentForm,
      fund_id: funds[0].fund_id,
    }))
  }, [funds, selectedInvestorId, sipForm.fund_id])

  return {
    investors,
    funds,
    loading,
    error,
    selectedInvestorId,
    holdings,
    transactions,
    networth,
    detailsLoading,
    detailsError,
    showSipForm,
    sipForm,
    sipError,
    sipMessage,
    creatingSip,
    refresh: loadInvestors,
    loadInvestorDetails,
    handleSipFormChange,
    setShowSipForm,
    createSip,
  }
}
