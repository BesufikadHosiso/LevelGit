import { cn } from '../../lib/utils'

const HEAT_CLASSES = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']

function buildHeat(weeks) {
  return Array.from({ length: weeks * 7 }, (_, index) => {
    const week = Math.floor(index / 7)
    const day = index % 7
    if (day === 6) return week % 4 === 0 ? 1 : 0
    if (day === 5 && week % 3 === 0) return 0
    return [1, 2, 0, 3, 2, 4, 1, 0, 2, 3][(week * 3 + day) % 10]
  })
}

const HeatGrid = ({ weeks = 14, className = '' }) => {
  const cells = buildHeat(weeks)

  return (
    <div
      className={cn('grid grid-flow-col grid-rows-7 gap-[3px]', className)}
      aria-hidden="true"
    >
      {cells.map((level, index) => (
        <span key={index} className={cn('h-2.5 w-2.5 rounded-[3px]', HEAT_CLASSES[level])} />
      ))}
    </div>
  )
}

export default HeatGrid
