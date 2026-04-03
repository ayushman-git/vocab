import { useStats } from '../../hooks/useStats'
import { MASTERY_LABELS } from '../../lib/srs'
import type { MasteryLevel } from '../../types'

const MASTERY_COLORS: Record<MasteryLevel, string> = {
  0: 'var(--text-3)',
  1: 'var(--red)',
  2: 'var(--orange)',
  3: 'var(--accent)',
  4: 'var(--green)',
}

export function Dashboard() {
  const { stats, dueCount, masteryBreakdown, masteredPercent, totalWords } = useStats()

  return (
    <div className="dashboard">
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.currentStreak}</div>
          <div className="stat-label">Day streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalWords}</div>
          <div className="stat-label">Words</div>
        </div>
        <div className={`stat-card ${dueCount > 0 ? 'stat-card-due' : ''}`}>
          <div className="stat-value">{dueCount}</div>
          <div className="stat-label">Due today</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{masteredPercent}%</div>
          <div className="stat-label">Mastered</div>
        </div>
      </div>

      {totalWords > 0 && (
        <div className="mastery-breakdown">
          <div className="section-label" style={{ marginBottom: '1rem' }}>Mastery breakdown</div>
          <div className="mastery-bar-wrap">
            {([0, 1, 2, 3, 4] as MasteryLevel[]).map((level) => {
              const count = masteryBreakdown[level]
              const pct = totalWords === 0 ? 0 : (count / totalWords) * 100
              return pct > 0 ? (
                <div
                  key={level}
                  className="mastery-bar-segment"
                  style={{ width: `${pct}%`, background: MASTERY_COLORS[level] }}
                  title={`${MASTERY_LABELS[level]}: ${count}`}
                />
              ) : null
            })}
          </div>
          <div className="mastery-legend">
            {([0, 1, 2, 3, 4] as MasteryLevel[]).map((level) => (
              <span key={level} className="legend-item">
                <span className="legend-dot" style={{ background: MASTERY_COLORS[level] }} />
                {MASTERY_LABELS[level]} ({masteryBreakdown[level]})
              </span>
            ))}
          </div>
        </div>
      )}

      {stats.sessionHistory.length > 0 && (
        <div className="recent-sessions">
          <div className="section-label" style={{ padding: '1rem 1.5rem 0' }}>Recent sessions</div>
          <div className="session-list" style={{ padding: '0.5rem 0' }}>
            {stats.sessionHistory.slice(0, 5).map((s) => {
              const pct = s.reviewed === 0 ? 0 : Math.round((s.correct / s.reviewed) * 100)
              return (
                <div key={s.id} className="session-row">
                  <span className="session-date">{s.date}</span>
                  <span className="session-mode">{s.mode}</span>
                  <span className="session-score">{s.correct}/{s.reviewed} · {pct}%</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
