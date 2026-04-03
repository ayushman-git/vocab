import type { UserStats, SessionSummary, SRSQuality } from '../types'

function today(): string {
  return new Date().toLocaleDateString('en-CA') // YYYY-MM-DD
}

function daysBetween(a: string, b: string): number {
  const da = new Date(a).getTime()
  const db = new Date(b).getTime()
  return Math.round(Math.abs(da - db) / (1000 * 60 * 60 * 24))
}

export function updateStreak(stats: UserStats): UserStats {
  const t = today()
  if (stats.lastStudyDate === t) return stats

  const days = stats.lastStudyDate ? daysBetween(stats.lastStudyDate, t) : 999
  const currentStreak = days === 1 ? stats.currentStreak + 1 : 1
  const longestStreak = Math.max(stats.longestStreak, currentStreak)

  return { ...stats, currentStreak, longestStreak, lastStudyDate: t }
}

export function addSessionSummary(
  stats: UserStats,
  summary: SessionSummary
): UserStats {
  const sessionHistory = [summary, ...stats.sessionHistory].slice(0, 20)
  return {
    ...stats,
    totalReviews: stats.totalReviews + summary.reviewed,
    totalCorrect: stats.totalCorrect + summary.correct,
    sessionHistory,
  }
}

export function isCorrect(quality: SRSQuality): boolean {
  return quality >= 3
}

export function defaultStats(): UserStats {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastStudyDate: '',
    totalReviews: 0,
    totalCorrect: 0,
    sessionHistory: [],
  }
}
