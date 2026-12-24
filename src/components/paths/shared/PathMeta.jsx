import { getOfficialPathForRow } from '../../../data/officialPaths'

const STATUS_LABELS = {
  active: 'Active',
  archived: 'Left',
  completed: 'Completed',
}

/** Quiet source + status line; no badges. */
const PathMeta = ({ path, className = '' }) => {
  const official = getOfficialPathForRow(path)
  const source = official ? `Official · ${official.sourceName}` : 'Custom'
  const status = STATUS_LABELS[path?.status] ?? 'Active'

  return (
    <p className={`text-sm text-muted ${className}`}>
      <span>{source}</span>
      <span aria-hidden="true"> · </span>
      <span>{status}</span>
    </p>
  )
}

export default PathMeta
