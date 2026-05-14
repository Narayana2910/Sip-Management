export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="page-header fade-up">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions ? <div className="button-row">{actions}</div> : null}
    </header>
  )
}
