'use client'

import { useEffect } from 'react'

// Lands a guest on the section their link names, e.g. /#travel from the hotel
// text. The browser can't do this itself: on first load the password gate
// renders nothing, so the section doesn't exist yet when the browser looks for
// the hash. This mounts with the unlocked site and scrolls once it's there.
//
// It scrolls again a few times while the page settles, because photos above the
// section load late and push it down. The first wheel, touch or key press stops
// that, so it never fights a guest who has started scrolling on their own.
export default function ScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return

    let stopped = false
    const stop = () => { stopped = true }
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    events.forEach(e => window.addEventListener(e, stop, { passive: true, once: true }))

    const go = () => {
      if (stopped) return
      const target = document.getElementById(id)
      if (!target) return
      // Whole pixels, for the same reason SmoothScroll rounds: Lenis never
      // settles on a fractional target and would keep chasing it.
      const top = Math.round(target.getBoundingClientRect().top + window.scrollY)
      if (window.smoothScroll) window.smoothScroll.scrollTo(top, { immediate: true, force: true })
      else window.scrollTo({ top })
    }

    const frame = requestAnimationFrame(go)
    const timers = [150, 500, 1200, 2500].map(ms => window.setTimeout(go, ms))
    window.addEventListener('load', go, { once: true })

    return () => {
      cancelAnimationFrame(frame)
      timers.forEach(clearTimeout)
      window.removeEventListener('load', go)
      events.forEach(e => window.removeEventListener(e, stop))
    }
  }, [])

  return null
}
