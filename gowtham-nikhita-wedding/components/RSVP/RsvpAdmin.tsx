'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, BarChart2, List, Mail, Inbox, Users, BedDouble, Utensils, Camera, RefreshCw } from 'lucide-react'
import { SangeetIcon, DiyaIcon, CheersIcon } from '@/components/icons/EventIcons'
import type { RsvpSubmission, GuestbookEntry } from '@/lib/types'
import type { NotRsvpedParty } from '@/lib/firstWaveRecipients'
import { PARTY_SIDES, SIDE_STYLE, type PartySide } from '@/lib/sides'

type AuthState = 'loading' | 'locked' | 'unlocked'
type SortKey = 'submitted_by' | 'submitted_at' | 'attending_count'
type SortDir = 'asc' | 'desc'
type SideFilter = PartySide | 'untagged' | null
type NameCorrection = { id: string; currentName: string; suggestedName: string; requestedAt: string | null }

function PinEntry({ onUnlock }: { onUnlock: (pin: string) => void }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, type: 'rsvp' }),
      })
      if (res.ok) {
        sessionStorage.setItem('rsvpAdminAuth', pin)
        onUnlock(pin)
      } else {
        setError('Incorrect PIN.')
        setPin('')
      }
    } catch {
      setError('Connection error.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xs mx-auto text-center py-16">
      <div className="flex justify-center mb-4"><Lock size={36} strokeWidth={2.5} className="text-charcoal/30" /></div>
      <h2 className="font-display text-3xl text-charcoal mb-6">RSVP Admin</h2>
      <form onSubmit={submit} className="space-y-4">
        <input
          type="password"
          inputMode="numeric"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          placeholder="••••"
          className="w-full text-center text-3xl tracking-widest text-charcoal border-2 border-olive-light rounded-xl py-4 bg-white focus:border-gold focus:outline-none transition-colors"
          autoFocus
        />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={!pin || loading}
          className="w-full bg-olive-dark text-white py-3 rounded-xl font-medium disabled:opacity-40 hover:bg-olive-mid transition-colors"
        >
          {loading ? 'Verifying…' : 'Unlock'}
        </button>
      </form>
    </div>
  )
}

function EventBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-charcoal/70">{label}</span>
        <span className="font-medium text-charcoal">{count} <span className="text-charcoal/40 font-normal">guests · {pct}%</span></span>
      </div>
      <div className="h-2 bg-olive-light rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </div>
  )
}

// "Vegetarian", "veg", "vegan", and typos like "Vegetaraian". Not anything
// with more to it ("Vegetarian. Allergy to garbanzo"). Vegans are counted
// with vegetarians, at Gowtham's request.
function isPlainVegetarian(note: string) {
  const n = note.trim().replace(/[.!]+$/, '').toLowerCase()
  return /^veg[a-z]*$/.test(n)
}

// "None", "N/A", "No restrictions" and similar
function isNoRestriction(note: string) {
  const n = note.trim().replace(/[.!]+$/, '').toLowerCase()
  return /^(none|nil|n\/?a|no|nope|-+|no restrictions?|no dietary restrictions?)$/.test(n)
}

// Groups for the dietary box. An allergy wins over non-veg, since it's the
// one that can hurt someone. Anything else (like Jain) goes under Other.
type DietaryGroup = 'allergy' | 'nonveg' | 'other'
function dietaryGroup(note: string): DietaryGroup {
  const n = note.toLowerCase()
  if (/allerg|intoleran|celiac|gluten|lactose|can.?t (eat|ingest|have)/.test(n)) return 'allergy'
  if (/non.?veg|chicken|chicketarian|meat|fish|seafood|pescatarian|egg|mutton|beef|pork|eat (lots|everything|anything)/.test(n)) return 'nonveg'
  return 'other'
}
const DIETARY_GROUPS: { key: DietaryGroup; label: string; dot: string }[] = [
  { key: 'allergy', label: 'Allergies', dot: 'bg-red-400' },
  { key: 'nonveg', label: 'Non-veg', dot: 'bg-gold' },
  { key: 'other', label: 'Other', dot: 'bg-olive-mid' },
]

function ExpandableNotes({ notes }: { notes: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button onClick={() => setOpen(v => !v)} className="text-xs text-gold hover:text-gold-light transition-colors">
        {open ? 'hide note ▲' : 'see note ▼'}
      </button>
      <AnimatePresence>
        {open && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-xs text-charcoal/50 mt-1 italic leading-relaxed overflow-hidden"
          >
            {notes}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function RsvpAdmin() {
  const [auth, setAuth] = useState<AuthState>('loading')
  const [adminPin, setAdminPin] = useState('')
  const [submissions, setSubmissions] = useState<RsvpSubmission[]>([])
  const [search, setSearch] = useState('')
  const [hotelOnly, setHotelOnly] = useState(false)
  const [sideFilter, setSideFilter] = useState<SideFilter>(null)
  const [sortKey, setSortKey] = useState<SortKey>('submitted_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'table' | 'guestbook'>('overview')
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>([])
  const [gbLoading, setGbLoading] = useState(false)
  const [corrections, setCorrections] = useState<NameCorrection[]>([])
  const [correctionError, setCorrectionError] = useState('')
  const [correctionBusy, setCorrectionBusy] = useState<string | null>(null)
  const [notRsvped, setNotRsvped] = useState<{ totalParties: number; parties: NotRsvpedParty[] } | null>(null)
  const [notRsvpedError, setNotRsvpedError] = useState('')

  useEffect(() => {
    const stored = sessionStorage.getItem('rsvpAdminAuth')
    if (stored) { setAdminPin(stored); setAuth('unlocked') }
    else setAuth('locked')
  }, [])

  useEffect(() => {
    if (auth === 'unlocked' && adminPin) { fetchRsvps(); fetchCorrections(); fetchNotRsvped() }
  }, [auth, adminPin])

  useEffect(() => {
    if (auth === 'unlocked' && adminPin && activeTab === 'guestbook') fetchGuestbook()
  }, [auth, adminPin, activeTab])

  const fetchRsvps = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/rsvps', { headers: { 'x-admin-pin': adminPin } })
      if (!res.ok) throw new Error('Failed')
      setSubmissions(await res.json())
    } catch {
      console.error('Failed to fetch RSVPs')
    } finally {
      setLoading(false)
    }
  }

  const fetchNotRsvped = async () => {
    try {
      const res = await fetch('/api/admin/not-rsvped', { headers: { 'x-admin-pin': adminPin } })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Failed')
      setNotRsvped(await res.json())
      setNotRsvpedError('')
    } catch (e) {
      setNotRsvpedError(e instanceof Error ? e.message : 'Failed')
    }
  }

  const fetchCorrections = async () => {
    try {
      const res = await fetch('/api/admin/name-corrections', { headers: { 'x-admin-pin': adminPin } })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Failed')
      setCorrections(await res.json())
      setCorrectionError('')
    } catch (e) {
      // Most likely supabase/guest-name-corrections.sql has not been run yet
      setCorrectionError(e instanceof Error ? e.message : 'Failed')
    }
  }

  const resolveCorrection = async (id: string, action: 'approve' | 'dismiss') => {
    setCorrectionBusy(id)
    try {
      const res = await fetch('/api/admin/name-corrections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': adminPin },
        body: JSON.stringify({ id, action }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Failed')
      setCorrections(prev => prev.filter(c => c.id !== id))
      // Approving renames the guest on their saved RSVP too
      if (action === 'approve') fetchRsvps()
    } catch (e) {
      setCorrectionError(e instanceof Error ? e.message : 'Failed')
    } finally {
      setCorrectionBusy(null)
    }
  }

  const fetchGuestbook = async () => {
    setGbLoading(true)
    try {
      const res = await fetch('/api/admin/guestbook', { headers: { 'x-admin-pin': adminPin } })
      if (res.ok) setGuestbook(await res.json())
    } finally {
      setGbLoading(false)
    }
  }

  const deleteGuestbookEntry = async (id: string) => {
    setGuestbook(prev => prev.filter(e => e.id !== id))
    try {
      await fetch('/api/admin/guestbook', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': adminPin },
        body: JSON.stringify({ id }),
      })
    } catch { fetchGuestbook() }
  }

  const deleteSubmission = async (id: string) => {
    if (!confirm('Delete this RSVP submission?')) return
    try {
      await fetch('/api/admin/rsvps', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': adminPin },
        body: JSON.stringify({ id }),
      })
      setSubmissions(prev => prev.filter(s => s.id !== id))
    } catch { /* silent */ }
  }

  // Excel export. A CSV cannot carry column widths, borders or fills, so this
  // builds a real workbook. ExcelJS is imported on click rather than at module
  // scope — it is large and nobody should download it just to open this page.
  const [exporting, setExporting] = useState(false)

  const exportXlsx = async () => {
    setExporting(true)
    try {
      const ExcelJS = (await import('exceljs')).default
      const wb = new ExcelJS.Workbook()
      const ws = wb.addWorksheet('RSVPs', {
        views: [{ state: 'frozen', ySplit: 1 }],
      })

      const OLIVE = 'FF4A5C2F'
      const IVORY = 'FFFDFCF8'
      const CHARCOAL = 'FF1C1C1A'
      const GRID = 'FFDDDDD5'

      ws.columns = [
        { header: 'Party',              key: 'party',     width: 26 },
        { header: 'Side',               key: 'side',      width: 14 },
        { header: 'Total',              key: 'total',     width: 8 },
        { header: 'Hotel',              key: 'hotel',     width: 8 },
        { header: 'Phone',              key: 'phone',     width: 16 },
        { header: 'Guest',              key: 'guest',     width: 30 },
        { header: 'Coming',             key: 'coming',    width: 9 },
        { header: 'Sangeet\nFeb 17',    key: 'sangeet',   width: 11 },
        { header: 'Ceremony\nFeb 18',   key: 'ceremony',  width: 11 },
        { header: 'Reception\nFeb 18',  key: 'reception', width: 11 },
        { header: 'Dietary',            key: 'dietary',   width: 30 },
        { header: 'Notes',              key: 'notes',     width: 50 },
      ]

      const head = ws.getRow(1)
      head.height = 34
      head.font = { bold: true, color: { argb: IVORY }, size: 11 }
      head.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
      head.eachCell(c => {
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: OLIVE } }
      })
      ws.getCell('A1').alignment = { vertical: 'middle', horizontal: 'left' }
      ws.getCell('F1').alignment = { vertical: 'middle', horizontal: 'left' }

      const ordered = [...submissions].sort((a, b) =>
        a.submitted_by.localeCompare(b.submitted_by)
      )

      // Party-level columns are merged down the household's rows. Grouping is
      // shown by structure rather than a fill, since a coloured row reads as
      // though the colour means something.
      const MERGED = ['party', 'side', 'total', 'hotel', 'phone', 'notes'] as const

      for (const s of ordered) {
        const guests = [...s.guests].sort((a, b) => {
          if (a.name === s.submitted_by) return -1
          if (b.name === s.submitted_by) return 1
          return a.name.localeCompare(b.name)
        })

        const startRow = ws.rowCount + 1

        guests.forEach((g, i) => {
          const first = i === 0
          const row = ws.addRow({
            party:     first ? s.submitted_by : '',
            side:      first && s.side ? SIDE_STYLE[s.side].label : '',
            total:     first ? s.guests.filter(x => x.attending).length : '',
            hotel:     first ? (s.needs_hotel ? 'Yes' : 'No') : '',
            phone:     first ? (s.contact_phone ?? '') : '',
            guest:     g.name,
            coming:    g.attending ? 'Yes' : 'No',
            sangeet:   g.attending && g.sangeet ? '●' : '',
            ceremony:  g.attending && g.wedding ? '●' : '',
            reception: g.attending && g.reception ? '●' : '',
            dietary:   g.attending ? (g.dietary ?? '') : '',
            notes:     first ? (s.notes ?? '') : '',
          })
          row.height = 20
          row.alignment = { vertical: 'middle' }

          row.eachCell({ includeEmpty: true }, c => {
            c.border = {
              top:    { style: 'hair', color: { argb: GRID } },
              bottom: { style: 'hair', color: { argb: GRID } },
              left:   { style: 'hair', color: { argb: GRID } },
              right:  { style: 'hair', color: { argb: GRID } },
            }
          })

          for (const k of ['total', 'hotel', 'coming', 'sangeet', 'ceremony', 'reception']) {
            row.getCell(k).alignment = { vertical: 'middle', horizontal: 'center' }
          }
          for (const k of ['sangeet', 'ceremony', 'reception']) {
            row.getCell(k).font = { color: { argb: OLIVE }, size: 12 }
          }
          if (!g.attending) {
            row.getCell('guest').font = { color: { argb: 'FF999999' }, strike: true }
            row.getCell('coming').font = { color: { argb: 'FFB00020' }, bold: true }
          }
          row.getCell('notes').alignment = { vertical: 'top', wrapText: true }
          row.getCell('dietary').alignment = { vertical: 'middle', wrapText: true }
        })

        const endRow = ws.rowCount

        for (const key of MERGED) {
          const col = ws.getColumn(key).number
          if (endRow > startRow) ws.mergeCells(startRow, col, endRow, col)
          const cell = ws.getCell(startRow, col)
          cell.alignment = key === 'notes'
            ? { vertical: 'middle', horizontal: 'left', wrapText: true }
            : { vertical: 'middle', horizontal: key === 'party' || key === 'side' ? 'left' : 'center' }
        }
        ws.getCell(startRow, 1).font = { bold: true, color: { argb: CHARCOAL }, size: 11 }

        // Olive rule separating one household from the next
        for (let c = 1; c <= 12; c++) {
          const cell = ws.getRow(startRow).getCell(c)
          cell.border = { ...cell.border, top: { style: 'medium', color: { argb: OLIVE } } }
        }
      }

      const buf = await wb.xlsx.writeBuffer()
      const url = URL.createObjectURL(
        new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      )
      const a = Object.assign(document.createElement('a'), {
        href: url,
        download: `rsvps-${new Date().toISOString().slice(0, 10)}.xlsx`,
      })
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  const stats = useMemo(() => {
    const allGuests = submissions.flatMap(s => s.guests.filter(g => g.attending))
    return {
      totalSubmissions: submissions.length,
      totalGuests: allGuests.length,
      sangeet: allGuests.filter(g => g.sangeet).length,
      wedding: allGuests.filter(g => g.wedding).length,
      reception: allGuests.filter(g => g.reception).length,
      hotel: submissions.filter(s => s.needs_hotel).length,
      // What the caterer needs: allergies and non-veg. Plain vegetarians are
      // counted, not listed. A blank or "none" answer counts as non-veg. Every
      // answer is still saved, shown in the Guest List tab and exported.
      dietary: allGuests
        .filter(g => !(g.dietary && isPlainVegetarian(g.dietary)))
        .map(g => {
          const note = g.dietary?.trim() ?? ''
          const blank = !note || isNoRestriction(note)
          return { name: g.name, note: blank ? '' : note, group: blank ? 'nonveg' as const : dietaryGroup(note) }
        }),
      vegetarianCount: allGuests.filter(g => g.dietary && isPlainVegetarian(g.dietary)).length,
    }
  }, [submissions])

  const filtered = useMemo(() => {
    let list = submissions
    if (hotelOnly) list = list.filter(s => s.needs_hotel)
    if (sideFilter === 'untagged') list = list.filter(s => !s.side)
    else if (sideFilter) list = list.filter(s => s.side === sideFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(s =>
        s.submitted_by.toLowerCase().includes(q) ||
        (s.contact_email ?? '').toLowerCase().includes(q) ||
        s.guests.some(g => g.name.toLowerCase().includes(q))
      )
    }
    return [...list].sort((a, b) => {
      let cmp = 0
      if (sortKey === 'submitted_by') cmp = a.submitted_by.localeCompare(b.submitted_by)
      else if (sortKey === 'attending_count') cmp = a.attending_count - b.attending_count
      else cmp = new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime()
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [submissions, search, sortKey, sortDir, hotelOnly, sideFilter])

  // Per side: parties (RSVP submissions) and the guests in them who are coming.
  // comingParties counts only parties with at least one guest coming.
  const sideCounts = useMemo(() => {
    const blank = () => ({ parties: 0, comingParties: 0, guests: 0 })
    const counts = { groom: blank(), bride: blank(), friends: blank(), untagged: blank() }
    for (const s of submissions) {
      const c = counts[s.side ?? 'untagged']
      c.parties++
      c.guests += s.attending_count
      if (s.attending_count > 0) c.comingParties++
    }
    return counts
  }, [submissions])

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const SortIcon = ({ k }: { k: SortKey }) =>
    <span className="ml-1 text-charcoal/30">{sortKey !== k ? '↕' : sortDir === 'asc' ? '↑' : '↓'}</span>

  if (auth === 'loading') return null
  if (auth === 'locked') return <PinEntry onUnlock={pin => { setAdminPin(pin); setAuth('unlocked') }} />

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl text-charcoal">RSVP Dashboard</h1>
          <p className="text-charcoal/40 text-sm mt-1">{stats.totalSubmissions} submissions · {stats.totalGuests} attending guests</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { fetchRsvps(); fetchCorrections(); fetchNotRsvped() }} className="text-sm text-charcoal/50 hover:text-charcoal border border-olive-light rounded-xl px-4 py-2 transition-colors">
            ↻ Refresh
          </button>
          <button onClick={() => void exportXlsx()} disabled={!submissions.length || exporting} className="bg-gold text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-gold-light transition-colors disabled:opacity-40">
            {exporting ? 'Building…' : 'Export Excel'}
          </button>
        </div>
      </div>

      {/* Spelling fixes guests suggested while RSVPing. Shown above the tabs
          so a pending one is seen whichever tab is open. */}
      {(corrections.length > 0 || correctionError) && (
        <div className="bg-white border-2 border-gold/50 rounded-xl p-5 mb-8">
          <h2 className="font-display text-xl text-charcoal">Name corrections</h2>
          <p className="text-xs text-charcoal/45 mt-1 mb-4">
            Approving renames the guest on the list, which also changes the name they look themselves up with, and on any RSVP they have already sent.
          </p>
          {correctionError && (
            <p className="text-xs text-red-500 mb-3">
              Couldn&apos;t load or update corrections: {correctionError}. If this is new, run supabase/guest-name-corrections.sql in the Supabase SQL editor.
            </p>
          )}
          <div className="space-y-2">
            {corrections.map(c => (
              <div key={c.id} className="flex items-center gap-3 flex-wrap text-sm border border-olive-light rounded-lg px-4 py-3">
                <span className="text-charcoal/45 line-through">{c.currentName}</span>
                <span className="text-charcoal/30">→</span>
                <span className="font-medium text-charcoal">{c.suggestedName}</span>
                <div className="ml-auto flex gap-2">
                  <button onClick={() => void resolveCorrection(c.id, 'approve')} disabled={correctionBusy === c.id}
                    className="px-3 py-1.5 rounded-lg bg-olive-dark text-white text-xs font-medium hover:bg-olive-mid transition-colors disabled:opacity-40">
                    Approve
                  </button>
                  <button onClick={() => void resolveCorrection(c.id, 'dismiss')} disabled={correctionBusy === c.id}
                    className="px-3 py-1.5 rounded-lg border border-olive-light text-charcoal/50 text-xs hover:border-olive-mid transition-colors disabled:opacity-40">
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-olive-light/40 rounded-xl p-1 mb-8 w-fit">
        {(['overview', 'table', 'guestbook'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-white text-charcoal shadow-sm' : 'text-charcoal/50 hover:text-charcoal'}`}
          >
            {tab === 'overview' ? <><BarChart2 size={14} className="inline mr-1.5 -mt-0.5" />Overview</> : tab === 'table' ? <><List size={14} className="inline mr-1.5 -mt-0.5" />Guest List</> : <><Mail size={14} className="inline mr-1.5 -mt-0.5" />Guestbook</>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-charcoal/30">Loading…</div>
      ) : submissions.length === 0 ? (
        <div className="text-center py-20 text-charcoal/30">
          <p className="font-display text-2xl mb-2">No RSVPs yet</p>
          <p className="text-sm">Responses will appear here as guests submit.</p>
        </div>
      ) : activeTab === 'overview' ? (
        <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Submissions', value: stats.totalSubmissions, Icon: Inbox },
              { label: 'Total attending', value: stats.totalGuests, Icon: Users },
              { label: 'Need hotel', value: stats.hotel, Icon: BedDouble },
              { label: 'Dietary notes', value: stats.dietary.filter(d => d.note).length, Icon: Utensils },
            ].map(s => (
              <div key={s.label} className="bg-white border-2 border-olive-light rounded-xl p-5 text-center">
                <div className="flex justify-center mb-1"><s.Icon size={22} className="text-charcoal/40" /></div>
                <div className="font-display text-4xl text-charcoal">{s.value}</div>
                <div className="text-xs uppercase tracking-widest text-charcoal/40 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="bg-white border-2 border-olive-light rounded-xl p-6">
            <h2 className="font-display text-xl text-charcoal mb-5">Guests by Side</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {PARTY_SIDES.map(side => {
                const st = SIDE_STYLE[side]
                const c = sideCounts[side]
                return (
                  <div key={side} className={`rounded-xl p-4 ${st.row}`}>
                    <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-charcoal/60">
                      <span className={`w-2.5 h-2.5 rounded-full ${st.dot}`} />
                      {st.label}
                    </div>
                    <div className="font-display text-4xl text-charcoal mt-2">{c.guests}</div>
                    <div className="text-xs text-charcoal/50 mt-1">guests coming · {c.comingParties} {c.comingParties === 1 ? 'party' : 'parties'}</div>
                  </div>
                )
              })}
            </div>
            {sideCounts.untagged.guests > 0 && (
              <p className="text-xs text-charcoal/50 mt-4">{sideCounts.untagged.guests} more guests coming aren't tagged with a side yet.</p>
            )}
          </div>

          <div className="bg-white border-2 border-olive-light rounded-xl p-6">
            <h2 className="font-display text-xl text-charcoal mb-5">Event Attendance</h2>
            <div className="space-y-4">
              <EventBar label="Sangeet · Feb 17" count={stats.sangeet} total={stats.totalGuests} color="bg-olive-mid" />
              <EventBar label="Ceremony (Kalyaanam) · Feb 18 Morning" count={stats.wedding} total={stats.totalGuests} color="bg-gold" />
              <EventBar label="Reception · Feb 18 Evening" count={stats.reception} total={stats.totalGuests} color="bg-olive-dark" />
            </div>
          </div>

          {(stats.dietary.length > 0 || stats.vegetarianCount > 0) && (
            <div className="bg-white border-2 border-olive-light rounded-xl p-6">
              <h2 className="font-display text-xl text-charcoal">Dietary Restrictions</h2>
              <p className="text-xs text-charcoal/45 mt-1 mb-4">
                {`${stats.vegetarianCount} guests are vegetarian or vegan and aren't listed here; they're in the Guest List tab and the Excel export.`}
              </p>
              <div className="space-y-5">
                {DIETARY_GROUPS.map(grp => {
                  const rows = stats.dietary.filter(d => d.group === grp.key).sort((a, b) => Number(!!b.note) - Number(!!a.note))
                  if (!rows.length) return null
                  return (
                    <div key={grp.key}>
                      <h3 className="flex items-center gap-2 text-xs uppercase tracking-widest text-charcoal/60 font-medium mb-2 pb-1.5 border-b border-olive-light/60">
                        <span className={`w-2 h-2 rounded-full ${grp.dot}`} />
                        {grp.label}
                        <span className="text-charcoal/35 normal-case tracking-normal font-normal">{rows.length}</span>
                      </h3>
                      <div className="space-y-2">
                        {rows.map((d, i) => (
                          <div key={i} className="flex items-baseline gap-3 text-sm">
                            <span className="font-medium text-charcoal w-40 shrink-0 truncate">{d.name}</span>
                            <span className="text-charcoal/50">{d.note || <span className="italic text-charcoal/30">No restrictions</span>}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="bg-white border-2 border-olive-light rounded-xl p-6">
            <h2 className="font-display text-xl text-charcoal mb-4">Recent Submissions</h2>
            <div className="space-y-3">
              {submissions.slice(0, 5).map(s => (
                <div key={s.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium text-charcoal">{s.submitted_by}</span>
                    <span className="text-charcoal/40 ml-2">{s.attending_count} attending</span>
                  </div>
                  <span className="text-charcoal/30 text-xs">{new Date(s.submitted_at).toLocaleDateString()}</span>
                </div>
              ))}
              {submissions.length > 5 && (
                <button onClick={() => setActiveTab('table')} className="text-xs text-gold hover:text-gold-light transition-colors">
                  View all {submissions.length} submissions →
                </button>
              )}
            </div>
          </div>

          {/* First-wave invitees (from Zola's delivery report) with no reply yet */}
          {(notRsvped || notRsvpedError) && (
            <div className="bg-white border-2 border-olive-light rounded-xl p-6">
              <h2 className="font-display text-xl text-charcoal">Haven&apos;t RSVPed yet</h2>
              {notRsvpedError ? (
                <p className="text-xs text-red-500 mt-2">Couldn&apos;t load this list: {notRsvpedError}</p>
              ) : notRsvped && (
                <>
                  <p className="text-xs text-charcoal/45 mt-1 mb-4">
                    {`From the first-wave invitations sent through Zola. ${notRsvped.parties.filter(p => !p.partlyReplied).length} of ${notRsvped.totalParties} parties haven't replied, ${notRsvped.parties.reduce((n, p) => n + p.missing.length, 0)} people in all.`}
                  </p>
                  {notRsvped.parties.length === 0 ? (
                    <p className="text-sm text-charcoal/50">Everyone has replied.</p>
                  ) : (
                    <div data-lenis-prevent className="divide-y divide-olive-light/60 sm:max-h-[32rem] sm:overflow-y-auto sm:overscroll-contain sm:pr-1">
                      {notRsvped.parties.map(p => (
                        <div key={p.partyId} className="py-2.5 text-sm">
                          <div className="flex items-center gap-2 flex-wrap">
                            {p.side && <span className={`w-2.5 h-2.5 rounded-full ${SIDE_STYLE[p.side].dot}`} title={SIDE_STYLE[p.side].label} />}
                            <span className="font-medium text-charcoal">{p.partyName}</span>
                            {p.partlyReplied && (
                              <span className="text-[10px] uppercase tracking-wider bg-gold/15 text-gold rounded px-1.5 py-0.5">Replied, missing some</span>
                            )}
                            {p.onHold && (
                              <span className="text-[10px] uppercase tracking-wider bg-red-50 text-red-500 rounded px-1.5 py-0.5">On hold, can&apos;t RSVP</span>
                            )}
                          </div>
                          <p className="text-charcoal/50 text-xs mt-0.5">{p.missing.join(', ')}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </motion.div>
      ) : activeTab === 'guestbook' ? (
        <motion.div key="guestbook" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-charcoal/50">{guestbook.length} entries</p>
            <button onClick={fetchGuestbook} className="text-sm text-charcoal/50 hover:text-charcoal border border-olive-light rounded-xl px-4 py-2 transition-colors">
              <RefreshCw size={13} className="inline mr-1.5" />Refresh
            </button>
          </div>
          {gbLoading ? (
            <div className="text-center py-20 text-charcoal/30">Loading…</div>
          ) : guestbook.length === 0 ? (
            <div className="text-center py-20 text-charcoal/30 font-display text-2xl ">No entries yet</div>
          ) : (
            <div className="space-y-3">
              {guestbook.map(entry => (
                <div key={entry.id} className="flex items-start gap-4 bg-white border-2 border-olive-light rounded-xl px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-3">
                      <p className="font-medium text-charcoal">{entry.name}</p>
                      <p className="text-xs text-charcoal/30">{new Date(entry.created_at).toLocaleDateString()}</p>
                      {!entry.visible && <span className="text-xs text-red-400 border border-red-200 rounded-full px-2">hidden</span>}
                    </div>
                    <p className="text-sm text-charcoal/60 mt-1 leading-relaxed">{entry.message}</p>
                    {entry.photo_url && (
                      <a href={entry.photo_url} target="_blank" rel="noopener noreferrer" className="text-xs text-gold hover:text-gold-light mt-1 inline-flex items-center gap-1"><Camera size={11} />View photo</a>
                    )}
                  </div>
                  <button
                    onClick={() => deleteGuestbookEntry(entry.id)}
                    className="shrink-0 w-9 h-9 flex items-center justify-center rounded-lg text-red-300 hover:text-white hover:bg-red-400 transition-all border border-red-200 hover:border-red-400"
                    title="Delete"
                  >✕</button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or email…"
              className="flex-1 border-2 border-olive-light rounded-xl px-4 py-3 text-charcoal bg-white focus:border-gold focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setHotelOnly(v => !v)}
              aria-pressed={hotelOnly}
              className={`shrink-0 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-colors inline-flex items-center gap-2
                ${hotelOnly
                  ? 'border-olive-dark bg-olive-dark text-white'
                  : 'border-olive-light bg-white text-charcoal/60 hover:border-olive-mid'}`}
            >
              <BedDouble size={15} />
              Needs hotel ({stats.hotel})
            </button>
          </div>

          {/* Side legend; each chip also filters the list to that side */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {PARTY_SIDES.map(side => {
              const st = SIDE_STYLE[side]
              const on = sideFilter === side
              return (
                <button
                  key={side}
                  type="button"
                  onClick={() => setSideFilter(on ? null : side)}
                  aria-pressed={on}
                  className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-xs font-medium transition-colors ${on ? st.chipOn : st.chip}`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${on ? 'bg-white/80' : st.dot}`} />
                  {st.label} · {sideCounts[side].guests} guests
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setSideFilter(sideFilter === 'untagged' ? null : 'untagged')}
              aria-pressed={sideFilter === 'untagged'}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-xs font-medium transition-colors ${sideFilter === 'untagged' ? 'border-charcoal/60 bg-charcoal/70 text-white' : 'border-olive-light bg-white text-charcoal/50 hover:border-olive-mid'}`}
            >
              <span className="w-2.5 h-2.5 rounded-full border border-charcoal/30 bg-white" />
              Not tagged ({sideCounts.untagged.parties})
            </button>
          </div>

          {hotelOnly && (
            <p className="text-xs text-charcoal/50 mb-3">
              Showing only parties that need a room: {filtered.length} of {submissions.length}.
            </p>
          )}

          <div className="overflow-x-auto rounded-xl border-2 border-olive-light">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-olive-light/50 text-left">
                  <th className="px-4 py-3 text-xs uppercase tracking-widest text-charcoal/60 cursor-pointer" onClick={() => toggleSort('submitted_by')}>
                    Submitted By <SortIcon k="submitted_by" />
                  </th>
                  <th className="px-4 py-3 text-xs uppercase tracking-widest text-charcoal/60 hidden sm:table-cell">Email</th>
                  <th className="px-4 py-3 text-xs uppercase tracking-widest text-charcoal/60 cursor-pointer text-center" onClick={() => toggleSort('attending_count')}>
                    Count <SortIcon k="attending_count" />
                  </th>
                  <th className="px-4 py-3 text-xs uppercase tracking-widest text-charcoal/60">Guests & Events</th>
                  <th className="px-4 py-3 text-xs uppercase tracking-widest text-charcoal/60 text-center">Hotel</th>
                  <th className="px-4 py-3 text-xs uppercase tracking-widest text-charcoal/60 hidden lg:table-cell cursor-pointer" onClick={() => toggleSort('submitted_at')}>
                    Submitted <SortIcon k="submitted_at" />
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-charcoal/30">No results.</td></tr>
                ) : filtered.map(s => (
                  <tr key={s.id} className={`border-t border-olive-light/50 transition-colors align-top ${s.side ? SIDE_STYLE[s.side].row : 'border-l-4 border-l-transparent hover:bg-olive-light/20'}`}>
                    <td className="px-4 py-3">
                      <span className="font-medium text-charcoal">{s.submitted_by}</span>
                      {s.notes && <div className="mt-1"><ExpandableNotes notes={s.notes} /></div>}
                    </td>
                    <td className="px-4 py-3 text-charcoal/50 hidden sm:table-cell">{s.contact_email ?? '–'}</td>
                    <td className="px-4 py-3 text-center text-charcoal">{s.attending_count}</td>
                    <td className="px-4 py-3">
                      <div className="space-y-1.5">
                        {s.guests.map(g => (
                          <div key={g.id} className="text-xs">
                            <span className={`font-medium ${g.attending ? 'text-charcoal' : 'text-charcoal/30 line-through'}`}>{g.name}</span>
                            {g.attending && (
                              <span className="ml-2 space-x-1">
                                {g.sangeet && <SangeetIcon size={11} className="text-olive-mid" />}
                                {g.wedding && <DiyaIcon size={11} className="text-gold" />}
                                {g.reception && <CheersIcon size={11} className="text-charcoal/60" />}
                              </span>
                            )}
                            {g.dietary && <span className="ml-2 text-charcoal/40 italic">({g.dietary})</span>}
                          </div>
                        ))}
                      </div>
                    </td>
                    {/* Needs an explicit colour: the inherited one is ivory, which
                        is the page background, so this column rendered invisible. */}
                    <td className="px-4 py-3 text-center">
                      {s.needs_hotel
                        ? <span className="inline-flex items-center gap-1 text-charcoal font-medium"><BedDouble size={13} className="text-gold" />Yes</span>
                        : <span className="text-charcoal/25">–</span>}
                    </td>
                    <td className="px-4 py-3 text-charcoal/30 text-xs hidden lg:table-cell">
                      {new Date(s.submitted_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => deleteSubmission(s.id)} className="text-red-300 hover:text-red-500 transition-colors text-xs" title="Delete">✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}
