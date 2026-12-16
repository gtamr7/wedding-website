'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

declare global {
  interface Window { smoothScroll?: Lenis }
}

// Smooths mouse-wheel scrolling. Chrome on Windows moves the page ~100px per
// wheel notch, which reads as choppy on a high-refresh screen even when every
// frame renders on time. Lenis eases between notches instead. Touch and
// trackpad scrolling stay native, and reduced-motion users get plain
// scrolling. Full-screen overlays opt out with data-lenis-prevent.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // A/B switch while chasing scroll tearing. Lenis moves the page from the
    // main thread, so any hitch there shows as a judder; the browser's own
    // wheel scrolling runs on the compositor and cannot be held up that way.
    // ?scroll=native turns Lenis off for this browser, ?scroll=smooth turns
    // it back on. Remembered in localStorage so it holds across pages.
    try {
      const pick = new URLSearchParams(location.search).get('scroll')
      if (pick === 'native' || pick === 'smooth') localStorage.setItem('scrollMode', pick)
      if (localStorage.getItem('scrollMode') === 'native') return
    } catch { /* storage blocked: keep the default */ }

    // wheelMultiplier 1.3: each wheel notch goes 30% further, since the page
    // took a lot of scrolling to get through. lerp 0.1 rather than 0.14: the
    // higher value made the first frames after each notch jump 100px+ while
    // later ones crept a few px, and that unevenness reads as judder.
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, wheelMultiplier: 1.3 })
    window.smoothScroll = lenis

    // Same-page section links are written "/#story", which Lenis's own
    // anchor handling ignores. Capture phase, so this runs before Next's
    // Link and its preventDefault stops Link doing an instant jump.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null
      if (!a) return
      const url = new URL(a.href)
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)))
      if (!target) return
      e.preventDefault()
      history.pushState(null, '', url.hash)
      // A whole-pixel target. Sections can start at fractional offsets while
      // the browser rounds scroll positions, and Lenis then never settles:
      // it keeps chasing the fraction and overrides every other scroll call.
      lenis.scrollTo(Math.round(target.getBoundingClientRect().top + window.scrollY))
    }
    document.addEventListener('click', onClick, true)

    return () => {
      document.removeEventListener('click', onClick, true)
      lenis.destroy()
      delete window.smoothScroll
    }
  }, [])

  return null
}
