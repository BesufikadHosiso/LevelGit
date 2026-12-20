import { useEffect } from 'react'

const FALLBACK_TITLE = 'LevelGit — Version control your growth'
const FALLBACK_DESCRIPTION =
  'A public learning journal for developers. Commit what you learned, attach proof, level up skills, and share your progress.'

function upsertMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
  return element
}

function readMeta(attribute, key, fallback = '') {
  return document.head.querySelector(`meta[${attribute}="${key}"]`)?.getAttribute('content') ?? fallback
}

/**
 * Client-side per-profile metadata. Static tags in index.html are the
 * crawler-safe fallback; this keeps social previews accurate after hydration.
 */
export function useProfileMeta({ username, displayName, bio, goal }) {
  useEffect(() => {
    if (!username) return undefined

    const handle = `@${username}`
    const name = displayName || handle
    const description = (bio || goal || `See ${name}'s learning commits on LevelGit.`).slice(0, 160)
    const origin = import.meta.env.VITE_APP_URL || window.location.origin
    const baseUrl = origin.replace(/\/$/, '')
    const url = `${baseUrl}/u/${encodeURIComponent(username)}`
    const image = `${baseUrl}/api/widget/${encodeURIComponent(username)}.svg`
    const previous = {
      title: document.title,
      description: readMeta('name', 'description', FALLBACK_DESCRIPTION),
      ogTitle: readMeta('property', 'og:title', FALLBACK_TITLE),
      ogDescription: readMeta('property', 'og:description', FALLBACK_DESCRIPTION),
      ogUrl: readMeta('property', 'og:url', origin),
      ogImage: readMeta('property', 'og:image', ''),
      twitterTitle: readMeta('name', 'twitter:title', FALLBACK_TITLE),
      twitterDescription: readMeta('name', 'twitter:description', FALLBACK_DESCRIPTION),
      twitterImage: readMeta('name', 'twitter:image', ''),
    }

    const title = `${name} (${handle}) · LevelGit`
    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:type', 'profile')
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', image)
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', image)

    return () => {
      document.title = previous.title
      upsertMeta('name', 'description', previous.description)
      upsertMeta('property', 'og:title', previous.ogTitle)
      upsertMeta('property', 'og:description', previous.ogDescription)
      upsertMeta('property', 'og:type', 'website')
      upsertMeta('property', 'og:url', previous.ogUrl)
      upsertMeta('property', 'og:image', previous.ogImage)
      upsertMeta('name', 'twitter:title', previous.twitterTitle)
      upsertMeta('name', 'twitter:description', previous.twitterDescription)
      upsertMeta('name', 'twitter:image', previous.twitterImage)
    }
  }, [username, displayName, bio, goal])
}
