'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

const links = [
  { label: 'Our Story', href: '/#story' },
  { label: 'Schedule', href: '/#schedule' },
  { label: 'Travel', href: '/#travel' },
  { label: 'Registry', href: '/#registry' },
  { label: 'RSVP', href: '/rsvp' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Photo Line-Up', href: '/photos' },
  { label: 'The Bets', href: '/bets' },
  { label: 'Guestbook', href: '/guestbook' },
  { label: 'My Checklist', href: '/checklist', highlight: true },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const isHome = pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [pathname])

  // The border is always there and only its colour changes. When it was added
  // on scroll, Tailwind v4's default border colour (currentColor, the ivory
  // text) was the transition's starting point, so a white line flashed under
  // the header every time it switched, scrolling down and back to the top.
  const navBg = scrolled || !isHome
    ? 'bg-[#3A4A24]/97 shadow-sm border-gold/15'
    : 'bg-transparent border-transparent'

  return (
    <motion.header
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-500 ${navBg}`}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16 lg:h-20">
        {/* Logo */}
        <Link
          href="/"
          onClick={(e) => {
            if (pathname === '/') {
              e.preventDefault()
              if (window.smoothScroll) window.smoothScroll.scrollTo(0, { duration: 1 })
              else window.scrollTo({ top: 0, behavior: 'smooth' })
            }
          }}
          className="font-display text-xl lg:text-2xl text-gold tracking-wide hover:text-gold-light transition-colors"
          aria-label="Back to top"
        >
          G &amp; N
        </Link>

        {/* Desktop links */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm tracking-widest uppercase transition-colors duration-200 hover:text-gold outline-none ${'highlight' in l && l.highlight ? 'text-gold border border-gold/40 rounded-full px-3 py-1 hover:border-gold' : 'text-ivory/80'}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Mobile right: checklist shortcut + hamburger */}
        <div className="lg:hidden flex items-center gap-1">
          <Link
            href="/checklist"
            className="text-[10px] tracking-widest uppercase text-gold border border-gold/40 rounded-full px-3 min-h-[44px] flex items-center hover:border-gold transition-colors outline-none"
          >
            Checklist
          </Link>
          <button
          className="flex flex-col gap-1.5 p-3 min-w-[44px] min-h-[44px] items-center justify-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span className={`block w-6 h-0.5 transition-all duration-300 bg-ivory ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-6 h-0.5 transition-all duration-300 bg-ivory ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-6 h-0.5 transition-all duration-300 bg-ivory ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden bg-[#3A4A24]/98 border-t border-gold/15 overflow-hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col py-4 px-6 gap-4">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-sm tracking-widest uppercase py-4 min-h-[44px] flex items-center transition-colors outline-none ${'highlight' in l && l.highlight ? 'text-gold' : 'text-ivory/80 hover:text-gold'}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
