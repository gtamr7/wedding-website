import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: 'FAQ · Gowtham & Nikhita',
  description: 'Answers to common questions about our wedding celebration.',
}

function FaqLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline text-gold hover:text-gold-light transition-colors"
    >
      {children}
    </a>
  )
}

const faqs = [
  {
    q: 'Is there parking at the venues?',
    a: 'Yes, at both. The Ancient Spanish Monastery has its own lot, and Miami Beach Botanical Garden has a parking garage alongside street parking. Shuttle service is still being looked into, and we’ll update this page with any new information.',
  },
  {
    q: 'When should I arrive?',
    a: 'We’d suggest flying in on Tuesday, February 16th so you have time to settle before the sangeet on Wednesday evening. Both MIA and FLL work, so fly into whichever suits you.',
  },
  {
    q: 'Is there a hotel block?',
    a: 'Yes, at the Hilton Cabana Miami Beach Resort: $269 a night for a king room or $289 for two queen beds, plus tax, with the resort fee waived and valet parking at $15 a night. Book with the link in the Travel section, or call 305-864-6261 with group code NGW. The group rate also covers extra nights before and after, while rooms last. Please book by January 1, as rooms in the block are limited.',
  },
  {
    q: 'Where can I get outfits for the events?',
    // Tracking parameters (gclid, utm_*, srsltid, gad_*, wp*) were stripped from these —
    // they came from ad clicks and would have passed those click IDs on to
    // every guest.
    a: (
      <>
        <p>
          If you&apos;re shopping for Indian attire and not sure where to start, here are a
          few places we&apos;d point you to.
        </p>

        <p className="mt-4 text-xs uppercase tracking-widest text-charcoal/45">In store</p>
        <p className="mt-1">
          At{' '}
          <FaqLink href="https://www.google.com/maps/search/?api=1&query=Global%20Mall%20Norcross%20GA">Global Mall</FaqLink>
          {' '}in Norcross:{' '}
          <FaqLink href="https://www.google.com/maps/search/?api=1&query=Ladlee%20Global%20Mall%20Norcross%20GA">Ladlee</FaqLink>,{' '}
          <FaqLink href="https://www.google.com/maps/search/?api=1&query=Rahul%27s%20Clothing%20Global%20Mall%20Norcross%20GA">Rahul&apos;s Clothing</FaqLink>
          {' '}and{' '}
          <FaqLink href="https://www.google.com/maps/search/?api=1&query=Radhika%20Collection%20Global%20Mall%20Norcross%20GA">Radhika Collection</FaqLink>.
        </p>
        <p className="mt-1">
          Also worth a visit:{' '}
          <FaqLink href="https://www.google.com/maps/search/?api=1&query=Traditional%20Vogue%20Duluth%20GA">Traditional Vogue</FaqLink>
          {' '}in Duluth and{' '}
          <FaqLink href="https://www.google.com/maps/search/?api=1&query=Mirage%20Sarees%20Decatur%20GA">Mirage Sarees</FaqLink>
          {' '}in Decatur.
        </p>

        <p className="mt-4 text-xs uppercase tracking-widest text-charcoal/45">Online</p>
        <ul className="mt-1 flex flex-wrap gap-x-2 gap-y-1">
          {[
            ['Lashkaraa', 'https://www.lashkaraa.com/'],
            ['Kynah', 'https://shopkynah.com/pages/womens'],
            ['The Saree Room', 'https://www.thesareeroom.com/en-us'],
            ['Kalista', 'https://kalistastudio.in/collections/lehenga-sets'],
            ['Aza', 'https://www.azafashions.com/en-us/wedding'],
            ['Kalki', 'https://www.kalkifashion.com/'],
            ['Mirraw', 'https://www.mirraw.com/'],
          ].map(([label, href], i, arr) => (
            <li key={href}>
              <FaqLink href={href}>{label}</FaqLink>{i < arr.length - 1 && <span className="text-charcoal/30">,</span>}
            </li>
          ))}
        </ul>

        <p className="mt-4 text-sm text-charcoal/50">
          If you order from an international shop, please allow up to 3 weeks for shipping.
        </p>
      </>
    ),
  },
]

export default function FaqPage() {
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-ivory pt-24 pb-16 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-14">
            <h1 className="font-display text-5xl sm:text-6xl text-charcoal">FAQ</h1>
            <div className="gold-divider w-24 mt-4 mx-auto" />
            <p className="text-charcoal/50 text-sm mt-4 max-w-md mx-auto">
              A few common questions, with more answers coming as details firm up.
            </p>
          </div>

          <div className="space-y-8">
            {faqs.map(({ q, a }) => (
              <div key={q} className="border-b border-olive-dark/10 pb-8 last:border-0">
                <h2 className="font-display text-2xl text-charcoal mb-2">{q}</h2>
                {/* div rather than p: some answers contain lists */}
                <div className="text-charcoal/70 leading-relaxed">{a}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
