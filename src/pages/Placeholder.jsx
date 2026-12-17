import Card from '../components/ui/Card'
import { usePageTitle } from '../lib/usePageTitle'

const Placeholder = ({ title, description, icon: Icon }) => {
  usePageTitle(`${title} · LevelGit`)

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <h1 className="text-headline font-semibold text-ink">{title}</h1>
        <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{description}</p>
      </header>

      <Card className="flex flex-col items-center px-6 py-14 text-center">
        {Icon && (
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-muted">
            <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
        <h2 className="mt-4 text-lg font-semibold tracking-tight text-ink">In progress</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          This screen is wired into the app shell. Feature work lands in the next build phase.
        </p>
      </Card>
    </div>
  )
}

export default Placeholder
