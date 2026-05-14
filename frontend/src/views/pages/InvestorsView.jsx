import StatusPill from '../components/StatusPill'
import PageHeader from '../components/PageHeader'
import TableCard from '../components/TableCard'
import { useInvestorsController } from '../../controllers/useInvestorsController'
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatNumber,
} from '../../utils/formatters'

export default function InvestorsView() {
  const {
    investors,
    funds,
    loading,
    error,
    refresh,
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
    loadInvestorDetails,
    handleSipFormChange,
    setShowSipForm,
    createSip,
  } = useInvestorsController()

  const selectedInvestor = investors.find((investor) => investor.investor_id === selectedInvestorId)

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Investors"
        title="Investor desk"
        //description="See who is invested, how many SIPs they hold, and the current value of their portfolios."
        actions={[
          <button
            key="refresh"
            type="button"
            className="secondary-button"
            onClick={refresh}
          >
            Refresh investors
          </button>,
        ]}
      />

      {error ? <p className="form-message error">{error}</p> : null}

      <TableCard
        title="Investor registry"
        //subtitle="Each row combines profile information with current investment footprint."
      >
        {loading ? (
          <div className="empty-state">
            <div className="skeleton" style={{ height: '220px' }} />
          </div>
        ) : investors.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Investor</th>
                  <th>Contact</th>
                  <th>SIPs</th>
                  <th>Active SIPs</th>
                  <th>Invested</th>
                  <th>Current value</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {investors.map((investor) => (
                  <tr key={investor.investor_id}>
                    <td>
                      <div className="table-primary">
                        <strong>{investor.full_name}</strong>
                        <span className="table-muted">
                          {investor.investor_id} | {investor.address}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="table-primary">
                        <strong>{investor.email}</strong>
                        <span className="table-muted">
                          {investor.phone_no} | {investor.pancard_no}
                        </span>
                      </div>
                    </td>
                    <td>{formatNumber(investor.sip_count)}</td>
                    <td>{formatNumber(investor.active_sips)}</td>
                    <td>{formatCompactCurrency(investor.invested_amount)}</td>
                    <td>{formatCompactCurrency(investor.current_value)}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="mini-button"
                          onClick={() => loadInvestorDetails(investor.investor_id)}
                        >
                          View details
                        </button>
                        <button
                          type="button"
                          className="mini-button"
                          onClick={() =>
                            loadInvestorDetails(investor.investor_id, {
                              openSipForm: true,
                            })
                          }
                        >
                          Create SIP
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
            <h3>No investors found</h3>
            <p className="empty-copy">Investor data will appear here once records exist.</p>
          </div>
        )}
      </TableCard>

      {selectedInvestor ? (
        <>
          {detailsError ? <p className="form-message error">{detailsError}</p> : null}

          <section className="detail-grid">
            <TableCard title="Investor summary">
              <div className="summary-meta">
                <span className="summary-label">Selected investor</span>
                <strong>{selectedInvestor.full_name}</strong>
              </div>
              <div className="metric-grid">
                <article className="metric-card">
                  <span className="metric-label">Net worth</span>
                  <strong>{formatCompactCurrency(networth?.networth)}</strong>
                </article>
                <article className="metric-card">
                  <span className="metric-label">Total holdings</span>
                  <strong>{formatNumber(holdings.length)}</strong>
                </article>
                <article className="metric-card">
                  <span className="metric-label">Transactions</span>
                  <strong>{formatNumber(transactions.length)}</strong>
                </article>
              </div>
              <div className="button-row">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowSipForm(!showSipForm)}
                >
                  {showSipForm ? 'Hide SIP form' : 'Create SIP'}
                </button>
              </div>
            </TableCard>

            <TableCard
              title="Investor holdings"
              //subtitle="Fund-wise units, latest NAV, and current value."
            >
              {detailsLoading ? (
                <div className="empty-state">
                  <div className="skeleton" style={{ height: '160px' }} />
                </div>
              ) : holdings.length ? (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Fund</th>
                        <th>Units</th>
                        <th>Latest NAV</th>
                        <th>Current value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {holdings.map((holding) => (
                        <tr key={holding.fund_name}>
                          <td>{holding.fund_name}</td>
                          <td>{formatNumber(holding.total_units, 4)}</td>
                          <td>{formatCurrency(holding.latest_nav)}</td>
                          <td>{formatCompactCurrency(holding.current_value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <h3>No holdings found</h3>
                  <p className="empty-copy">This investor does not have successful holdings yet.</p>
                </div>
              )}
            </TableCard>
          </section>

          {showSipForm ? (
            <TableCard
              title="Create SIP"
              subtitle="Create a new SIP mandate for the selected investor."
            >
              <form
                className="admin-form-grid"
                onSubmit={(event) => {
                  event.preventDefault()
                  createSip()
                }}
              >
                <label className="form-field">
                  <span>Investor</span>
                  <input
                    className="admin-input"
                    type="text"
                    value={selectedInvestor.full_name}
                    disabled
                  />
                </label>

                <label className="form-field">
                  <span>Fund</span>
                  <select
                    className="admin-input"
                    value={sipForm.fund_id}
                    onChange={(event) => handleSipFormChange('fund_id', event.target.value)}
                  >
                    <option value="">Select fund</option>
                    {funds.map((fund) => (
                      <option key={fund.fund_id} value={fund.fund_id}>
                        {fund.fund_name} ({fund.fund_id})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-field">
                  <span>SIP amount</span>
                  <input
                    className="admin-input"
                    type="number"
                    min="1"
                    step="1"
                    value={sipForm.sip_amount}
                    onChange={(event) => handleSipFormChange('sip_amount', event.target.value)}
                  />
                </label>

                <label className="form-field">
                  <span>Frequency</span>
                  <select
                    className="admin-input"
                    value={sipForm.frequency}
                    onChange={(event) => handleSipFormChange('frequency', event.target.value)}
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Weekly">Weekly</option>
                  </select>
                </label>

                <label className="form-field">
                  <span>SIP date</span>
                  <input
                    className="admin-input"
                    type="date"
                    value={sipForm.sip_date}
                    onChange={(event) => handleSipFormChange('sip_date', event.target.value)}
                  />
                </label>

                <label className="form-field">
                  <span>Start date</span>
                  <input
                    className="admin-input"
                    type="date"
                    value={sipForm.start_date}
                    onChange={(event) => handleSipFormChange('start_date', event.target.value)}
                  />
                </label>

                <label className="form-field">
                  <span>Status</span>
                  <select
                    className="admin-input"
                    value={sipForm.status}
                    onChange={(event) => handleSipFormChange('status', event.target.value)}
                  >
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                  </select>
                </label>

                <div className="form-actions">
                  <button type="submit" className="primary-button" disabled={creatingSip}>
                    {creatingSip ? 'Creating...' : 'Create SIP'}
                  </button>
                </div>
              </form>

              {sipError ? <p className="form-message error">{sipError}</p> : null}
              {sipMessage ? <p className="form-message">{sipMessage}</p> : null}
            </TableCard>
          ) : null}

          <TableCard
            title="Transaction history"
           // subtitle="Successful and pending transactions for this investor."
          >
            {detailsLoading ? (
              <div className="empty-state">
                <div className="skeleton" style={{ height: '180px' }} />
              </div>
            ) : transactions.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Transaction</th>
                      <th>Fund</th>
                      <th>Amount</th>
                      <th>NAV</th>
                      <th>Units</th>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction) => (
                      <tr key={transaction.transaction_id}>
                        <td>
                          <div className="table-primary">
                            <strong>{transaction.transaction_id}</strong>
                            <span className="table-muted">SIP {transaction.sip_id}</span>
                          </div>
                        </td>
                        <td>{transaction.fund_name}</td>
                        <td>{formatCompactCurrency(transaction.amount)}</td>
                        <td>{formatCurrency(transaction.nav_at_purchase)}</td>
                        <td>{formatNumber(transaction.units_allocated, 4)}</td>
                        <td>{formatDate(transaction.transaction_date)}</td>
                        <td>{transaction.transaction_type}</td>
                        <td>
                          <StatusPill value={transaction.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <h3>No transactions found</h3>
                <p className="empty-copy">Process a SIP to generate transaction history here.</p>
              </div>
            )}
          </TableCard>
        </>
      ) : null}
    </div>
  )
}
