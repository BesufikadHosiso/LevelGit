import PathCard from './PathCard'

/** Equal-height, footer-aligned card grid; one column on phones, two wide. */
const PathGrid = ({ paths, entranceStart = 2, quietCompleted = true }) => (
  <ul className="grid grid-cols-1 gap-5 md:grid-cols-2" aria-label="Your paths">
    {paths.map((path, index) => {
      const done = (path.path_steps ?? []).filter((step) => step.done).length
      const total = path.path_steps?.length ?? 0
      return (
        <li key={path.id} className="flex">
          <PathCard
            path={path}
            progress={{
              doneCount: done,
              total,
              percent: total ? Math.round((done / total) * 100) : 0,
              isComplete: total > 0 && done === total,
            }}
            quiet={quietCompleted && path.status === 'completed'}
            entranceClass={`paths-enter-${Math.min(entranceStart + index, 6)}`}
          />
        </li>
      )
    })}
  </ul>
)

export default PathGrid
