import { formatDateKey } from '../../lib/dates'

export const POSTER_W = 1080
export const POSTER_H = 1920
export const STORY_IDS = ['opening', 'effort', 'skills', 'best-day']

export function storyLabel(story, summary) {
  const period = summary?.period === 'week' ? 'week' : 'month'
  if (story === 'effort') return `Effort: ${summary?.commitCount || 0} commits this ${period}.`
  if (story === 'skills') {
    const top = summary?.topSkills?.[0]?.name
    return top ? `Skills: ${top} led the way this ${period}.` : `Skills: no skill led this ${period} yet.`
  }
  if (story === 'best-day') {
    const best = summary?.bestDay?.dateKey
    return best
      ? `Best day: ${formatDateKey(best, { includeYear: true })} was the strongest day this ${period}.`
      : `Best day: no strongest day recorded this ${period}.`
  }
  return `Opening: your ${period} recap.`
}
