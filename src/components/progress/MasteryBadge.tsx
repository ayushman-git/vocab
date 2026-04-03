import type { MasteryLevel } from '../../types'
import { MASTERY_LABELS } from '../../lib/srs'

const STYLES: Record<MasteryLevel, { bg: string; color: string }> = {
  0: { bg: 'rgba(60,56,86,0.5)',   color: 'var(--text-3)' },
  1: { bg: 'var(--red-dim)',        color: 'var(--red)' },
  2: { bg: 'var(--orange-dim)',     color: 'var(--orange)' },
  3: { bg: 'var(--accent-dim)',     color: 'var(--accent)' },
  4: { bg: 'var(--green-dim)',      color: 'var(--green)' },
}

export function MasteryBadge({ level }: { level: MasteryLevel }) {
  const { bg, color } = STYLES[level]
  return (
    <span className="mastery-badge" style={{ background: bg, color }}>
      {MASTERY_LABELS[level]}
    </span>
  )
}
