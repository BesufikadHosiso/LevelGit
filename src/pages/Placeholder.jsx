import EmptyState from '../components/ui/EmptyState'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import { usePageTitle } from '../lib/usePageTitle'

const Placeholder = ({ eyebrow, title, description, icon }) => {
  usePageTitle(`${title} · LevelGit`)

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <p className="label-mono">{eyebrow}</p>
        <h1 className="mt-3 font-display text-display text-ink">{title}</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">{description}</p>
      </header>

      <Card padded={false} className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
          <p className="label-mono">In progress</p>
          <Badge color="indigo">Design system live</Badge>
        </div>
        <EmptyState
          icon={icon}
          title="Ready for its phase"
          description="This route is wired into the new app shell with the Editorial Commit design tokens. Feature work lands in the upcoming build phases."
          showBox={false}
          className="py-14"
        />
      </Card>
    </div>
  )
}

export default Placeholder
