import { Outlet } from 'react-router-dom'
import SideRail from './SideRail'
import MobileTopBar from './MobileTopBar'
import MobileTabBar from './MobileTabBar'

const AppShell = () => {
  return (
    <div className="min-h-dvh bg-bg text-ink lg:pl-60">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-input focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-ink focus:shadow-popover"
      >
        Skip to content
      </a>
      <MobileTopBar />
      <SideRail />
      <main id="main-content" className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-10">
        <Outlet />
      </main>
      <MobileTabBar />
    </div>
  )
}

export default AppShell
