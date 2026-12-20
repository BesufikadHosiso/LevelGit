import { useMemo } from 'react'
import { useActivityCommits, useFocusSessions, useGithubActivity } from '../dashboard/queries'
import { useSkillLevels } from '../skills/queries'
import { summarizeWrapped } from '../../lib/wrapped'

/** Wrapped uses the same RLS-protected queries as the rest of the app. */
export function useWrappedData({
  userId,
  profile,
  timeZone,
  todayKey,
  period = 'month',
  enabled = true,
  includeFocus = true,
}) {
  const commitsQuery = useActivityCommits({ userId, timeZone, todayKey, enabled })
  const focusQuery = useFocusSessions({
    userId,
    timeZone,
    todayKey,
    enabled: enabled && includeFocus,
  })
  const githubQuery = useGithubActivity({ userId, todayKey, enabled })
  const skillLevelsQuery = useSkillLevels(userId, { enabled })

  const summary = useMemo(
    () =>
      summarizeWrapped({
        commits: commitsQuery.data ?? [],
        focusSessions: focusQuery.data ?? [],
        githubActivity: githubQuery.data ?? [],
        skillLevels: skillLevelsQuery.data ?? [],
        profile,
        period,
        todayKey,
        timeZone,
        includeFocus,
      }),
    [
      commitsQuery.data,
      focusQuery.data,
      githubQuery.data,
      skillLevelsQuery.data,
      profile,
      period,
      todayKey,
      timeZone,
      includeFocus,
    ],
  )

  return {
    ...summary,
    isLoading:
      commitsQuery.isLoading ||
      (includeFocus && focusQuery.isLoading) ||
      githubQuery.isLoading ||
      skillLevelsQuery.isLoading,
    error:
      commitsQuery.error ||
      (includeFocus ? focusQuery.error : null) ||
      githubQuery.error ||
      skillLevelsQuery.error,
    refetch: () => {
      commitsQuery.refetch()
      if (includeFocus) focusQuery.refetch()
      githubQuery.refetch()
      skillLevelsQuery.refetch()
    },
  }
}
