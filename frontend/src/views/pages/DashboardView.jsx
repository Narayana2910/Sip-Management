import { Link } from 'react-router-dom'
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useDashboardController } from '../../controllers/useDashboardController'
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatNumber,
} from '../../utils/formatters'
import StatusPill from '../components/StatusPill'

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ALLOCATION_COLORS = ['#6c63ff', '#38cfa1', '#f3c548', '#9a7cff', '#ff9f5a']

const getMonthIndex = (value) => {
  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return -1
  }

  return parsedDate.getMonth()
}

const getNextDueDate = (value) => {
  const sourceDate = new Date(value)
  const today = new Date()
  const dueDay = Number.isNaN(sourceDate.getTime()) ? 1 : sourceDate.getDate()
  const nextDate = new Date(today.getFullYear(), today.getMonth(), dueDay)

  if (nextDate < today) {
    nextDate.setMonth(nextDate.getMonth() + 1)
  }

  return nextDate
}

const getSipInitials = (name) =>
  String(name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

const buildTrendData = (sips, funds) => {
  const fundMap = funds.reduce((collection, fund) => {
    collection[fund.fund_id] = fund
    return collection
  }, {})

  const monthlyData = MONTH_LABELS.map((month) => ({
    month,
    investedAmount: 0,
    currentValue: 0,
  }))

  sips.forEach((sip) => {
    const monthIndex = getMonthIndex(sip.start_date)

    if (monthIndex < 0) {
      return
    }

    const currentFund = fundMap[sip.fund_id]
    const currentValue = Number(sip.total_units ?? 0) * Number(currentFund?.latest_nav ?? 0)

    monthlyData[monthIndex].investedAmount += Number(sip.invested_amount ?? 0)
    monthlyData[monthIndex].currentValue += currentValue
  })

  let runningInvested = 0
  let runningValue = 0

  return monthlyData.map((item) => {
    runningInvested += item.investedAmount
    runningValue += item.currentValue

    return {
      month: item.month,
      investedAmount: runningInvested,
      currentValue: runningValue,
    }
  })
}

const buildAllocationData = (funds, totalAum) => {
  const grouped = funds.reduce((collection, fund) => {
    const categoryName = `${fund.category} Funds`
    const amount = Number(fund.current_aum ?? 0)

    if (!collection[categoryName]) {
      collection[categoryName] = 0
    }

    collection[categoryName] += amount
    return collection
  }, {})

  const entries = Object.entries(grouped)
    .filter(([, amount]) => amount > 0)
    .sort((first, second) => second[1] - first[1])

  if (!entries.length) {
    return [{ name: 'No Allocation', value: 1, percentage: 100, color: ALLOCATION_COLORS[0] }]
  }

  return entries.map(([name, value], index) => ({
    name,
    value,
    percentage: totalAum ? Math.round((value / totalAum) * 100) : 0,
    color: ALLOCATION_COLORS[index % ALLOCATION_COLORS.length],
  }))
}

const DashboardLineTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="dashboard-chart-tooltip">
      <strong>{label}</strong>
      <span>Invested: {formatCurrency(payload[0].value)}</span>
      <span>Current: {formatCurrency(payload[1].value)}</span>
    </div>
  )
}

export default function DashboardView() {
  const {
    summary,
    funds,
    investors,
    sips,
    loading,
    error,
    refresh,
  } = useDashboardController()

  const investedAmount = Number(summary?.invested_amount ?? 0)
  const currentAum = Number(summary?.current_aum ?? 0)
  const totalReturns = currentAum - investedAmount
  const trendData = buildTrendData(sips, funds)
  const allocationData = buildAllocationData(funds, currentAum)
  const recentSips = [...sips].sort((first, second) => new Date(second.start_date) - new Date(first.start_date)).slice(0, 4)
  const upcomingSips = [...sips]
    .filter((sip) => String(sip.status).toLowerCase() === 'active')
    .sort((first, second) => getNextDueDate(first.sip_date) - getNextDueDate(second.sip_date))
    .slice(0, 4)
  const topInvestor = investors[0]
  const topFund = funds[0]

  return (
    <div className="dashboard-showcase page-stack">
      <div className="dashboard-hero-panel fade-up">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Investment Overview</h1>
          <p className="dashboard-hero-copy">
            Review the full SIP book with portfolio trends, fund allocation, and upcoming activity.
          </p>
        </div>
        <button type="button" className="dashboard-refresh-button" onClick={refresh}>
          Refresh board
        </button>
      </div>

      {error ? <p className="form-message error fade-up">{error}</p> : null}

      <section className="dashboard-stat-grid">
        <article className="dashboard-stat-card fade-up">
          <div className="dashboard-stat-head">
            <span className="dashboard-stat-icon tone-invested">IN</span>
            <span className="dashboard-stat-label">Total Investment</span>
          </div>
          <strong>{loading ? '...' : formatCurrency(investedAmount)}</strong>
          <p>Total amount invested</p>
        </article>

        <article className="dashboard-stat-card fade-up">
          <div className="dashboard-stat-head">
            <span className="dashboard-stat-icon tone-value">CV</span>
            <span className="dashboard-stat-label">Current Value</span>
          </div>
          <strong>{loading ? '...' : formatCurrency(currentAum)}</strong>
          <p>{topInvestor ? `${topInvestor.full_name} leads the investor book.` : 'Market value of investments'}</p>
        </article>

        <article className="dashboard-stat-card fade-up">
          <div className="dashboard-stat-head">
            <span className="dashboard-stat-icon tone-returns">TR</span>
            <span className="dashboard-stat-label">Total Returns</span>
          </div>
          <strong>{loading ? '...' : formatCurrency(totalReturns)}</strong>
          <p>{topFund ? `${topFund.fund_name} is the largest fund by AUM.` : 'Overall returns'}</p>
        </article>

        <article className="dashboard-stat-card fade-up">
          <div className="dashboard-stat-head">
            <span className="dashboard-stat-icon tone-sips">SP</span>
            <span className="dashboard-stat-label">Active SIPs</span>
          </div>
          <strong>{loading ? '...' : formatNumber(summary?.active_sips)}</strong>
          <p>{loading ? '...' : `${formatNumber(summary?.total_sips)} total mandates in the system`}</p>
        </article>
      </section>

      <section className="dashboard-insight-grid">
        <article className="dashboard-panel dashboard-chart-panel fade-up">
          <div className="dashboard-panel-head">
            <div>
              <h2>Portfolio Overview</h2>
              <div className="dashboard-legend">
                <span><i className="legend-dot invested" />Invested Amount</span>
                <span><i className="legend-dot current" />Current Value</span>
              </div>
            </div>
            <div className="dashboard-filter-pill">This Year</div>
          </div>

          <div className="dashboard-chart-shell">
            <ResponsiveContainer width="100%" height={270}>
              <LineChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="#eef2ff" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8f96a7', fontSize: 12 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8f96a7', fontSize: 12 }}
                  tickFormatter={(value) => formatCompactCurrency(value)}
                />
                <Tooltip content={<DashboardLineTooltip />} />
                <Line
                  type="monotone"
                  dataKey="investedAmount"
                  stroke="#4f8ff7"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="currentValue"
                  stroke="#42cfa1"
                  strokeWidth={3}
                  dot={{ r: 3, strokeWidth: 2, fill: '#ffffff' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="dashboard-panel dashboard-allocation-panel fade-up">
          <div className="dashboard-panel-head">
            <h2>Asset Allocation</h2>
          </div>

          <div className="dashboard-allocation-content">
            <div className="dashboard-donut-shell">
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie
                    data={allocationData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={84}
                    stroke="none"
                    paddingAngle={3}
                  >
                    {allocationData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="dashboard-donut-center">
                <strong>100%</strong>
                <span>Allocated</span>
              </div>
            </div>

            <div className="dashboard-allocation-list">
              {allocationData.map((item) => (
                <div key={item.name} className="dashboard-allocation-item">
                  <div className="dashboard-allocation-meta">
                    <i style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </div>
                  <strong>{item.percentage}%</strong>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="dashboard-bottom-grid">
        <article className="dashboard-panel fade-up">
          <div className="dashboard-panel-head">
            <h2>Recent SIPs</h2>
            <Link className="dashboard-link-button" to="/sips">
              View All
            </Link>
          </div>

          <div className="dashboard-sip-table">
            <div className="dashboard-sip-table-head">
              <span>Fund Name</span>
              <span>Amount</span>
              <span>Frequency</span>
              <span>Start Date</span>
              <span>Status</span>
            </div>

            {recentSips.length ? (
              recentSips.map((sip) => (
                <div key={sip.sip_id} className="dashboard-sip-row">
                  <div className="dashboard-sip-name">
                    <span className="dashboard-sip-avatar">{getSipInitials(sip.fund_name)}</span>
                    <div>
                      <strong>{sip.fund_name}</strong>
                      <small>{sip.investor_name}</small>
                    </div>
                  </div>
                  <span>{formatCurrency(sip.sip_amount)}</span>
                  <span>{sip.frequency}</span>
                  <span>{formatDate(sip.start_date)}</span>
                  <StatusPill value={sip.status} />
                </div>
              ))
            ) : (
              <p className="dashboard-empty-copy">Recent SIP activity will appear here.</p>
            )}
          </div>
        </article>

        <article className="dashboard-panel dashboard-upcoming-panel fade-up">
          <div className="dashboard-panel-head">
            <h2>Upcoming SIPs</h2>
            <Link className="dashboard-link-button" to="/sips">
              View All
            </Link>
          </div>

          <div className="dashboard-upcoming-list">
            {upcomingSips.length ? (
              upcomingSips.map((sip) => {
                const nextDueDate = getNextDueDate(sip.sip_date)

                return (
                  <div key={sip.sip_id} className="dashboard-upcoming-card">
                    <div className="dashboard-date-badge">
                      <span>{nextDueDate.toLocaleString('en-US', { month: 'short' }).toUpperCase()}</span>
                      <strong>{String(nextDueDate.getDate()).padStart(2, '0')}</strong>
                    </div>

                    <div className="dashboard-upcoming-copy">
                      <strong>{sip.fund_name}</strong>
                      <span>{sip.frequency} SIP</span>
                    </div>

                    <div className="dashboard-upcoming-amount">
                      <strong>{formatCurrency(sip.sip_amount)}</strong>
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="dashboard-empty-copy">No active SIP due dates available.</p>
            )}
          </div>
        </article>
      </section>
    </div>
  )
}
