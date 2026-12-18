import { ExternalLink } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'

const JOINED_LABELS = {
  active: 'Open your path',
  archived: 'Rejoin this path',
  completed: 'View your path',
}

const OfficialPathCard = ({ path, joinedStatus, joining, onJoin, onOpen }) => {
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge color="neutral">{path.language}</Badge>
        <Badge color="indigo">{path.levelLabel}</Badge>
        <span className="text-xs text-muted">{path.steps.length} steps</span>
      </div>

      <h3 className="mt-4 text-lg font-semibold tracking-tight text-ink">{path.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{path.description}</p>

      <p className="mt-4 text-sm text-muted">
        Curated from{' '}
        <a
          href={path.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {path.sourceName}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </p>

      <details className="mt-4 border-t border-border pt-3">
        <summary className="cursor-pointer text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          Preview the official steps
        </summary>
        <ol className="mt-3 space-y-2.5">
          {path.steps.map((step) => (
            <li key={`${step.position}-${step.title}`} className="text-sm leading-relaxed">
              <span className="text-ink">{step.title}</span>
              <br />
              <a
                href={step.resource_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-indigo underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {step.resource_label}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ol>
      </details>

      {joinedStatus ? (
        <Button variant="secondary" className="mt-5 w-full" onClick={onOpen}>
          {JOINED_LABELS[joinedStatus] ?? 'View your path'}
        </Button>
      ) : (
        <Button className="mt-5 w-full" loading={joining} onClick={onJoin}>
          Use this path
        </Button>
      )}
    </Card>
  )
}

export default OfficialPathCard
