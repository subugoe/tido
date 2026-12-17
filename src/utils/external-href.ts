// A link that may be opened in a new tab: an http(s) URL, a relative one resolved against base.
// Anything else - javascript:, mailto:, garbage - gives undefined.
export function toExternalHref(href: string | null | undefined, base?: string): string | undefined {
  const value = href?.trim()
  if (!value) return undefined
  // an absolute URL is read on its own - a base that is no URL itself would make it fail
  const url = parseUrl(value) ?? parseUrl(value, base)
  return url && (url.protocol === 'http:' || url.protocol === 'https:') ? url.href : undefined
}

function parseUrl(value: string, base?: string): URL | undefined {
  try {
    return new URL(value, base)
  } catch {
    return undefined
  }
}
