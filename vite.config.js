import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fetchWidgetData, renderWidgetError, renderWidgetSvg } from './src/lib/widget.js'

function widgetMiddleware(env) {
  const supabaseUrl = env.VITE_SUPABASE_URL
  const anonKey = env.VITE_SUPABASE_ANON_KEY

  const handle = async (req, res, next) => {
    const match = req.url?.match(/^\/api\/widget\/([^/?]+)\.svg(?:\?|$)/)
    if (!match) {
      next()
      return
    }

    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=300')

    if (!supabaseUrl || !anonKey) {
      res.statusCode = 500
      res.end(
        renderWidgetError('Widget unavailable', 'Set Supabase env vars to enable README widgets.'),
      )
      return
    }

    try {
      const username = decodeURIComponent(match[1])
      const view = await fetchWidgetData({ username, supabaseUrl, anonKey })
      if (!view) {
        res.statusCode = 404
        res.end(renderWidgetError('Private profile', 'This LevelGit profile is not public.'))
        return
      }
      res.end(renderWidgetSvg(view))
    } catch (error) {
      console.error('Widget generation failed:', error)
      res.statusCode = 500
      res.end(renderWidgetError('Widget unavailable', 'Try again in a few minutes.'))
    }
  }

  return {
    name: 'levelgit-readme-widget',
    configureServer(server) {
      server.middlewares.use(handle)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle)
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    plugins: [react(), tailwindcss(), widgetMiddleware(env)],
  }
})
