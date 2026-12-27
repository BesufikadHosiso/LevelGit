import { useEffect } from 'react'
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_URL, normalizeUsername, profileDescription, profileTitle } from './seo'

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

function upsertLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`)
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
  return element
}

function readLink(rel, fallback = '') {
  return document.head.querySelector(`link[rel="${rel}"]`)?.getAttribute('href') ?? fallback
}

/**
 * Client-side per-profile metadata. Server-injected tags are the crawler-safe
 * source; this keeps tags accurate after client navigation.
 */
export function useProfileMeta({ username, displayName, bio, goal, avatarUrl, isPublic }) {
  useEffect(() => {
    if (!username) return undefined

    const baseUrl = (import.meta.env.VITE_APP_URL || SITE_URL).replace(/\/$/, '')
    const previous = {
      title: document.title,
      description: readMeta('name', 'description', DEFAULT_DESCRIPTION),
      robots: readMeta('name', 'robots', 'index, follow'),
      canonical: readLink('canonical', `${baseUrl}/`),
      ogTitle: readMeta('property', 'og:title', DEFAULT_TITLE),
      ogDescription: readMeta('property', 'og:description', DEFAULT_DESCRIPTION),
      ogType: readMeta('property', 'og:type', 'website'),
      ogUrl: readMeta('property', 'og:url', `${baseUrl}/`),
      ogImage: readMeta('property', 'og:image', `${baseUrl}/og-levelgit-v2.png`),
      twitterTitle: readMeta('name', 'twitter:title', DEFAULT_TITLE),
      twitterDescription: readMeta('name', 'twitter:description', DEFAULT_DESCRIPTION),
      twitterImage: readMeta('name', 'twitter:image', `${baseUrl}/og-levelgit-v2.png`),
    }

    const canonicalName = normalizeUsername(username)
    const url = canonicalName ? `${baseUrl}/u/${canonicalName}` : `${baseUrl}/`

    if (!isPublic) {
      document.title = 'Profile not found · LevelGit'
      upsertMeta('name', 'description', 'This LevelGit profile is not available.')
      upsertMeta('name', 'robots', 'noindex, nofollow')
      upsertLink('canonical', url)
      upsertMeta('property', 'og:title', 'Profile not found · LevelGit')
      upsertMeta('property', 'og:description', 'This LevelGit profile is not available.')
      upsertMeta('property', 'og:type', 'website')
      upsertMeta('property', 'og:url', url)
      upsertMeta('property', 'og:image', `${baseUrl}/og-levelgit-v2.png`)
      upsertMeta('name', 'twitter:title', 'Profile not found · LevelGit')
      upsertMeta('name', 'twitter:description', 'This LevelGit profile is not available.')
      upsertMeta('name', 'twitter:image', `${baseUrl}/og-levelgit-v2.png`)
    } else {
      const profile = { username: canonicalName, display_name: displayName, bio, goal }
      const title = profileTitle(profile)
      const description = profileDescription(profile)
      const image = `${baseUrl}/api/og/${encodeURIComponent(canonicalName)}.png`
      document.title = title
      upsertMeta('name', 'description', description)
      upsertMeta('name', 'robots', 'index, follow')
      upsertLink('canonical', url)
      upsertMeta('property', 'og:title', title)
      upsertMeta('property', 'og:description', description)
      upsertMeta('property', 'og:type', 'profile')
      upsertMeta('property', 'og:url', url)
      upsertMeta('property', 'og:image', image)
      upsertMeta('name', 'twitter:title', title)
      upsertMeta('name', 'twitter:description', description)
      upsertMeta('name', 'twitter:image', image)
    }

    return () => {
      document.title = previous.title
      upsertMeta('name', 'description', previous.description)
      upsertMeta('name', 'robots', previous.robots)
      upsertLink('canonical', previous.canonical)
      upsertMeta('property', 'og:title', previous.ogTitle)
      upsertMeta('property', 'og:description', previous.ogDescription)
      upsertMeta('property', 'og:type', previous.ogType)
      upsertMeta('property', 'og:url', previous.ogUrl)
      upsertMeta('property', 'og:image', previous.ogImage)
      upsertMeta('name', 'twitter:title', previous.twitterTitle)
      upsertMeta('name', 'twitter:description', previous.twitterDescription)
      upsertMeta('name', 'twitter:image', previous.twitterImage)
    }
  }, [username, displayName, bio, goal, avatarUrl, isPublic])
}
