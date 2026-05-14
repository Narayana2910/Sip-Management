import PageHeader from '../components/PageHeader'
import StatusPill from '../components/StatusPill'
import TableCard from '../components/TableCard'
import { useSipsController } from '../../controllers/useSipsController'
import { formatCompactCurrency, formatDate, formatNumber } from '../../utils/formatters'

export default function SipsView() {
  const {
    sips,
    loading,
    error,
    refresh,
    processSip,
    processingSipId,
  } = useSipsController()

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="SIPs"
        title="SIP control panel"
       // description="Review mandate status, invested amount, processed installments, and run new SIP transactions."
        actions={[
          <button key="refresh" type="button" className="secondary-button" onClick={refresh}>
            Refresh SIPs
          </button>,
        ]}
      />

      {error ? <p className="form-message error">{error}</p> : null}

      <TableCard
        title="SIP mandates"
        //subtitle="Active SIPs can be processed directly from this admin page."
      >
        {loading ? (
          <div className="empty-state">
            <div className="skeleton" style={{ height: '220px' }} />
          </div>
        ) : sips.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>SIP</th>
                  <th>Fund</th>
                  <th>Amount</th>
                  <th>Frequency</th>
                  <th>Started</th>
                  <th>Status</th>
                  <th>Installments</th>
                  <th>Invested</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sips.map((sip) => {
                  const isActive = String(sip.status).toLowerCase() === 'active'
                  const isProcessing = processingSipId === sip.sip_id

                  return (
                    <tr key={sip.sip_id}>
                      <td>
                        <div className="table-primary">
                          <strong>{sip.sip_id}</strong>
                          <span className="table-muted">
                            {sip.investor_name} | {sip.investor_id}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="table-primary">
                          <strong>{sip.fund_name}</strong>
                          <span className="table-muted">{sip.category}</span>
                        </div>
                      </td>
                      <td>{formatCompactCurrency(sip.sip_amount)}</td>
                      <td>{sip.frequency}</td>
                      <td>{formatDate(sip.start_date)}</td>
                      <td>
                        <StatusPill value={sip.status} />
                      </td>
                      <td>
                        <div className="table-primary">
                          <strong>{formatNumber(sip.processed_installments)}</strong>
                          <span className="table-muted">
                            {formatNumber(sip.total_units, 4)} units
                          </span>
                        </div>
                      </td>
                      <td>{formatCompactCurrency(sip.invested_amount)}</td>
                      <td>
                        <button
                          type="button"
                          className="mini-button"
                          disabled={!isActive || isProcessing}
                          onClick={() => processSip(sip.sip_id)}
                        >
                          {isProcessing ? 'Processing...' : isActive ? 'Process' : 'Locked'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <h3>No SIP mandates found</h3>
            <p className="empty-copy">SIP data will appear here once mandates are created.</p>
          </div>
        )}
      </TableCard>
    </div>
  )
}
