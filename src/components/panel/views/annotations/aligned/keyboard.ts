import { KeyboardEvent } from 'react'

// A keydown handler for Escape that stops it there, so an outer element does not close as well.
export function onEscapeKey(onEscape: () => void) {
  return (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return
    e.stopPropagation()
    onEscape()
  }
}
