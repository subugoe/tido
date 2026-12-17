import { describe, expect, it } from 'vitest'
import { toExternalHref } from '@/utils/external-href.ts'

describe('toExternalHref', () => {
  it('gives an http(s) URL', () => {
    expect(toExternalHref('https://a.org/page?x=1#y')).toBe('https://a.org/page?x=1#y')
    expect(toExternalHref(' http://a.org/ ')).toBe('http://a.org/')
  })

  it('resolves a relative URL against the base', () => {
    expect(toExternalHref('../other.html', 'https://a.org/annotations/1')).toBe('https://a.org/other.html')
  })

  it('reads an absolute URL even where the base is no URL', () => {
    expect(toExternalHref('https://a.org/', 'not-a-url')).toBe('https://a.org/')
    expect(toExternalHref('/relative', 'not-a-url')).toBeUndefined()
  })

  it('is undefined for other schemes, garbage and nothing', () => {
    expect(toExternalHref('javascript:alert(1)')).toBeUndefined()
    expect(toExternalHref('JavaScript:alert(1)', 'https://a.org/')).toBeUndefined()
    expect(toExternalHref('mailto:someone@a.org')).toBeUndefined()
    expect(toExternalHref('data:text/html,<p>x</p>')).toBeUndefined()
    expect(toExternalHref('not a url')).toBeUndefined()
    expect(toExternalHref('')).toBeUndefined()
    expect(toExternalHref(undefined)).toBeUndefined()
  })
})
