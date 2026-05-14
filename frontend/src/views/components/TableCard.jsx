export default function TableCard({ title, subtitle, children }) {
  return (
    <section className="table-card fade-up">
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p className="table-subtitle">{subtitle}</p> : null}
        </div>
      </div>
      {children}
    </section>
  )
}
