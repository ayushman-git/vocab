interface ProgressBarProps {
  value: number
  max: number
  color?: string
  label?: string
}

export function ProgressBar({ value, max, color, label }: ProgressBarProps) {
  const pct = max === 0 ? 0 : Math.min(100, Math.round((value / max) * 100))
  return (
    <div className="progress-bar-wrap">
      {label && <span className="progress-label">{label}</span>}
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${pct}%`, background: color || 'var(--accent-blue)' }}
        />
      </div>
      <span className="progress-pct">{pct}%</span>
    </div>
  )
}
