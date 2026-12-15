'use client'

import { useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { Clock, MapPin } from 'lucide-react'
import { SangeetIcon, DiyaIcon, CheersIcon } from '@/components/icons/EventIcons'
import { venueLine, venueAddress } from '@/lib/wedding'

const events = [
  {
    date: 'Feb 17',
    day: 'Wednesday',
    name: 'Sangeet',
    Icon: SangeetIcon,
    time: '6:00 PM – 10:00 PM',
    venue: venueLine('monastery'),
    description:
      'A fun night of food, drinks, dancing, and activities to kick off the wedding.',
    dresscode: 'Festive Indian attire: lehengas, sarees, sherwanis, kurtas',
    // Warm amber for the evening celebration.
    color: 'from-amber-50 to-white',
    borderColor: 'border-amber-200/80',
    badgeColor: 'bg-amber-100 text-amber-900',
    accent: 'bg-amber-400',
    iconColor: 'text-amber-600',
    calendar: {
      title: 'Sangeet | Gowtham & Nikhita',
      date: '20270217T180000',
      endDate: '20270217T220000',
      location: venueAddress('monastery'),
      description: 'A fun night of food, drinks, dancing, and activities to kick off the wedding. Festive Indian attire.',
    },
  },
  {
    date: 'Feb 18',
    day: 'Thursday Morning',
    name: 'Ceremony (Kalyaanam)',
    Icon: DiyaIcon,
    time: '8:00 AM – 1:00 PM',
    venue: venueLine('garden'),
    description:
      'A traditional Hindu marriage ceremony for Gowtham and Nikhita, followed by lunch.',
    dresscode: 'Traditional Indian attire or formal Western',
    // Morning light — pale and unadorned. The ceremony is the still point of
    // the two days and does not want the loudest card on the page.
    color: 'from-olive-light/60 to-white',
    borderColor: 'border-olive-light',
    badgeColor: 'bg-olive-light text-olive-dark',
    accent: 'bg-olive-mid',
    iconColor: 'text-olive-mid',
    calendar: {
      title: 'Ceremony (Kalyaanam) | Gowtham & Nikhita Wedding',
      date: '20270218T080000',
      endDate: '20270218T130000',
      location: venueAddress('garden'),
      description: 'A traditional Hindu marriage ceremony, followed by lunch. Traditional Indian attire or formal Western.',
    },
  },
  {
    date: 'Feb 18',
    day: 'Thursday Evening',
    name: 'Reception',
    Icon: CheersIcon,
    time: '6:00 PM – 11:00 PM',
    venue: venueLine('garden'),
    description:
      'We wrap up the wedding with a night of food, drinks, speeches, and an open dance floor.',
    dresscode: 'Black tie, cocktail, or formal Indian attire',
    // Champagne gold for the formal evening.
    color: 'from-gold/10 to-white',
    borderColor: 'border-gold/35',
    badgeColor: 'bg-gold/15 text-[#6E5714]',
    accent: 'bg-gold',
    iconColor: 'text-gold',
    calendar: {
      title: 'Reception | Gowtham & Nikhita Wedding',
      date: '20270218T180000',
      endDate: '20270218T230000',
      location: venueAddress('garden'),
      description: 'We wrap up the wedding with a night of food, drinks, speeches, and an open dance floor. Black tie, cocktail, or formal Indian attire.',
    },
  },
]

function makeIcs(cal: typeof events[0]['calendar']) {
  const content = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gowtham & Nikhita Wedding//EN',
    'BEGIN:VEVENT',
    `DTSTART:${cal.date}`,
    `DTEND:${cal.endDate}`,
    `SUMMARY:${cal.title}`,
    `LOCATION:${cal.location}`,
    `DESCRIPTION:${cal.description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(content)}`
}

function googleCalUrl(cal: typeof events[0]['calendar']) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: cal.title,
    dates: `${cal.date}/${cal.endDate}`,
    details: cal.description,
    location: cal.location,
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}

function AddToCalendar({ cal }: { cal: typeof events[0]['calendar'] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 text-xs text-charcoal/75 hover:text-olive-dark transition-colors border border-charcoal/20 hover:border-olive-mid rounded-full px-3 py-1.5"
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="1" y="3" width="14" height="12" rx="1.5" />
          <path d="M1 7h14M5 1v4M11 1v4" strokeLinecap="round" />
        </svg>
        Add to Calendar
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 bottom-full mb-2 z-20 bg-olive-dark rounded-xl shadow-xl border border-gold/20 overflow-hidden w-44"
            >
              <a
                href={googleCalUrl(cal)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 px-4 py-3 text-sm text-ivory hover:bg-white/8 transition-colors"
                onClick={() => setOpen(false)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <rect width="24" height="24" rx="4" fill="#4285F4"/>
                  <path d="M12 11v6M9 14h6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Google Calendar
              </a>
              <a
                href={makeIcs(cal)}
                download={`${cal.title.replace(/[^a-z0-9]/gi, '-')}.ics`}
                className="flex items-center gap-2.5 px-4 py-3 text-sm text-ivory hover:bg-white/8 transition-colors border-t border-gold/15"
                onClick={() => setOpen(false)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <rect width="24" height="24" rx="4" fill="#1C1C1A"/>
                  <path d="M12 7v7M9 11l3 3 3-3M7 17h10" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Apple / Outlook
              </a>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function EventCard({ event, index }: { event: typeof events[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.15, ease: 'easeOut' }}
      // will-change-transform: each card is its own compositor layer, so its
      // gradient and shadow are painted once rather than per frame while it
      // slides in. Without it, smooth scrolling stalled ~90ms here.
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98, transition: { duration: 0.1 } }}
      className={`relative will-change-transform rounded-xl border bg-gradient-to-br ${event.color} ${event.borderColor} p-7 sm:p-9 overflow-hidden group shadow-[0_10px_30px_-18px_rgba(28,28,26,0.35)]`}
    >
      {/* Accent bar in the event's own colour, so the three read as distinct
          occasions rather than three copies of the same card. */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.7, delay: index * 0.15 + 0.3 }}
        className={`absolute top-0 left-0 right-0 h-1 origin-left ${event.accent}`}
      />

      <div className="flex items-start gap-4">
        <event.Icon size={30} className={`${event.iconColor} shrink-0 mt-0.5`} aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs tracking-wider uppercase font-medium rounded-full px-3 py-1 ${event.badgeColor}`}>
              {event.date} · {event.day}
            </span>
          </div>

          <h3 className="font-serif font-semibold text-[1.75rem] sm:text-[2.125rem] leading-tight text-charcoal">{event.name}</h3>

          <div className="mt-3 space-y-1 text-sm text-charcoal/70">
            <p className="flex items-center gap-1.5"><Clock size={13} className="shrink-0" />{event.time}</p>
            <p className="flex items-center gap-1.5"><MapPin size={13} className="shrink-0" />{event.venue}</p>
          </div>

          <p className="mt-4 text-charcoal/85 leading-relaxed text-sm sm:text-base">{event.description}</p>

          <div className="mt-4 pt-4 border-t border-charcoal/10 flex items-end justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs text-charcoal/55 uppercase tracking-wider">Dress Code</p>
              <p className="text-sm text-charcoal/90 mt-1">{event.dresscode}</p>
            </div>
            <AddToCalendar cal={event.calendar} />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function Schedule() {
  const headerRef = useRef<HTMLDivElement>(null)
  const headerInView = useInView(headerRef, { once: true, margin: '-80px' })

  return (
    <section id="schedule" className="section-ivory px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 20 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <p className="text-xs tracking-widest uppercase text-[#8C7220] mb-3">Feb 17–18, 2027</p>
          <h2 className="font-serif font-medium text-5xl sm:text-6xl text-charcoal">The Events</h2>
          <div className="gold-divider w-24 mt-5 mx-auto" />
        </motion.div>

        <div className="grid gap-6">
          {events.map((e, i) => <EventCard key={e.name} event={e} index={i} />)}
        </div>
      </div>
    </section>
  )
}
