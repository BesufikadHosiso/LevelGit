import { Component } from 'react'
import Button from './Button'
import { LoadingError } from './LoadingError'

function isChunkLoadError(error) {
  const message = String(error?.message || '')
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('ChunkLoadError') ||
    message.includes('Loading chunk')
  )
}

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    // Auto-recover once from stale deployment chunks.
    if (isChunkLoadError(error)) {
      const key = 'levelgit.chunk-reload'
      try {
        const alreadyReloaded = sessionStorage.getItem(key) === '1'
        if (!alreadyReloaded) {
          sessionStorage.setItem(key, '1')
          window.location.reload()
          return
        }
        sessionStorage.removeItem(key)
      } catch {
        // ignore storage issues
      }
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null })
    }
  }

  render() {
    if (!this.state.error) return this.props.children

    const chunkError = isChunkLoadError(this.state.error)
    return (
      <LoadingError
        fullScreen
        title={chunkError ? 'A new version is available' : 'This page could not load'}
        message={
          chunkError
            ? 'The app was updated. Reload to get the latest version.'
            : 'Try refreshing the page. If it keeps happening, your session may need a fresh start.'
        }
        onRetry={() => window.location.reload()}
        retryLabel="Reload page"
        secondaryAction={
          <Button
            variant="secondary"
            onClick={() => {
              this.setState({ error: null })
              window.location.assign('/today')
            }}
          >
            Go to Today
          </Button>
        }
      />
    )
  }
}

export default RouteErrorBoundary
