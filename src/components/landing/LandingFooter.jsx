import Brand from '../layout/Brand'

const LandingFooter = () => (
  <footer className="border-t border-border bg-bg">
    <div className="container-page flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <Brand />
        <p className="text-sm text-muted">Version control your growth.</p>
      </div>
      <p className="text-sm text-muted">© {new Date().getFullYear()} LevelGit</p>
    </div>
  </footer>
)

export default LandingFooter
