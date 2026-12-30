import { Link } from 'react-router-dom'
import Brand from '../../../components/layout/Brand'
import SkipLink from '../../../components/ui/SkipLink'

/**
 * Onboarding-only shell. It deliberately does not reuse PublicShell because
 * onboarding has an authenticated header and a narrower, distraction-free
 * content area.
 */
const OnboardingLayout = ({ children, onSignOut, signOutLoading = false }) => (
  <div className="flex min-h-dvh flex-col bg-bg text-ink">
    <SkipLink targetId="onboarding-content" />
    <header className="border-b border-border bg-bg">
      <div className="container-page mx-auto flex h-16 items-center justify-between gap-4">
        <Brand to="/" />
        <button
          type="button"
          onClick={onSignOut}
          disabled={signOutLoading || !onSignOut}
          className="inline-flex min-h-11 items-center justify-center rounded-input px-3 text-sm font-medium text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          {signOutLoading ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </header>

    <main
      id="onboarding-content"
      className="mx-auto flex w-full max-w-[480px] flex-1 flex-col px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8 sm:px-6 sm:pt-12 lg:pt-16"
    >
      {children}
    </main>
  </div>
)

export default OnboardingLayout
