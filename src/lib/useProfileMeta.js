import { useEffect } from 'react'
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_TITLE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_TYPE,
  OG_IMAGE_WIDTH,
  SITE_URL,
} from './seo'
import { buildProfileMeta, buildWrappedMeta } from './profileSeo'

function upsertMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (content === null) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function readMeta(attribute, key, fallback = '') {
  return document.head.querySelector(`meta[${attribute}="${key}"]`)?.getAttribute('content') ?? fallback
}

function upsertLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`)
  if (href === null) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

function readLink(rel, fallback = '') {
  return document.head.querySelector(`link[rel="${rel}"]`)?.getAttribute('href') ?? fallback
}

/**
 * Client-side per-profile metadata uses the same builders as the Edge handler
 * so tags stay accurate after client navigation.
 */
export function useProfileMeta({
  username,
  displayName,
  bio,
  goal,
  avatarUrl,
  isPublic,
  wrappedPeriod = '',
}) {
  useEffect(() => {
    if (!username) return undefined

    const baseUrl = (import.meta.env.VITE_APP_URL || SITE_URL).replace(/\/$/, '')
    const previous = {
      title: document.title,
      description: readMeta('name', 'description', DEFAULT_DESCRIPTION),
      robots: readMeta('name', 'robots', 'index, follow'),
      canonical: readLink('canonical', null),
      ogTitle: readMeta('property', 'og:title', DEFAULT_TITLE),
      ogDescription: readMeta('property', 'og:description', DEFAULT_DESCRIPTION),
      ogType: readMeta('property', 'og:type', 'website'),
      ogUrl: readMeta('property', 'og:url', null),
      ogImage: readMeta('property', 'og:image', DEFAULT_OG_IMAGE),
      ogImageSecureUrl: readMeta('property', 'og:image:secure_url', DEFAULT_OG_IMAGE),
      ogImageType: readMeta('property', 'og:image:type', OG_IMAGE_TYPE),
      ogImageWidth: readMeta('property', 'og:image:width', OG_IMAGE_WIDTH),
      ogImageHeight: readMeta('property', 'og:image:height', OG_IMAGE_HEIGHT),
      ogImageAlt: readMeta('property', 'og:image:alt', DEFAULT_OG_IMAGE_ALT),
      twitterTitle: readMeta('name', 'twitter:title', DEFAULT_TITLE),
      twitterDescription: readMeta('name', 'twitter:description', DEFAULT_DESCRIPTION),
      twitterImage: readMeta('name', 'twitter:image', DEFAULT_OG_IMAGE),
      twitterImageAlt: readMeta('name', 'twitter:image:alt', DEFAULT_OG_IMAGE_ALT),
    }

    const profile = {
      username: String(username).trim().toLowerCase(),
      display_name: displayName,
      bio,
      goal,
      avatar_url: avatarUrl,
      is_public: Boolean(isPublic),
    }
    const meta = wrappedPeriod
      ? buildWrappedMeta(isPublic ? profile : null, { period: wrappedPeriod, siteUrl: baseUrl })
      : buildProfileMeta(profile, { siteUrl: baseUrl })

    document.title = meta.title
    upsertMeta('name', 'description', meta.description)
    upsertMeta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow')
    upsertLink('canonical', meta.url)
    upsertMeta('property', 'og:title', meta.title)
    upsertMeta('property', 'og:description', meta.description)
    upsertMeta('property', 'og:type', meta.type)
    upsertMeta('property', 'og:url', meta.url)
    upsertMeta('property', 'og:image', meta.image)
    upsertMeta('property', 'og:image:secure_url', meta.image)
    upsertMeta('property', 'og:image:type', meta.imageType)
    upsertMeta('property', 'og:image:width', meta.imageWidth)
    upsertMeta('property', 'og:image:height', meta.imageHeight)
    upsertMeta('property', 'og:image:alt', meta.imageAlt)
    upsertMeta('name', 'twitter:title', meta.title)
    upsertMeta('name', 'twitter:description', meta.description)
    upsertMeta('name', 'twitter:image', meta.image)
    upsertMeta('name', 'twitter:image:alt', meta.imageAlt)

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
      upsertMeta('property', 'og:image:secure_url', previous.ogImageSecureUrl)
      upsertMeta('property', 'og:image:type', previous.ogImageType)
      upsertMeta('property', 'og:image:width', previous.ogImageWidth)
      upsertMeta('property', 'og:image:height', previous.ogImageHeight)
      upsertMeta('property', 'og:image:alt', previous.ogImageAlt)
      upsertMeta('name', 'twitter:title', previous.twitterTitle)
      upsertMeta('name', 'twitter:description', previous.twitterDescription)
      upsertMeta('name', 'twitter:image', previous.twitterImage)
      upsertMeta('name', 'twitter:image:alt', previous.twitterImageAlt)
    }
  }, [username, displayName, bio, goal, avatarUrl, isPublic, wrappedPeriod])
}
