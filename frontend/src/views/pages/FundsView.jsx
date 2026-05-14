import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import StatusPill from '../components/StatusPill'
import TableCard from '../components/TableCard'
import { useFundsController } from '../../controllers/useFundsController'
import { formatCompactCurrency, formatCurrency, formatNumber } from '../../utils/formatters'

export default function FundsView() {
  const { funds, loading, error, message, refresh, updateNav, savingFundId } = useFundsController()
  const [navDrafts, setNavDrafts] = useState({})

  useEffect(() => {
    setNavDrafts(
      funds.reduce((drafts, fund) => {
        drafts[fund.fund_id] = String(fund.latest_nav ?? '')
        return drafts
      }, {}),
    )
  }, [funds])

  const handleNavSubmit = async (fundId) => {
    const draftValue = navDrafts[fundId]

    if (!draftValue) {
      return
    }

    await updateNav(fundId, Number(draftValue))
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Funds"
        title="Fund board"
       // description="Track each fund's NAV, risk profile, investor coverage, and current AUM."
        actions={[
          <button key="refresh" type="button" className="secondary-button" onClick={refresh}>
            Refresh funds
          </button>,
        ]}
      />

      {error ? <p className="form-message error">{error}</p> : null}
      {message ? <p className="form-message">{message}</p> : null}

      <TableCard
        title="Mutual funds"
        //subtitle="Admin view of fund catalog and portfolio exposure."
      >
        {loading ? (
          <div className="empty-state">
            <div className="skeleton" style={{ height: '220px' }} />
          </div>
        ) : funds.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fund</th>
                  <th>Category</th>
                  <th>NAV</th>
                  <th>Risk</th>
                  <th>SIPs</th>
                  <th>Investors</th>
                  <th>AUM</th>
                  <th>Update NAV</th>
                </tr>
              </thead>
              <tbody>
                {funds.map((fund) => (
                  <tr key={fund.fund_id}>
                    <td>
                      <div className="table-primary">
                        <strong>{fund.fund_name}</strong>
                        <span className="table-muted">
                          {fund.fund_id} | {fund.amc_name}
                        </span>
                      </div>
                    </td>
                    <td>
                      <StatusPill value={fund.category} />
                    </td>
                    <td>{formatCurrency(fund.latest_nav)}</td>
                    <td>
                      <StatusPill value={fund.risk_level} />
                    </td>
                    <td>{formatNumber(fund.sip_count)}</td>
                    <td>{formatNumber(fund.investor_count)}</td>
                    <td>{formatCompactCurrency(fund.current_aum)}</td>
                    <td>
                      <div className="inline-form-row">
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          className="admin-input compact"
                          value={navDrafts[fund.fund_id] ?? ''}
                          onChange={(event) =>
                            setNavDrafts((currentDrafts) => ({
                              ...currentDrafts,
                              [fund.fund_id]: event.target.value,
                            }))
                          }
                        />
                        <button
                          type="button"
                          className="mini-button"
                          disabled={savingFundId === fund.fund_id}
                          onClick={() => handleNavSubmit(fund.fund_id)}
                        >
                          {savingFundId === fund.fund_id ? 'Saving...' : 'Update'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <h3>No funds found</h3>
            <p className="empty-copy">Add funds to start monitoring NAV and exposure.</p>
          </div>
        )}
      </TableCard>
    </div>
  )
}
