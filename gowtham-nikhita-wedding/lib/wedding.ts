// Single source of truth for where and when the wedding is.
//
// The venue moved away from the original Sarasota booking in August 2026.
// Before this file existed the venue was hardcoded in 28 places across 7 files
// and the dates in 27 more, so changing either meant hunting through the whole
// codebase. Everything that names a venue or the dates should read from here.
//
// The wedding now runs across TWO venues, which is why this file exposes a
// VENUES map rather than the single VENUE object it started with: the sangeet
// is in North Miami Beach and the ceremony and reception share a second site in
// Miami Beach. Anything that wants "the location" in a decorative sense — hero,
// footer, timeline — still gets one umbrella string from venueShort(); anything
// a guest actually navigates by has to name the specific venue.

import type { SupabaseClient } from '@supabase/supabase-js'

/** A place an event happens. `street` onwards feed calendar invites and maps. */
type Venue = {
  name: string
  street: string
  city: string
  state: string
  postalCode: string
}

export const VENUES = {
  /** Sangeet, Feb 17. Roughly 25 minutes north of the garden. */
  monastery: {
    name: 'Ancient Spanish Monastery',
    street: '16711 W Dixie Hwy',
    city: 'North Miami Beach',
    state: 'FL',
    postalCode: '33160',
  },
  /** Ceremony and reception, Feb 18 — both events share this one site. */
  garden: {
    name: 'Miami Beach Botanical Garden',
    street: '2000 Convention Center Dr',
    city: 'Miami Beach',
    state: 'FL',
    postalCode: '33139',
  },
} as const satisfies Record<string, Venue>

export type VenueKey = keyof typeof VENUES

/**
 * The guest room block, signed Dec 3, 2026. Rates, perks and the cancellation
 * window are from the signed Hilton agreement; the booking link and group code
 * are from the hotel's group coordinator. The hotel's own cut-off is Jan 26,
 * 2027, but guests are asked to book by Jan 1 so the block fills while rooms
 * are still there.
 */
export const HOTEL = {
  name: 'Hilton Cabana Miami Beach Resort',
  address: '6261 Collins Ave, Miami Beach, FL 33140',
  mapUrl: 'https://maps.google.com/?q=' + encodeURIComponent('Hilton Cabana Miami Beach Resort, 6261 Collins Ave, Miami Beach, FL 33140'),
  bookingUrl: 'https://www.hilton.com/en/attend-my-event/miambhf-ngw-4b848644-5b66-453d-a964-80339ce44a97/',
  groupCode: 'NGW',
  phone: '1-800-445-8667',
  phoneTel: '+18004458667',
  bookBy: 'January 1, 2027',
  helpPhone: '(678) 499-7520',
  helpTel: '+16784997520',
  rates: [
    { room: '1 king bed', rate: '$269' },
    { room: '2 double beds', rate: '$289' },
  ],
  perks: [
    'Resort fee waived (normally $35 a night)',
    'Valet parking for $15 a night (normally $54)',
    'Group rate for extra nights before and after the wedding, like arriving Tuesday, Feb 16, while rooms last',
    'Early check-in on Wednesday, Feb 17 requested for our group (not guaranteed, but the hotel will try their best to accommodate). Please call the hotel the day before your check-in to ask',
    'Arriving before your room is ready? The front desk should be able to hold your bags',
    'Beach access with 2 chairs and 2 towels per room',
    'Complimentary bike rental (2 hours) and paddleboard use (1 hour)',
    'Free Wi-Fi, fitness center access and double Hilton Honors points',
  ],
} as const

/**
 * Flip to true once the venues are public. While false the site names no venue
 * at all and the Travel section stays a placeholder — a stale venue is worse
 * than none, because guests book flights and hotels against it.
 */
export const VENUE_ANNOUNCED = true

/** The umbrella city, used where a specific venue would be noise. Both venues
 *  sit inside greater Miami; neither city name covers the other, so the region
 *  is what the decorative slots get. */
export const REGION = { city: 'Miami', state: 'FL' } as const

/** Shown wherever a venue would normally appear, while it is still unknown */
export const VENUE_TBA = 'Venue to be announced'

/**
 * Closes the RSVP form entirely.
 *
 * Every party is also flagged `on_hold` in the database, which stops the API
 * accepting a submission. This flag is the front of that: it replaces the
 * lookup form with a notice, so nobody types their name only to be told to
 * come back later. Set to true to close it again, and remember the database
 * flags are separate: reopening means clearing on_hold as well.
 *
 * Reopened 2026-09-22 with all 135 parties unheld. Meera Ramesh and Dhruv
 * Patel were held a little longer at Gowtham's request and released the
 * same day.
 */
export const RSVP_PAUSED = false

/**
 * The first wave of invitations (every party on the list before the second
 * wave, `guest_parties.wave = 1`) has to reply by November 10th. After this,
 * those parties can no longer submit and are asked to call Gowtham instead.
 * End of the 10th Pacific (3 AM Eastern on the 11th), already the 11th in India.
 */
export const WAVE_1_RSVP_CLOSE = new Date('2026-11-10T23:59:59-08:00')

/** Whether a party in this wave can no longer submit an RSVP. */
export function rsvpClosedForWave(wave: number, now = new Date()): boolean {
  return wave === 1 && now >= WAVE_1_RSVP_CLOSE
}

/**
 * Reads a party's hold flag and wave. Until supabase/rsvp-waves.sql has run,
 * the wave column does not exist; every party then is a first-wave party, so
 * that is what the fallback reports.
 */
export async function partyRsvpStatus(supabase: SupabaseClient, partyId: string): Promise<{ onHold: boolean; wave: number }> {
  const withWave = await supabase.from('guest_parties').select('on_hold, wave').eq('id', partyId).maybeSingle()
  if (!withWave.error) {
    return { onHold: !!withWave.data?.on_hold, wave: withWave.data?.wave ?? 1 }
  }
  const { data } = await supabase.from('guest_parties').select('on_hold').eq('id', partyId).maybeSingle()
  return { onHold: !!data?.on_hold, wave: 1 }
}

/** "Miami, FL" — the region alone. */
export function cityShort(): string {
  return [REGION.city, REGION.state].filter(Boolean).join(', ')
}

/** The location line for decorative use — hero, footer, timeline. Deliberately
 *  the region and not a venue: two of them would not fit and one would mislead. */
export function venueShort(): string {
  return cityShort() || VENUE_TBA
}

/** The venue's own name, for the schedule card a guest is reading to find out
 *  where to go. Falls back to the region while the venues are unannounced. */
export function venueName(key: VenueKey): string {
  if (!VENUE_ANNOUNCED) return VENUE_TBA
  return VENUES[key].name
}

/** Name plus city — enough to orient someone scanning the schedule, without
 *  the full postal address cluttering the card. */
export function venueLine(key: VenueKey): string {
  if (!VENUE_ANNOUNCED) return `${cityShort()} · ${VENUE_TBA}`
  const v = VENUES[key]
  return `${v.name} · ${v.city}, ${v.state}`
}

/** Full postal address for calendar invites and map links. Empty while
 *  unannounced, which is deliberate: a calendar entry with a stale address is
 *  worse than one with none, because it silently lives on in someone's phone. */
export function venueAddress(key: VenueKey): string {
  if (!VENUE_ANNOUNCED) return ''
  const v = VENUES[key]
  return [v.name, v.street, `${v.city}, ${v.state} ${v.postalCode}`].filter(Boolean).join(', ')
}

/** Google Maps search link for a venue. */
export function venueMapUrl(key: VenueKey): string {
  return `https://maps.google.com/?q=${encodeURIComponent(venueAddress(key) || cityShort())}`
}

export const DATES = {
  /** Display strings — change these if the dates move */
  range: 'February 17–18, 2027',
  rangeShort: 'Feb 17–18, 2027',
  sangeet: { date: 'Feb 17', day: 'Wednesday' },
  ceremony: { date: 'Feb 18', day: 'Thursday Morning' },
  reception: { date: 'Feb 18', day: 'Thursday Evening' },
} as const
