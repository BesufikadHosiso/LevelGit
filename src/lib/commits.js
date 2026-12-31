import { z } from 'zod'
import {
  dateKeyInTimeZone,
  minBackdateKey,
  zonedDateTimeToUtc,
} from './dates.js'

export const ENERGY_OPTIONS = [
  { value: '', label: 'None' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

export const DATE_RANGE_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
]

export function isHttpsUrl(value) {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && Boolean(url.hostname) && url.hostname.includes('.')
  } catch {
    return false
  }
}

export function createCommitSchema({ todayKey, minDateKey }) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, 'Give this commit a title.')
      .max(140, 'Keep the title under 140 characters.'),
    insight: z.string().trim().max(2000, 'Keep insights under 2,000 characters.'),
    built: z.string().trim().max(2000, 'Keep this under 2,000 characters.'),
    evidence_url: z
      .string()
      .trim()
      .max(2048, 'Keep the link under 2,048 characters.')
      .refine((value) => !value || isHttpsUrl(value), 'Use a full https:// link.'),
    evidence_label: z.string().trim().max(80, 'Keep the label under 80 characters.'),
    duration_minutes: z
      .string()
      .trim()
      .refine((value) => {
        if (value === '') return true
        const minutes = Number(value)
        return Number.isInteger(minutes) && minutes >= 0 && minutes <= 600
      }, 'Enter minutes between 0 and 600.'),
    energy: z.enum(['', 'low', 'medium', 'high']),
    committed_date: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.')
      .refine(
        (value) => value >= minDateKey && value <= todayKey,
        `Choose a date from the last 30 days (${minDateKey} to ${todayKey}).`,
      ),
    skill_ids: z.array(z.string().uuid()).min(1, 'Pick at least one skill.'),
  })
}

export function emptyCommitValues(todayKey, prefill = {}) {
  return {
    title: '',
    insight: '',
    built: '',
    evidence_url: '',
    evidence_label: '',
    duration_minutes:
      prefill.duration_minutes !== undefined && prefill.duration_minutes !== null
        ? String(prefill.duration_minutes)
        : '',
    energy: ['low', 'medium', 'high'].includes(prefill.energy) ? prefill.energy : '',
    committed_date: todayKey,
    skill_ids: Array.isArray(prefill.skill_ids) ? prefill.skill_ids : [],
  }
}

export function commitToFormValues(commit, timeZone, todayKey) {
  const dateKey = dateKeyInTimeZone(commit.committed_at, timeZone)
  return {
    title: commit.title || '',
    insight: commit.insight || '',
    built: commit.built || '',
    evidence_url: commit.evidence_url || '',
    evidence_label: commit.evidence_label || '',
    duration_minutes:
      commit.duration_minutes !== null && commit.duration_minutes !== undefined
        ? String(commit.duration_minutes)
        : '',
    energy: commit.energy || '',
    committed_date: dateKey || todayKey,
    skill_ids: (commit.skills || []).map((skill) => skill.id),
  }
}

export function buildCommitRow(values, { timeZone, todayKey, existing = null }) {
  let committedAt
  if (existing?.committed_at) {
    const existingKey = dateKeyInTimeZone(existing.committed_at, timeZone)
    committedAt =
      existingKey === values.committed_date
        ? existing.committed_at
        : zonedDateTimeToUtc(values.committed_date, timeZone, 12, 0).toISOString()
  } else if (values.committed_date === todayKey) {
    committedAt = new Date().toISOString()
  } else {
    committedAt = zonedDateTimeToUtc(values.committed_date, timeZone, 12, 0).toISOString()
  }

  return {
    title: values.title.trim(),
    insight: values.insight.trim() || null,
    built: values.built.trim() || null,
    evidence_url: values.evidence_url.trim() || null,
    evidence_label: values.evidence_label.trim() || null,
    duration_minutes: values.duration_minutes === '' ? null : Number(values.duration_minutes),
    energy: values.energy || null,
    committed_at: committedAt,
  }
}

export function normalizeCommit(row) {
  if (!row) return null
  const skills = (row.commit_skills || [])
    .map((link) => link.skills || link.skill)
    .filter(Boolean)
  return {
    ...row,
    duration_minutes:
      row.duration_minutes === null || row.duration_minutes === undefined
        ? null
        : Number(row.duration_minutes),
    skills,
  }
}

export function commitMatchesDateRange(committedAt, dateRange, timeZone, todayKey) {
  if (!dateRange || dateRange === 'all') return true
  const key = dateKeyInTimeZone(committedAt, timeZone)
  if (dateRange === 'today') return key === todayKey
  if (dateRange === '7d') return key >= getRangeStart(todayKey, 7)
  if (dateRange === '30d') return key >= getRangeStart(todayKey, 30)
  return true
}

export function getRangeStart(todayKey, days) {
  return minBackdateKey(todayKey, days - 1)
}
