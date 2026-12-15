import Link from 'next/link'
import { Mail, CalendarDays, Plane, CircleHelp, ListChecks, Camera, TrendingUp, PenLine, type LucideIcon } from 'lucide-react'

// The first thing under the hero. Guests were asking questions the site
// already answers, because the answers sat below a long story and the
// "More to Explore" cards sat at the very bottom. This puts every place a
// guest needs one scroll from the top, and is now the only such list on the
// page (the bottom cards were folded in here). Section links scroll with
// Lenis (SmoothScroll.tsx catches same-page "/#..." links).
const links: { href: string; Icon: LucideIcon; label: string; hint: string }[] = [
  { href: '/rsvp', Icon: Mail, label: 'RSVP', hint: 'Let us know if you can come' },
  { href: '/#schedule', Icon: CalendarDays, label: 'Events', hint: 'Times, places, dress code' },
  { href: '/#travel', Icon: Plane, label: 'Travel & Hotel', hint: 'Airports and our room block' },
  { href: '/faq', Icon: CircleHelp, label: 'FAQ', hint: 'Answers to common questions' },
  { href: '/checklist', Icon: ListChecks, label: 'My Checklist', hint: 'What you still need to do' },
  { href: '/photos', Icon: Camera, label: 'Photo Line-Up', hint: 'When your group is up' },
  { href: '/bets', Icon: TrendingUp, label: 'The Bets', hint: 'Over/unders on the big day' },
  { href: '/guestbook', Icon: PenLine, label: 'Guestbook', hint: 'Leave us a note' },
]

export default function QuickLinks() {
  return (
    <section aria-label="Start here" className="px-6 pt-4 pb-6 lg:pb-10">
      <div className="max-w-5xl mx-auto">
        <p className="text-xs tracking-widest uppercase text-gold text-center mb-5">Start Here</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {links.map(({ href, Icon, label, hint }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col items-center text-center rounded-xl border border-gold/25 bg-black/15 px-3 py-4 hover:border-gold/60 hover:bg-black/25 transition-colors"
            >
              <Icon size={20} strokeWidth={2} className="text-gold mb-2" aria-hidden="true" />
              <span className="text-sm font-medium text-ivory group-hover:text-gold transition-colors">{label}</span>
              <span className="text-[11px] text-ivory/55 mt-0.5 leading-snug">{hint}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
