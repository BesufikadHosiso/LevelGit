import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { LoadingOverlaySignal } from '../ui/LoadingOverlay'
import SideRail from './SideRail'
import MobileTopBar from './MobileTopBar'
import MobileTabBar from './MobileTabBar'
import SkipLink from '../ui/SkipLink'
import FocusTimerEndHandler from '../focus/FocusTimerEndHandler'

const AppShell = () => {
  return (
    <div className="min-h-dvh bg-bg text-ink lg:pl-60">
      <SkipLink targetId="main-content" />
      <FocusTimerEndHandler />
      <MobileTopBar />
      <SideRail />
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-10"
      >
        <Suspense fallback={<LoadingOverlaySignal label="Loading…" />}>
          <Outlet />
        </Suspense>
      </main>
      <MobileTabBar />
    </div>
  )
}

export default AppShell
