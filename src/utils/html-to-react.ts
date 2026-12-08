import { createElement, ReactNode } from 'react'
import { FORBID_TAGS } from '@/utils/constants.ts'

// HTML attribute names that differ as React props
const PROP_NAMES: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
}

const parseStyleString = (styleString: string): Record<string, string> => {
  return styleString
    .split(';')
    .filter((rule: string) => rule.trim() !== '')
    .reduce((styleObj: Record<string, string>, rule: string) => {
      const [key, value] = rule.split(':')
      if (!key || !value) return styleObj

      const camelKey = key
        .trim()
        .replace(/-([a-z])/g, (_: string, letter: string) => letter.toUpperCase())

      styleObj[camelKey] = value.trim()
      return styleObj
    }, {})
}

function getProps(element: Element, key: string): Record<string, unknown> {
  const props: Record<string, unknown> = { key }

  for (const { name, value } of element.attributes) {
    // inline event handlers are never carried over - React would not run them anyway
    if (name.startsWith('on')) continue
    if (name === 'style') {
      props.style = parseStyleString(value)
    } else {
      props[PROP_NAMES[name] ?? name] = value
    }
  }

  return props
}

function nodeToReact(node: ChildNode, key: string, translate: (text: string) => string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return translate(node.textContent ?? '')
  if (node.nodeType !== Node.ELEMENT_NODE) return null

  const element = node as Element
  const tagName = element.tagName.toLowerCase()
  // tags the sanitizer forbids elsewhere (scripts, frames, forms) are left out with their content
  if (FORBID_TAGS.includes(tagName)) return null

  const children = Array.from(element.childNodes).map((child, i) => nodeToReact(child, `${key}-${i}`, translate))
  return createElement(tagName, getProps(element, key), ...children)
}

// Renders an HTML string from the API (metadata values, annotation bodies) as React elements instead of
// setting it as inner HTML. Each text node is passed through translate - metadata values may be keys.
function htmlToReact(html: unknown, translate: (text: string) => string = text => text): ReactNode[] | null {
  if (typeof html !== 'string') return null

  const { body } = new DOMParser().parseFromString(html, 'text/html')
  return Array.from(body.childNodes).map((node, i) => nodeToReact(node, String(i), translate))
}

export {
  htmlToReact,
  parseStyleString
}
