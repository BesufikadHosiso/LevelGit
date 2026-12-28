import { Suspense, useCallback, useMemo, useState } from 'react'
import { Outlet } from 'react-router-dom'
import PageSkeleton from '../ui/PageSkeleton'
import SideRail from './SideRail'
import MobileTopBar from './MobileTopBar'
import MobileTabBar from './MobileTabBar'
import SkipLink from '../ui/SkipLink'
import { FocusSessionProvider } from '../../features/focus/FocusSessionProvider'
import { FocusImmersionContext } from '../../app/FocusImmersionContext'

const AppShell = () => {
  const [immersion, setImmersionState] = useState({ active: false, dimmed: false })
  const setImmersion = useCallback((next) => {
    setImmersionState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next
      if (prev.active === resolved.active && prev.dimmed === resolved.dimmed) return prev
      return {
        active: Boolean(resolved.active),
        dimmed: Boolean(resolved.active && resolved.dimmed),
      }
    })
  }, [])

  const value = useMemo(() => ({ ...immersion, setImmersion }), [immersion, setImmersion])

  return (
    <FocusImmersionContext.Provider value={value}>
      <FocusSessionProvider>
        <div
          className="min-h-dvh bg-bg text-ink lg:pl-60"
        >
          <SkipLink targetId="main-content" />
          <MobileTopBar />
          <SideRail />
          <main
            id="main-content"
            className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-10"
          >
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </main>
          <MobileTabBar />
        </div>
      </FocusSessionProvider>
    </FocusImmersionContext.Provider>
  )
}

export default AppShell
