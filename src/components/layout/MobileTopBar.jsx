import Brand from './Brand'
import { useFocusImmersionState } from '../../app/FocusImmersionContext'

const MobileTopBar = () => {
  const { active, dimmed } = useFocusImmersionState()
  return (
    <header className={`sticky top-0 z-40 flex items-center justify-between border-b border-border/70 bg-bg/95 px-4 py-3 backdrop-blur-md transition-opacity duration-500 motion-reduce:transition-none lg:hidden ${active && dimmed ? 'opacity-20 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'}`}>
      <Brand />
    </header>
  )
}

export default MobileTopBar
