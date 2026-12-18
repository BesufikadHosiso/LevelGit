import Brand from './Brand'

const MobileTopBar = () => {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-bg/85 px-4 backdrop-blur-xl lg:hidden">
      <Brand />
    </header>
  )
}

export default MobileTopBar
