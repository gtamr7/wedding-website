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

    // Left over from the native-vs-smooth comparison; smooth won.
    try { localStorage.removeItem('scrollMode') } catch { /* storage blocked */ }

    // A fixed short glide per wheel notch instead of lerp. Lerp never quite
    // stops: each notch trailed off over ~1s of tiny moves, and that long
    // smear read as motion blur. Now every notch eases out and lands in
    // 0.25s (0.4s still smeared). wheelMultiplier 1.3 keeps the extra distance per notch.
    const lenis = new Lenis({
      autoRaf: true,
      duration: 0.25,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      wheelMultiplier: 1.3,
    })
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
      // Longer than a wheel notch: section jumps can cross the whole page.
      lenis.scrollTo(Math.round(target.getBoundingClientRect().top + window.scrollY), { duration: 1 })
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
