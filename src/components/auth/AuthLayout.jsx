import Brand, { LogoMark } from '../layout/Brand'

export default function AuthLayout({ children }) {
  return (
    <main className="auth-shell min-h-dvh bg-bg text-ink">
      <section className="auth-form-side">
        <Brand to="/" className="auth-brand" />
        <div className="auth-content">{children}</div>
      </section>
      <aside className="auth-brand-panel" aria-label="LevelGit">
        <h2 className="auth-panel-title">Version control<br />your growth.</h2>
        <LogoMark className="auth-panel-mark" />
      </aside>
    </main>
  )
}
