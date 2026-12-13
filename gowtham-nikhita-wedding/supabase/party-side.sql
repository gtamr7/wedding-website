-- ============================================================
-- Guest list: whose side each party is on.
--
-- 'groom'   = Gowtham's side   (blue on the admin Guest List)
-- 'bride'   = Nikhita's side   (green)
-- 'friends' = friends          (yellow)
-- Null means not tagged yet, shown uncoloured.
--
-- Lives on guest_parties (one row per household), like table_number, so it
-- survives guests editing their RSVP.
--
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/ljibbrlsckvuqvgfhxsg/sql/new
-- ============================================================

ALTER TABLE guest_parties
  ADD COLUMN IF NOT EXISTS side TEXT
  CHECK (side IN ('groom', 'bride', 'friends'));

COMMENT ON COLUMN guest_parties.side IS
  'Whose side the party is on: groom (Gowtham), bride (Nikhita) or friends. Null means untagged.';

-- Read only through the admin API routes (service role, behind the admin
-- PIN). No anon access is granted here.
