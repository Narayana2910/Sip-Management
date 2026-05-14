const normalizeTone = (value) => String(value ?? '').trim().toLowerCase().replace(/\s+/g, '-')

export default function StatusPill({ value }) {
  return <span className={`pill ${normalizeTone(value)}`}>{value}</span>
}
