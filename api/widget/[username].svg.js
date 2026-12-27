import {
  fetchWidgetData,
  renderWidgetError,
  renderWidgetSvg,
} from '../../src/lib/widget.js'

export const config = { runtime: 'edge' }

const FALLBACK_SUPABASE_URL = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const FALLBACK_SUPABASE_ANON_KEY =
  'sb_publishable_ORBwQee-1uZawHoIyxp9GA_MQ33R2bj'

const svgHeaders = {
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=120',
  'Access-Control-Allow-Origin': '*',
}

function svgResponse(body, status = 200) {
  return new Response(body, {
    status,
    headers: status >= 500 ? { ...svgHeaders, 'Cache-Control': 'no-store' } : svgHeaders,
  })
}

export default async function handler(request, context) {
  const fromPath = request.url.match(/\/api\/widget\/([^/]+)\.svg/)?.[1]
  const username = decodeURIComponent(context?.params?.username || fromPath || '')

  const env = globalThis.process?.env ?? {}
  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL
  const anonKey =
    env.SUPABASE_ANON_KEY ||
    env.SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    FALLBACK_SUPABASE_ANON_KEY

  if (!supabaseUrl || !anonKey) {
    return svgResponse(
      renderWidgetError('Widget unavailable', 'Set Supabase env vars to enable README widgets.'),
      500,
    )
  }

  try {
    const view = await fetchWidgetData({ username, supabaseUrl, anonKey })
    if (!view) {
      return svgResponse(
        renderWidgetError('Profile not public', 'Make your LevelGit profile public to show this badge.'),
        404,
      )
    }
    return svgResponse(renderWidgetSvg(view))
  } catch (error) {
    console.error('Widget generation failed:', error)
    return svgResponse(
      renderWidgetError('Widget unavailable', 'Try again in a few minutes.'),
      500,
    )
  }
}
