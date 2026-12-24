import PathGrid from './PathGrid'

/** Left paths stay collapsed by default and use quieter cards. */
const LeftPaths = ({ paths }) => {
  if (!paths.length) return null

  return (
    <details className="mt-8 rounded-card border border-border bg-surface/60 px-5 py-1">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        Left paths ({paths.length})
      </summary>
      <div className="mt-4 pb-5">
        <PathGrid paths={paths} entranceStart={2} quietCompleted />
      </div>
    </details>
  )
}

export default LeftPaths
