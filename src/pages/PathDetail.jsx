import { useParams } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'

/** Full path detail is implemented in Phase C. */
const PathDetail = () => {
  const { pathId } = useParams()
  usePageTitle('Path · LevelGit')
  return <p data-path-id={pathId}>Loading path…</p>
}

export default PathDetail
