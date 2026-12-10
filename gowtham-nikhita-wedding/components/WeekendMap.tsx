import { BedDouble, MapPin } from 'lucide-react'
import { SangeetIcon, DiyaIcon, CheersIcon } from '@/components/icons/EventIcons'
import { VENUES, HOTEL, venueMapUrl } from '@/lib/wedding'

// A map of the wedding weekend: the room-block hotel, the two venues, and the
// drive from the hotel to each event, drawn over a real street map so guests
// recognise the roads and neighbourhood names.
//
// Everything on top of the street map is placed by latitude and longitude
// through xy() below, so a pin can be corrected by editing a coordinate, not a
// pixel. The coast sketch underneath only shows while the street map loads.

type LatLon = readonly [lat: number, lon: number]

const BOUNDS = { north: 25.945, south: 25.772, west: -80.205, east: -80.075 }

// Equal scale on both axes at this latitude, so a mile is the same length
// whichever way it runs.
const KM_PER_DEG_LAT = 111.2
const KM_PER_DEG_LON = 111.32 * Math.cos((25.86 * Math.PI) / 180)
const H = 640
const W = Math.round(
  (H * (BOUNDS.east - BOUNDS.west) * KM_PER_DEG_LON) / ((BOUNDS.north - BOUNDS.south) * KM_PER_DEG_LAT),
)
const PX_PER_KM = H / ((BOUNDS.north - BOUNDS.south) * KM_PER_DEG_LAT)

function xy([lat, lon]: LatLon): [number, number] {
  return [
    ((lon - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * W,
    ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * H,
  ]
}

const r1 = (n: number) => Math.round(n * 10) / 10

/** A smooth curve through the points (Catmull-Rom as cubic Béziers), which is
 *  what makes the coast read as drawn rather than plotted. */
function smooth(points: readonly LatLon[], closed = false): string {
  const p = points.map(xy)
  const n = p.length
  const at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))])
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`
  const segments = closed ? n : n - 1
  for (let i = 0; i < segments; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`
  }
  return closed ? d + 'Z' : d
}

/** A small island as an ellipse, sized in degrees. */
function islet(center: LatLon, dLon: number, dLat: number, tilt = 0) {
  const [cx, cy] = xy(center)
  return { cx: r1(cx), cy: r1(cy), rx: r1((dLon / (BOUNDS.east - BOUNDS.west)) * W), ry: r1((dLat / (BOUNDS.north - BOUNDS.south)) * H), tilt }
}

// ── Land ─────────────────────────────────────────────────────────────────────
// Each shape runs a little past the map's edges so no seam shows at the frame.

/** The mainland: everything west of Biscayne Bay, Oleta River park included. */
const MAINLAND: LatLon[] = [
  [25.96, -80.22], [25.96, -80.1405], [25.945, -80.1395], [25.938, -80.1375], [25.931, -80.1365],
  [25.926, -80.1335], [25.921, -80.1295], [25.915, -80.1282], [25.910, -80.1305], [25.907, -80.1355],
  [25.903, -80.1425], [25.898, -80.149], [25.892, -80.1545], [25.887, -80.1590], [25.880, -80.1655],
  [25.872, -80.1710], [25.862, -80.1755], [25.850, -80.1790], [25.840, -80.1815], [25.828, -80.1825],
  [25.818, -80.1840], [25.808, -80.1860], [25.797, -80.1875], [25.787, -80.1878], [25.778, -80.1868],
  [25.765, -80.1880], [25.765, -80.22],
]

/** Miami Beach, from South Pointe up through Surfside and Bal Harbour to
 *  Haulover Inlet. West side first, south to north, then back down the beach. */
const MIAMI_BEACH: LatLon[] = [
  [25.762, -80.1395], [25.772, -80.1430], [25.780, -80.1440], [25.789, -80.1445], [25.796, -80.1440],
  [25.803, -80.1420], [25.810, -80.1400], [25.818, -80.1375], [25.826, -80.1355], [25.836, -80.1345],
  [25.844, -80.1340], [25.850, -80.1312], [25.860, -80.1292], [25.868, -80.1290], [25.876, -80.1285],
  [25.884, -80.1275], [25.892, -80.1265], [25.8985, -80.1250], [25.9002, -80.1238], [25.9002, -80.1216],
  [25.8995, -80.1213], [25.890, -80.1207], [25.878, -80.1198], [25.866, -80.1192], [25.855, -80.1191],
  [25.844, -80.1195], [25.832, -80.1203], [25.820, -80.1214], [25.808, -80.1232], [25.796, -80.1262],
  [25.785, -80.1282], [25.776, -80.1295], [25.762, -80.1315],
]

/** Haulover and Sunny Isles Beach, north of the inlet. */
const SUNNY_ISLES: LatLon[] = [
  [25.9016, -80.1252], [25.910, -80.1247], [25.920, -80.1240], [25.930, -80.1232], [25.940, -80.1236],
  [25.960, -80.1240], [25.960, -80.1196], [25.945, -80.1197], [25.935, -80.1199], [25.920, -80.1204],
  [25.910, -80.1209], [25.9016, -80.1214],
]

/** Normandy Isle, at the Miami Beach end of the 79th Street Causeway. */
const NORMANDY: LatLon[] = [
  [25.8500, -80.1462], [25.8535, -80.1466], [25.8572, -80.1435], [25.8600, -80.1380], [25.8615, -80.1318],
  [25.8590, -80.1300], [25.8530, -80.1308], [25.8490, -80.1390],
]

const ISLETS = [
  islet([25.8490, -80.1570], 0.0052, 0.0017, -4), // North Bay Village
  islet([25.8528, -80.1505], 0.0020, 0.0015), // Treasure Island
  islet([25.8762, -80.1372], 0.0030, 0.0030), // Indian Creek
  islet([25.8865, -80.1368], 0.0026, 0.0026), // Bay Harbor Islands
  islet([25.8920, -80.1345], 0.0022, 0.0028),
  islet([25.8045, -80.1468], 0.0015, 0.0011), // Sunset Islands
  islet([25.8078, -80.1462], 0.0015, 0.0011),
  islet([25.8110, -80.1453], 0.0014, 0.0011),
  islet([25.7926, -80.1505], 0.0018, 0.0011), // Venetian Islands
  islet([25.7926, -80.1555], 0.0018, 0.0011),
  islet([25.7926, -80.1605], 0.0018, 0.0011),
  islet([25.7926, -80.1655], 0.0018, 0.0011),
  islet([25.7926, -80.1702], 0.0016, 0.0011),
  islet([25.7860, -80.1745], 0.0030, 0.0032), // Watson Island
  islet([25.7800, -80.1515], 0.0016, 0.0010), // Star, Palm and Hibiscus
  islet([25.7808, -80.1585], 0.0020, 0.0010),
  islet([25.7778, -80.1585], 0.0020, 0.0009),
  islet([25.7738, -80.1720], 0.0140, 0.0022, -3), // Port of Miami
]

// ── Places ───────────────────────────────────────────────────────────────────

const HOTEL_AT: LatLon = [25.8437, -80.1206]
const MONASTERY_AT: LatLon = [25.92915, -80.15727]
const GARDEN_AT: LatLon = [25.7955, -80.1366]

/**
 * Distances are along the likely roads (Collins Ave and the Broad Causeway
 * for the Sangeet, Collins and Indian Creek for the garden). Times are estimates,
 * not quotes from a maps service, for the hour a guest would set out:
 *  - Sangeet starts 6 PM on a Wednesday, so guests leave around 5:15 into
 *    weekday rush hour on Collins, the causeway and Biscayne Blvd.
 *  - The garden is a short run down the beach; Gowtham set it at 10–15 min
 *    for both the 8 AM ceremony and the 6 PM reception.
 */
const DRIVES = {
  sangeet: { miles: '8.5 mi', time: '30–40 min' },
  garden: { miles: '4 mi', time: '10–15 min' },
  mia: { miles: '13 mi', time: '25–35 min' },
  fll: { miles: '25 mi', time: '35–50 min' },
} as const

// ── Street map tiles ─────────────────────────────────────────────────────────
// CARTO's Voyager street map, from OpenStreetMap data. The tiles load in the
// guest's browser straight from CARTO's CDN; nothing is stored on our side.
// Each tile is placed by its corner coordinates through xy(), so the pins and
// lines drawn on top line up with the streets underneath.

const TILE_ZOOM = 12
const TILE_URL = (x: number, y: number) =>
  `https://${'abcd'[(x + y) % 4]}.basemaps.cartocdn.com/rastertiles/voyager/${TILE_ZOOM}/${x}/${y}@2x.png`

const n = 2 ** TILE_ZOOM
const lonToTile = (lon: number) => ((lon + 180) / 360) * n
const latToTile = (lat: number) => {
  const r = (lat * Math.PI) / 180
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n
}
const tileToLon = (x: number) => (x / n) * 360 - 180
const tileToLat = (y: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI

const TILES = (() => {
  const tiles: { key: string; href: string; x: number; y: number; w: number; h: number }[] = []
  for (let tx = Math.floor(lonToTile(BOUNDS.west)); tx <= Math.floor(lonToTile(BOUNDS.east)); tx++) {
    for (let ty = Math.floor(latToTile(BOUNDS.north)); ty <= Math.floor(latToTile(BOUNDS.south)); ty++) {
      const [x0, y0] = xy([tileToLat(ty), tileToLon(tx)])
      const [x1, y1] = xy([tileToLat(ty + 1), tileToLon(tx + 1)])
      // A hair of overlap so no seam shows between neighbours.
      tiles.push({ key: `${tx}-${ty}`, href: TILE_URL(tx, ty), x: r1(x0), y: r1(y0), w: r1(x1 - x0 + 0.6), h: r1(y1 - y0 + 0.6) })
    }
  }
  return tiles
})()

// ── Drawing ──────────────────────────────────────────────────────────────────

const OLIVE = '#4A5C2F'
const OLIVE_INK = '#2F3B1C'
const GOLD = '#B8972A'
const GOLD_DEEP = '#8C7220'
const IVORY = '#FDFCF8'

/** A gentle arc from the hotel to a venue. It shows which way to head, not the
 *  turn-by-turn route, so it never pretends to follow a particular street. */
function arc(from: LatLon, to: LatLon, bend: number) {
  const [x0, y0] = xy(from)
  const [x1, y1] = xy(to)
  const mx = (x0 + x1) / 2
  const my = (y0 + y1) / 2
  const len = Math.hypot(x1 - x0, y1 - y0)
  // Control point off the midpoint, at right angles to the chord.
  const cx = mx + ((y1 - y0) / len) * bend
  const cy = my - ((x1 - x0) / len) * bend
  return {
    d: `M${r1(x0)} ${r1(y0)} Q${r1(cx)} ${r1(cy)} ${r1(x1)} ${r1(y1)}`,
    // The curve's own midpoint, for its distance tag.
    mid: [r1(0.25 * x0 + 0.5 * cx + 0.25 * x1), r1(0.25 * y0 + 0.5 * cy + 0.25 * y1)] as const,
  }
}

const TO_SANGEET = arc(HOTEL_AT, MONASTERY_AT, 46)
const TO_GARDEN = arc(HOTEL_AT, GARDEN_AT, -26)

/** An ivory label card, like a place card at a table. */
function Card({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      <rect width={w} height={h} rx={8} fill={IVORY} fillOpacity={0.96} stroke={GOLD} strokeOpacity={0.55} strokeWidth={0.8} filter="url(#wm-shadow-soft)" />
      {children}
    </g>
  )
}

/** A drive's distance tag, centred on a point. */
function RouteTag({ at, lines }: { at: readonly [number, number]; lines: [string, string] }) {
  const [x, y] = at
  const w = 78
  return (
    <g filter="url(#wm-shadow-soft)">
      <rect x={r1(x - w / 2)} y={r1(y - 15)} width={w} height={30} rx={15} fill={OLIVE} stroke={IVORY} strokeWidth={1.2} />
      <text x={r1(x)} y={r1(y - 2.5)} textAnchor="middle" className="font-sans" fontSize={11} fontWeight={600} fill="#D4B84A">{lines[0]}</text>
      <text x={r1(x)} y={r1(y + 9.5)} textAnchor="middle" className="font-sans" fontSize={9.5} fill={IVORY}>{lines[1]}</text>
    </g>
  )
}

/** Gold capsule with the event icons, ringed in ivory so it lifts off the map. */
function EventPin({ at, children, width = 32 }: { at: LatLon; children: React.ReactNode; width?: number }) {
  const [x, y] = xy(at)
  const h = 32
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      <rect x={-width / 2} y={-h / 2} width={width} height={h} rx={h / 2} fill={GOLD} stroke={IVORY} strokeWidth={2} filter="url(#wm-shadow)" />
      {children}
    </g>
  )
}

function MapArt() {
  const [hx, hy] = xy(HOTEL_AT)
  const [mx, my] = xy(MONASTERY_AT)
  const [gx, gy] = xy(GARDEN_AT)
  const mile = 1.609 * PX_PER_KM
  const at = (p: LatLon) => xy(p).map(r1) as [number, number]

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto" role="img" aria-labelledby="wm-title wm-desc">
      <title id="wm-title">Map of the wedding weekend</title>
      <desc id="wm-desc">
        {`The ${HOTEL.name} is on the beach in Miami Beach. The Sangeet, at the ${VENUES.monastery.name}, is ${DRIVES.sangeet.miles} north across Biscayne Bay. The ceremony and reception, at the ${VENUES.garden.name}, are ${DRIVES.garden.miles} south in Miami Beach.`}
      </desc>
      <defs>
        {/* Softens the stock street map toward the site's warm ivory and sage. */}
        <filter id="wm-tint" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0.6" />
          <feColorMatrix type="matrix" values="0.95 0 0 0 0.04  0 0.96 0 0 0.04  0 0 0.84 0 0.04  0 0 0 1 0" />
        </filter>
        <filter id="wm-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#000" floodOpacity="0.35" />
        </filter>
        <filter id="wm-shadow-soft" x="-20%" y="-40%" width="140%" height="180%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#000" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* While the tiles load (or if they can't), a plain sketch of the coast
          stands in, so the pins never float on a blank card. */}
      <rect width={W} height={H} fill="#DCE3DA" />
      <g fill="#F4F1E6">
        <path d={smooth(MAINLAND, true)} />
        <path d={smooth(MIAMI_BEACH, true)} />
        <path d={smooth(SUNNY_ISLES, true)} />
        <path d={smooth(NORMANDY, true)} />
        {ISLETS.map((i, k) => (
          <ellipse key={k} cx={i.cx} cy={i.cy} rx={i.rx} ry={i.ry} transform={i.tilt ? `rotate(${i.tilt} ${i.cx} ${i.cy})` : undefined} />
        ))}
      </g>

      {/* The street map */}
      <g filter="url(#wm-tint)">
        {TILES.map(t => (
          <image key={t.key} href={t.href} x={t.x} y={t.y} width={t.w} height={t.h} preserveAspectRatio="none" />
        ))}
      </g>
      {/* A whisper of olive over the whole map, to settle it into the page. */}
      <rect width={W} height={H} fill={OLIVE} fillOpacity={0.06} />

      {/* Drives from the hotel */}
      <g fill="none" strokeLinecap="round">
        <path d={TO_SANGEET.d} stroke={IVORY} strokeOpacity={0.95} strokeWidth={6.5} />
        <path d={TO_GARDEN.d} stroke={IVORY} strokeOpacity={0.95} strokeWidth={6.5} />
        <path d={TO_SANGEET.d} stroke={OLIVE} strokeWidth={2.8} strokeDasharray="1 6.5" />
        <path d={TO_GARDEN.d} stroke={OLIVE} strokeWidth={2.8} strokeDasharray="1 6.5" />
      </g>
      <RouteTag at={TO_SANGEET.mid} lines={[DRIVES.sangeet.miles, DRIVES.sangeet.time]} />
      <RouteTag at={TO_GARDEN.mid} lines={[DRIVES.garden.miles, DRIVES.garden.time]} />

      {/* Title card, over the open ocean top right */}
      <Card x={W - 150} y={12} w={138} h={84}>
        <text x={69} y={32} textAnchor="middle" className="font-script" fontSize={25} fill={GOLD_DEEP}>Our Wedding</text>
        <text x={69} y={58} textAnchor="middle" className="font-script" fontSize={25} fill={GOLD_DEEP}>Weekend</text>
        <text x={69} y={74} textAnchor="middle" className="font-sans" fontSize={8.5} letterSpacing="0.2em" fill={OLIVE}>FEB 17–18, 2027</text>
      </Card>

      {/* Airports, both off the edge of the map */}
      <g className="font-sans">
        <Card x={8} y={at([25.8135, 0])[1] - 17} w={92} h={34}>
          <path d="M8 17 L15 12.5 L15 21.5 Z" fill={GOLD} />
          <text x={21} y={15} fontSize={11} fontWeight={600} fill={GOLD_DEEP}>MIA</text>
          <text x={21} y={27} fontSize={9} fill={OLIVE_INK}>{`${DRIVES.mia.miles} · ${DRIVES.mia.time}`}</text>
        </Card>
        <Card x={at([0, -80.1527])[0] - 12} y={6} w={92} h={34}>
          <path d="M12 7 L7.5 14 L16.5 14 Z" fill={GOLD} />
          <text x={24} y={15} fontSize={11} fontWeight={600} fill={GOLD_DEEP}>FLL</text>
          <text x={24} y={27} fontSize={9} fill={OLIVE_INK}>{`${DRIVES.fll.miles} · ${DRIVES.fll.time}`}</text>
        </Card>
      </g>

      {/* Pins */}
      <EventPin at={MONASTERY_AT}>
        <g transform="translate(-9 -9)"><SangeetIcon size={18} className="text-charcoal" /></g>
      </EventPin>
      <EventPin at={GARDEN_AT} width={50}>
        <g transform="translate(-20 -9)"><DiyaIcon size={18} className="text-charcoal" /></g>
        <g transform="translate(2 -9)"><CheersIcon size={18} className="text-charcoal" /></g>
      </EventPin>
      <g transform={`translate(${r1(hx)} ${r1(hy)})`}>
        <circle r={17} fill={OLIVE} stroke={IVORY} strokeWidth={2.5} filter="url(#wm-shadow)" />
        <BedDouble x={-9} y={-9} width={18} height={18} strokeWidth={2} color={IVORY} />
      </g>

      {/* Pin labels, on cards so they read over any street */}
      <g className="font-sans">
        <Card x={8} y={my - 31} w={mx - 32} h={62}>
          <text x={12} y={23} className="font-display" fontSize={20} fill={OLIVE_INK}>Sangeet</text>
          <text x={12} y={38} fontSize={9} fontWeight={600} letterSpacing="0.08em" fill={GOLD_DEEP}>WED · 6 PM</text>
          <text x={12} y={52} fontSize={9.5} fill={OLIVE}>{VENUES.monastery.name}</text>
        </Card>

        <Card x={gx + 32} y={gy - 30} w={118} h={60}>
          <text x={11} y={21} className="font-display" fontSize={17} fill={OLIVE_INK}>Ceremony &amp;</text>
          <text x={11} y={38} className="font-display" fontSize={17} fill={OLIVE_INK}>Reception</text>
          <text x={11} y={52} fontSize={8.5} fontWeight={600} letterSpacing="0.06em" fill={GOLD_DEEP}>THU · 8 AM &amp; 6 PM</text>
        </Card>

        <Card x={hx + 24} y={hy - 20} w={104} h={40}>
          <text x={11} y={18} fontSize={12.5} fontWeight={600} fill={OLIVE_INK}>Hilton Cabana</text>
          <text x={11} y={31} fontSize={8.5} fontWeight={600} letterSpacing="0.1em" fill={GOLD_DEEP}>OUR HOTEL</text>
        </Card>
      </g>

      {/* Scale, and the credit the map's makers ask for */}
      <g transform={`translate(${r1(W - 18 - mile)} ${H - 14})`} className="font-sans">
        <rect x={-6} y={-19} width={r1(mile + 12)} height={25} rx={4} fill={IVORY} fillOpacity={0.85} />
        <path d={`M0 -4 V0 H${r1(mile)} V-4`} fill="none" stroke={OLIVE} strokeWidth={1.1} />
        <text x={r1(mile / 2)} y={-7} textAnchor="middle" fontSize={8.5} letterSpacing="0.1em" fill={OLIVE}>1 MILE</text>
      </g>
      <g className="font-sans" fontSize={7.5} fill={OLIVE_INK} fillOpacity={0.8}>
        <rect x={0} y={H - 15} width={176} height={15} fill={IVORY} fillOpacity={0.8} />
        <text x={5} y={H - 4.5}>
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
          {' '}
          <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">© CARTO</a>
        </text>
      </g>
    </svg>
  )
}

export default function WeekendMap() {
  return (
    <div>
      <h3 className="font-display text-2xl text-ivory mb-1">The Weekend at a Glance</h3>
      <div className="gold-divider w-12 mb-6" />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] gap-10 lg:gap-14 items-start">
      <Itinerary />
      {/* Full-bleed on phones: every pixel of width goes to legibility. */}
      <figure className="-mx-6 sm:mx-0 sm:rounded-2xl overflow-hidden border-y sm:border border-gold/60 shadow-xl order-first lg:order-last">
        <MapArt />
      </figure>
      </div>
    </div>
  )
}

/**
 * The weekend in the order a guest lives it: each event with the drive from
 * the hotel. Reads top to bottom as a timeline, so the
 * map beside it is the picture and this is the plan.
 */
function Itinerary() {
  type Stop = { icon: React.ReactNode; time: string; title: string; place: string; map: string; drive?: string }
  const days: { day: string; stops: Stop[] }[] = [
    {
      day: 'Wednesday, Feb 17',
      stops: [{
        icon: <SangeetIcon size={18} />,
        time: '6 PM', title: 'Sangeet', place: VENUES.monastery.name, map: venueMapUrl('monastery'),
        drive: `${DRIVES.sangeet.time} from the hotel at that hour · ${DRIVES.sangeet.miles}`,
      }],
    },
    {
      day: 'Thursday, Feb 18',
      stops: [
        {
          icon: <DiyaIcon size={18} />,
          time: '8 AM', title: 'Ceremony', place: VENUES.garden.name, map: venueMapUrl('garden'),
          drive: `${DRIVES.garden.time} from the hotel · ${DRIVES.garden.miles}`,
        },
        {
          icon: <CheersIcon size={18} />,
          time: '6 PM', title: 'Reception', place: `Back at the ${VENUES.garden.name}`, map: venueMapUrl('garden'),
          drive: `${DRIVES.garden.time} from the hotel`,
        },
      ],
    },
  ]

  return (
    <div>
      <ol className="relative">
        {/* The thread that ties the weekend together */}
        <span className="absolute left-5 top-3 bottom-3 w-px bg-gradient-to-b from-gold/60 via-gold/30 to-gold/10" aria-hidden="true" />
        {days.map(d => (
          <li key={d.day} className="relative mb-7 last:mb-0">
            <p className="pl-14 text-[10px] uppercase tracking-widest text-gold mb-3">{d.day}</p>
            <ul className="space-y-5">
              {d.stops.map(s => (
                <li key={s.title} className="flex items-start gap-4">
                  <span
                    className="relative z-10 shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 bg-gold border-ivory text-charcoal"
                    aria-hidden="true"
                  >
                    {s.icon}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-ivory leading-snug">
                      <span className="font-display text-xl">{s.title}</span>
                      <span className="text-sm text-gold-light font-medium"> · {s.time}</span>
                    </p>
                    <p className="text-ivory/60 text-sm">{s.place}</p>
                    {s.drive && <p className="text-sm text-ivory/85 mt-1">{s.drive}</p>}
                    <a href={s.map} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-ivory/50 hover:text-gold transition-colors mt-1">
                      <MapPin size={11} className="shrink-0" />Open in Maps
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <p className="mt-7 text-xs text-ivory/40 leading-relaxed">
        Drive times are our estimates with normal traffic for when you&apos;d be leaving. Allow a few
        extra minutes to park, and check your maps app on the day.
      </p>
    </div>
  )
}
