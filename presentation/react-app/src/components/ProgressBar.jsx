export default function ProgressBar({ current, total }) {
  const pct = total <= 1 ? 100 : (current / (total - 1)) * 100
  return <div className="progress" style={{ width: `${pct}%` }} aria-hidden="true" />
}
