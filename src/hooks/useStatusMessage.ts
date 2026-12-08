import { useEffect, useRef, useState } from 'react'

// How long a status message stays on screen by default
export const STATUS_DURATION = 4000

// The delay before a message is set: it is emptied first, so the same message twice in a row is announced again
const ANNOUNCE_DELAY = 50

// A status message for a polite live region (role="status"). It disappears after a while - it is meant to be
// shown as an overlay.
export function useStatusMessage(duration = STATUS_DURATION) {
  const [message, setMessage] = useState('')
  const timers = useRef<number[]>([])

  function clearTimers() {
    timers.current.forEach(timer => window.clearTimeout(timer))
    timers.current = []
  }

  useEffect(() => clearTimers, [])

  function announce(text: string) {
    clearTimers()
    setMessage('')
    timers.current.push(
      window.setTimeout(() => setMessage(text), ANNOUNCE_DELAY),
      window.setTimeout(() => setMessage(''), ANNOUNCE_DELAY + duration),
    )
  }

  function clear() {
    clearTimers()
    setMessage('')
  }

  return { message, announce, clear }
}
