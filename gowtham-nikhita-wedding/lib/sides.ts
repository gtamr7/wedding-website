// Whose side a party is on, stored in guest_parties.side.
// Admin-only: shown on the RSVP dashboard, never to guests.

export const PARTY_SIDES = ['groom', 'bride', 'friends'] as const
export type PartySide = (typeof PARTY_SIDES)[number]

export function asPartySide(value: unknown): PartySide | null {
  return PARTY_SIDES.includes(value as PartySide) ? (value as PartySide) : null
}

// Full class strings so Tailwind keeps them in the build.
export const SIDE_STYLE: Record<PartySide, { label: string; row: string; dot: string; chip: string; chipOn: string }> = {
  groom: {
    label: "Gowtham's side",
    row: 'bg-blue-50 border-l-4 border-l-blue-400',
    dot: 'bg-blue-400',
    chip: 'border-blue-200 text-blue-700 bg-white hover:border-blue-400',
    chipOn: 'border-blue-500 bg-blue-500 text-white',
  },
  bride: {
    label: "Nikhita's side",
    row: 'bg-green-50 border-l-4 border-l-green-500',
    dot: 'bg-green-500',
    chip: 'border-green-200 text-green-700 bg-white hover:border-green-400',
    chipOn: 'border-green-600 bg-green-600 text-white',
  },
  friends: {
    label: 'Friends',
    row: 'bg-yellow-50 border-l-4 border-l-yellow-400',
    dot: 'bg-yellow-400',
    chip: 'border-yellow-300 text-yellow-800 bg-white hover:border-yellow-500',
    chipOn: 'border-yellow-400 bg-yellow-400 text-charcoal',
  },
}
