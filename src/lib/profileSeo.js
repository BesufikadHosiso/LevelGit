import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_TITLE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_TYPE,
  OG_IMAGE_WIDTH,
  PROFILE_OG_IMAGE,
  PROFILE_OG_IMAGE_ALT,
  SITE_URL,
  WRAPPED_OG_IMAGE,
  WRAPPED_OG_IMAGE_ALT,
  escapeHtml,
  isTrustedAvatarUrl,
  normalizeUsername,
  profileDescription,
  profileTitle,
  trimText,
} from './seo.js'
import { isWrappedPeriod } from './wrapped.js'

export function buildProfileMeta(profile, { siteUrl = SITE_URL } = {}) {
  if (!profile?.username) {
    return {
      status: 404,
      title: 'Profile not found · LevelGit',
      description: 'This LevelGit profile is not available.',
      url: `${siteUrl}/`,
      image: PROFILE_OG_IMAGE.replace(SITE_URL, siteUrl),
      imageAlt: PROFILE_OG_IMAGE_ALT,
      imageType: OG_IMAGE_TYPE,
      imageWidth: OG_IMAGE_WIDTH,
      imageHeight: OG_IMAGE_HEIGHT,
      type: 'website',
      noindex: true,
      jsonLd: null,
    }
  }

  const username = normalizeUsername(profile.username)
  if (!username || !profile.is_public) {
    return {
      status: 404,
      title: 'Profile not found · LevelGit',
      description: 'This LevelGit profile is not available.',
      url: `${siteUrl}/u/${encodeURIComponent(username || String(profile.username).toLowerCase())}`,
      image: PROFILE_OG_IMAGE.replace(SITE_URL, siteUrl),
      imageAlt: PROFILE_OG_IMAGE_ALT,
      imageType: OG_IMAGE_TYPE,
      imageWidth: OG_IMAGE_WIDTH,
      imageHeight: OG_IMAGE_HEIGHT,
      type: 'website',
      noindex: true,
      jsonLd: null,
    }
  }

  const safeProfile = {
    ...profile,
    username,
    avatar_url: isTrustedAvatarUrl(profile.avatar_url) ? profile.avatar_url : '',
  }
  const title = profileTitle(safeProfile)
  const description = profileDescription(safeProfile)
  const url = `${siteUrl}/u/${encodeURIComponent(username)}`

  return {
    status: 200,
    title,
    description,
    url,
    image: `${siteUrl}/api/og/${encodeURIComponent(username)}.png?v=3`,
    imageAlt: `${safeProfile.display_name || `@${username}`} on LevelGit`,
    imageType: OG_IMAGE_TYPE,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    type: 'profile',
    noindex: false,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      mainEntity: {
        '@type': 'Person',
        name: safeProfile.display_name || `@${username}`,
        alternateName: `@${username}`,
        description,
        url,
        ...(safeProfile.avatar_url ? { image: safeProfile.avatar_url } : {}),
      },
    },
  }
}

/** Production keeps one canonical origin; previews use the preview host. */
export function siteUrlForRequest(request) {
  const env = globalThis.process?.env ?? {}
  if (env.VERCEL_ENV === 'preview') {
    if (env.VERCEL_URL) return `https://${String(env.VERCEL_URL).replace(/^https?:\/\//, '')}`
    try {
      return new URL(request?.url).origin
    } catch {
      return SITE_URL
    }
  }
  return SITE_URL
}

export function buildUnavailableMeta({ siteUrl = SITE_URL, noindex = false } = {}) {
  return {
    status: 503,
    title: 'LevelGit is temporarily unavailable',
    description: 'Profiles could not be loaded right now. Please try again shortly.',
    url: null,
    image: PROFILE_OG_IMAGE.replace(SITE_URL, siteUrl),
    imageAlt: PROFILE_OG_IMAGE_ALT,
    imageType: OG_IMAGE_TYPE,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    type: 'website',
    noindex,
    jsonLd: null,
  }
}

/** Wrapped is always noindex, with a public preview and no personal data on 404. */
export function buildWrappedMeta(profile, { period, siteUrl = SITE_URL } = {}) {
  const username = normalizeUsername(profile?.username)
  const safePeriod = isWrappedPeriod(period) ? period : ''

  if (!username || !profile?.is_public || !safePeriod) {
    return {
      status: 404,
      title: 'Profile not found · LevelGit',
      description: 'This LevelGit profile is not available.',
      url: null,
      image: WRAPPED_OG_IMAGE.replace(SITE_URL, siteUrl),
      imageAlt: WRAPPED_OG_IMAGE_ALT,
      imageType: OG_IMAGE_TYPE,
      imageWidth: OG_IMAGE_WIDTH,
      imageHeight: OG_IMAGE_HEIGHT,
      type: 'website',
      noindex: true,
      jsonLd: null,
    }
  }

  const name = trimText(profile.display_name, 60) || `@${username}`
  const periodLabel = safePeriod === 'week' ? 'weekly' : 'monthly'
  return {
    status: 200,
    title: `${name} (@${username}) · ${periodLabel} wrapped · LevelGit`,
    description:
      trimText(profile.bio || profile.goal, 120) ||
      `${name} is sharing a ${periodLabel} learning wrapped on LevelGit.`,
    url: `${siteUrl}/u/${username}/wrapped/${safePeriod}`,
    image: WRAPPED_OG_IMAGE.replace(SITE_URL, siteUrl),
    imageAlt: WRAPPED_OG_IMAGE_ALT,
    imageType: OG_IMAGE_TYPE,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    type: 'website',
    noindex: true,
    jsonLd: null,
  }
}

export function injectMeta(
  html,
  {
    title,
    description,
    url,
    image,
    imageAlt = DEFAULT_OG_IMAGE_ALT,
    imageType = OG_IMAGE_TYPE,
    imageWidth = OG_IMAGE_WIDTH,
    imageHeight = OG_IMAGE_HEIGHT,
    type = 'website',
    noindex = false,
    jsonLd = null,
  },
) {
  let out = String(html)
  // Replacement callbacks prevent `$&`, `$'` and `` $` `` in user text from
  // being interpreted as replacement patterns.
  const upsert = (pattern, tag) => {
    out = pattern.test(out)
      ? out.replace(pattern, () => tag)
      : out.replace('</head>', () => `  ${tag}\n  </head>`)
  }
  const remove = (pattern) => {
    out = out.replace(pattern, '')
  }

  out = out.replace(/<title>[^<]*<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
  upsert(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${escapeHtml(description)}" />`)
  upsert(/<meta\s+name="robots"[^>]*>/i, `<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}" />`)
  if (url) {
    upsert(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escapeHtml(url)}" />`)
  } else {
    remove(/<link\s+rel="canonical"[^>]*>/gi)
  }
  upsert(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeHtml(title)}" />`)
  upsert(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapeHtml(description)}" />`)
  upsert(/<meta\s+property="og:type"[^>]*>/i, `<meta property="og:type" content="${escapeHtml(type)}" />`)
  if (url) {
    upsert(/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${escapeHtml(url)}" />`)
  } else {
    remove(/<meta\s+property="og:url"[^>]*>/gi)
  }
  upsert(/<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${escapeHtml(image)}" />`)
  upsert(/<meta\s+property="og:image:secure_url"[^>]*>/i, `<meta property="og:image:secure_url" content="${escapeHtml(image)}" />`)
  upsert(/<meta\s+property="og:image:type"[^>]*>/i, `<meta property="og:image:type" content="${escapeHtml(imageType)}" />`)
  upsert(/<meta\s+property="og:image:width"[^>]*>/i, `<meta property="og:image:width" content="${escapeHtml(imageWidth)}" />`)
  upsert(/<meta\s+property="og:image:height"[^>]*>/i, `<meta property="og:image:height" content="${escapeHtml(imageHeight)}" />`)
  upsert(/<meta\s+property="og:image:alt"[^>]*>/i, `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`)
  upsert(/<meta\s+name="twitter:card"[^>]*>/i, `<meta name="twitter:card" content="summary_large_image" />`)
  upsert(/<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${escapeHtml(title)}" />`)
  upsert(/<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${escapeHtml(description)}" />`)
  upsert(/<meta\s+name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${escapeHtml(image)}" />`)
  upsert(/<meta\s+name="twitter:image:alt"[^>]*>/i, `<meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}" />`)

  out = out.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/i, '')
  if (jsonLd) {
    const safeJson = JSON.stringify(jsonLd)
      .replace(/</g, '\\u003c')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029')
    out = out.replace(
      '</head>',
      () => `  <script type="application/ld+json">\n${safeJson}\n  </script>\n  </head>`,
    )
  }

  return out
}

export function defaultLandingMeta() {
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: `${SITE_URL}/`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    imageType: OG_IMAGE_TYPE,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    type: 'website',
    noindex: false,
    jsonLd: null,
  }
}
