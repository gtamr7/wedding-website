import type { PartySide } from './sides'

export interface PhotoGroup {
  index: number;
  name: string;
  description: string;
  members?: string[];
}

export interface PhotoOrderState {
  id: string;
  current_index: number;
  completed_groups: number[];
  updated_at: string;
}

export interface Bet {
  id: string;
  category: 'over_under' | 'prop';
  question: string;
  option_a: string;
  option_b: string;
  option_a_line: number;
  option_b_line: number;
  result: 'a' | 'b' | null;
  active: boolean;
  sort_order: number;
}

export interface BetPick {
  id: string;
  bet_id: string;
  guest_name: string;
  pick: 'a' | 'b';
  created_at: string;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  photo_url?: string | null;
  visible: boolean;
  created_at: string;
}

export interface BetWithPicks extends Bet {
  picks_a: number;
  picks_b: number;
  user_pick?: 'a' | 'b';
}

export interface LeaderboardEntry {
  guest_name: string;
  correct: number;
  total: number;
  title: string;
}

export interface RsvpPartyMember {
  firstName: string;
  lastName: string;
}

/** One guest within a submission (from rsvp_responses) */
export interface RsvpGuest {
  id: string;
  name: string;
  attending: boolean;
  sangeet: boolean;
  wedding: boolean;
  reception: boolean;
  dietary: string | null;
}

/** One submission (grouped by submission_id from rsvp_responses) */
export interface RsvpSubmission {
  id: string;            // submission_id — used as the deletion key
  submitted_at: string;
  submitted_by: string;
  contact_email: string | null;
  contact_phone: string | null;
  needs_hotel: boolean;
  notes: string | null;
  guests: RsvpGuest[];
  /** Guests where attending=true */
  attending_count: number;
  /** guest_parties.id of the household, when known */
  party_id: string | null;
  /** Whose side the party is on (guest_parties.side); null when untagged */
  side: PartySide | null;
}

/** One household as the seating chart sees it, from /api/admin/seating */
export interface SeatingParty {
  /** guest_parties.id — stable across RSVP edits, unlike submission_id */
  id: string;
  guest_name: string;
  party_size: number;
  party_members: RsvpPartyMember[];
  sangeet: boolean;
  wedding: boolean;
  reception: boolean;
  dietary_restrictions: string | null;
  table_number: number | null;
}

/** @deprecated use RsvpSubmission */
export interface RsvpEntry {
  id: string;
  guest_name: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  party_size: number;
  party_members: RsvpPartyMember[];
  sangeet: boolean;
  wedding: boolean;
  reception: boolean;
  dietary_restrictions: string | null;
  needs_hotel: boolean;
  notes: string | null;
  created_at: string;
  table_number: number | null;
}
