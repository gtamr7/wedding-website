import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import QuickLinks from '@/components/QuickLinks'
import OurStory from '@/components/OurStory'
import Schedule from '@/components/Schedule'
import Travel from '@/components/Travel'
import Registry from '@/components/Registry'
import Footer from '@/components/Footer'

// The Photo Line-Up, Bets and Guestbook cards that used to close the page
// ("More to Explore") now live in the Start Here row under the hero, so the
// page lists each place once instead of twice.
export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <QuickLinks />
        <OurStory />
        <Schedule />
        <Travel />
        <Registry />
      </main>
      <Footer />
    </>
  )
}
