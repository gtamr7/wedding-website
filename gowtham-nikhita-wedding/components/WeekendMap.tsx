import { BedDouble, MapPin } from 'lucide-react'
import { SangeetIcon, DiyaIcon, CheersIcon } from '@/components/icons/EventIcons'
import { VENUES, HOTEL, venueMapUrl } from '@/lib/wedding'

// A hand-painted map of the wedding weekend: the hotel we suggest, the two
// venues, and the drive from the hotel to each event.
//
// It is drawn rather than embedded from a map provider, so it can look like a
// watercolor from the invitation suite and cost nothing to load. The coastline
// is simplified on purpose. It is accurate enough to show which side of the
// bay each place is on and roughly how far apart they are, which is all a
// guest needs before tapping "Open in Maps".
//
// Everything is placed by latitude and longitude through xy() below, so a
// shoreline or a pin can be corrected by editing a coordinate, not a pixel.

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

// ── Roads ────────────────────────────────────────────────────────────────────
// Only the roads that orient a guest: the beach road, the mainland boulevard,
// and the causeways across the bay.

const ROADS: LatLon[][] = [
  // Collins Ave, the length of the beach and over Haulover Inlet
  [[25.765, -80.1330], [25.776, -80.1310], [25.785, -80.1296], [25.796, -80.1276], [25.808, -80.1246], [25.820, -80.1227], [25.832, -80.1216], [25.844, -80.1208], [25.856, -80.1205], [25.870, -80.1207], [25.884, -80.1212], [25.900, -80.1227], [25.915, -80.1222], [25.930, -80.1213], [25.960, -80.1212]],
  // Biscayne Blvd (US 1)
  [[25.765, -80.1905], [25.785, -80.1900], [25.805, -80.1898], [25.830, -80.1865], [25.850, -80.1840], [25.865, -80.1800], [25.878, -80.1735], [25.889, -80.1650], [25.902, -80.1610], [25.918, -80.1568], [25.935, -80.1528], [25.960, -80.1490]],
  // W Dixie Hwy
  [[25.870, -80.1890], [25.890, -80.1790], [25.910, -80.1680], [25.929, -80.1578], [25.960, -80.1520]],
  // NE 163rd St and the Sunny Isles Causeway
  [[25.9285, -80.2100], [25.9285, -80.1700], [25.9290, -80.1400], [25.9300, -80.1225]],
  // 96th St and the Broad Causeway
  [[25.8890, -80.1660], [25.8880, -80.1530], [25.8865, -80.1395], [25.8848, -80.1290], [25.8845, -80.1212]],
  // 79th St Causeway
  [[25.8480, -80.2100], [25.8480, -80.1795], [25.8490, -80.1570], [25.8520, -80.1440], [25.8565, -80.1205]],
  // I-195 and the Julia Tuttle Causeway, to 41st St
  [[25.8105, -80.2100], [25.8100, -80.1860], [25.8112, -80.1400], [25.8125, -80.1225]],
  // Venetian Causeway
  [[25.7926, -80.1878], [25.7926, -80.1440]],
  // I-395 and the MacArthur Causeway
  [[25.7860, -80.2100], [25.7860, -80.1895], [25.7840, -80.1745], [25.7790, -80.1550], [25.7735, -80.1428]],
]

// ── Places ───────────────────────────────────────────────────────────────────

const HOTEL_AT: LatLon = [25.8437, -80.1206]
const MONASTERY_AT: LatLon = [25.92915, -80.15727]
const GARDEN_AT: LatLon = [25.7955, -80.1366]

/** Drives from the hotel. The lines follow the likely roads; the times are
 *  estimates for when a guest would leave for each event (see DRIVES). */
const ROUTE_TO_SANGEET: LatLon[] = [
  HOTEL_AT, [25.856, -80.1206], [25.870, -80.1207], [25.8845, -80.1212], [25.8848, -80.1290],
  [25.8865, -80.1395], [25.8880, -80.1530], [25.8890, -80.1640], [25.900, -80.1612], [25.915, -80.1575],
  [25.9265, -80.1550], [25.9286, -80.1568], MONASTERY_AT,
]
const ROUTE_TO_GARDEN: LatLon[] = [
  HOTEL_AT, [25.835, -80.1218], [25.825, -80.1228], [25.813, -80.1238], [25.803, -80.1266],
  [25.7975, -80.1298], [25.7957, -80.1322], [25.7955, -80.1348], GARDEN_AT,
]

/**
 * Distances are measured along the route lines above. Times are estimates,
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

// ── Look ─────────────────────────────────────────────────────────────────────
// A hand-painted map, like a watercolor insert tucked in with an invitation:
// soft washes for sea and land, pencil roads, script lettering, and a few
// palms. The texture comes from SVG filters, so it's still all vector and
// costs nothing to load.

const INK = '#2F3B1C'
const OLIVE = '#4A5C2F'
const SAGE = '#6B7D4A'
const GOLD = '#B8972A'
const GOLD_DEEP = '#8C7220'
const PAPER = '#FBF7EC'
const SEA = '#C6DAD2'
const SEA_DEEP = '#7FA99D'
const SEA_INK = '#4F7D71'
const SAND = '#F1E8CF'

const paperHalo = {
  stroke: PAPER,
  strokeOpacity: 0.85,
  strokeWidth: 4,
  strokeLinejoin: 'round',
  paintOrder: 'stroke',
} as const

/** A place name, hand-lettered in script. */
function PlaceLabel({ at, dx = 0, dy = 0, children, anchor = 'start', size = 15 }: {
  at: LatLon; dx?: number; dy?: number; children: string; anchor?: 'start' | 'middle' | 'end'; size?: number
}) {
  const [x, y] = xy(at)
  return (
    <text x={r1(x + dx)} y={r1(y + dy)} textAnchor={anchor} className="font-script" fontSize={size} fill={SAGE} {...paperHalo}>
      {children}
    </text>
  )
}

/** A drive's distance, lettered on a small paper tag with a gold edge. */
function RouteTag({ at, dx = 0, dy = 0, lines }: { at: LatLon; dx?: number; dy?: number; lines: [string, string] }) {
  const [x0, y0] = xy(at)
  const x = x0 + dx
  const y = y0 + dy
  const w = 74
  return (
    <g>
      <rect x={r1(x - w / 2)} y={r1(y - 15)} width={w} height={30} rx={15} fill={PAPER} stroke={GOLD} strokeWidth={1.2} filter="url(#wc-rough)" />
      <text x={r1(x)} y={r1(y - 2.5)} textAnchor="middle" className="font-sans" fontSize={11} fontWeight={600} fill={GOLD_DEEP}>{lines[0]}</text>
      <text x={r1(x)} y={r1(y + 9.5)} textAnchor="middle" className="font-sans" fontSize={9.5} fill={OLIVE}>{lines[1]}</text>
    </g>
  )
}

/** A painted pin: a dab of gold with the event icons on it. */
function EventPin({ at, children, width = 34, fill = GOLD }: { at: LatLon; children: React.ReactNode; width?: number; fill?: string }) {
  const [x, y] = xy(at)
  const h = 34
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      <rect x={-width / 2 - 2} y={-h / 2 + 1} width={width + 4} height={h} rx={h / 2} fill={INK} opacity={0.18} filter="url(#wc-soft)" />
      <rect x={-width / 2} y={-h / 2} width={width} height={h} rx={h / 2} fill={fill} stroke={PAPER} strokeWidth={2.2} filter="url(#wc-rough)" />
      {children}
    </g>
  )
}

/** A paper card for a pin's label, with a painted gold edge and a soft shadow. */
function LabelCard({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      <rect x={1} y={2.5} width={w} height={h} rx={9} fill={INK} opacity={0.2} filter="url(#wc-soft)" />
      <rect width={w} height={h} rx={9} fill={PAPER} stroke={GOLD} strokeWidth={1.2} filter="url(#wc-rough)" />
      {children}
    </g>
  )
}

/** A small painted palm. */
function Palm({ at, dx = 0, dy = 0, s = 1, flip = false }: { at: LatLon; dx?: number; dy?: number; s?: number; flip?: boolean }) {
  const [x, y] = xy(at)
  return (
    <g transform={`translate(${r1(x + dx)} ${r1(y + dy)}) scale(${flip ? -s : s} ${s})`} fill="none" strokeLinecap="round">
      <ellipse cx={0} cy={1} rx={6} ry={1.6} fill={SAGE} opacity={0.25} />
      <path d="M0 0 Q2.5 -10 -1 -21" stroke="#8A6E3A" strokeWidth={1.8} />
      <g stroke="#5F7D3E" strokeWidth={2.4}>
        <path d="M-1 -21 Q-8 -25 -14 -19" />
        <path d="M-1 -21 Q-6 -29 -13 -29" />
        <path d="M-1 -21 Q2 -30 9 -29" />
        <path d="M-1 -21 Q7 -24 13 -18" />
        <path d="M-1 -21 Q-2 -28 1 -33" />
      </g>
    </g>
  )
}

function Sailboat({ at }: { at: LatLon }) {
  const [x, y] = xy(at)
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      <path d="M-11 0 L11 0 L7.5 4.5 L-7.5 4.5 Z" fill="#9A7B45" />
      <path d="M0.5 -1 L0.5 -21 L11 -2 Z" fill={PAPER} stroke={GOLD} strokeWidth={0.9} strokeLinejoin="round" />
      <path d="M-1 -2 L-1 -15 L-8.5 -2 Z" fill={PAPER} stroke={GOLD} strokeWidth={0.9} strokeLinejoin="round" />
      <path d="M-16 8 q4 -3 8 0 t8 0 t8 0 t8 0" fill="none" stroke={SEA_INK} strokeOpacity={0.45} strokeWidth={1} strokeLinecap="round" />
    </g>
  )
}

/** Little brushstroke waves for the open sea. */
const WAVES: LatLon[] = [
  [25.932, -80.100], [25.905, -80.088], [25.880, -80.104], [25.852, -80.092],
  [25.826, -80.104], [25.803, -80.087], [25.785, -80.102],
]

function MapArt() {
  const [hx, hy] = xy(HOTEL_AT)
  const [mx, my] = xy(MONASTERY_AT)
  const [gx, gy] = xy(GARDEN_AT)
  const mile = 1.609 * PX_PER_KM
  const at = (p: LatLon) => xy(p).map(r1) as [number, number]
  const [bayX, bayY] = at([25.835, -80.1625])
  const [oceanX, oceanY] = at([25.868, -80.094])

  const land = (
    <>
      <path d={smooth(MAINLAND, true)} />
      <path d={smooth(MIAMI_BEACH, true)} />
      <path d={smooth(SUNNY_ISLES, true)} />
      <path d={smooth(NORMANDY, true)} />
      {ISLETS.map((i, k) => (
        <ellipse key={k} cx={i.cx} cy={i.cy} rx={i.rx} ry={i.ry} transform={i.tilt ? `rotate(${i.tilt} ${i.cx} ${i.cy})` : undefined} />
      ))}
    </>
  )

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto" role="img" aria-labelledby="wm-title wm-desc">
      <title id="wm-title">Map of the wedding weekend</title>
      <desc id="wm-desc">
        {`The ${HOTEL.name} is on the beach in Miami Beach. The Sangeet, at the ${VENUES.monastery.name}, is ${DRIVES.sangeet.miles} north across Biscayne Bay. The ceremony and reception, at the ${VENUES.garden.name}, are ${DRIVES.garden.miles} south in Miami Beach.`}
      </desc>
      <defs>
        {/* Wobbles an edge the way a brush or pencil would. */}
        <filter id="wc-edge" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="wc-rough" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Where paint pools at the edge of a wash. */}
        <filter id="wc-pool" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="2.4" />
        </filter>
        <filter id="wc-soft"><feGaussianBlur stdDeviation="1.6" /></filter>
        {/* Uneven pigment across a wash: soft blooms, light and dark. */}
        <filter id="wc-bloom-sea" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="2" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.31  0 0 0 0 0.49  0 0 0 0 0.44  1.4 0 0 0 -0.55" />
        </filter>
        <filter id="wc-bloom-land" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="3" seed="11" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.62  0 0 0 0 0.33  1.5 0 0 0 -0.62" />
        </filter>
        {/* Cold-press paper grain over everything. */}
        <filter id="wc-paper" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.9 -0.38" />
        </filter>
        <clipPath id="wc-land">{land}</clipPath>
      </defs>

      {/* Paper, then the sea wash */}
      <rect width={W} height={H} fill={PAPER} />
      <rect x={-6} y={-6} width={W + 12} height={H + 12} fill={SEA} filter="url(#wc-edge)" />
      <rect width={W} height={H} filter="url(#wc-bloom-sea)" opacity={0.5} />

      {/* Deeper colour in the water along every shore */}
      <g fill="none" stroke={SEA_DEEP} strokeWidth={9} strokeOpacity={0.55} filter="url(#wc-pool)">{land}</g>

      {/* Land: a sand wash, a green bloom inside it, a darker rim */}
      <g fill={SAND} filter="url(#wc-edge)">{land}</g>
      <g clipPath="url(#wc-land)">
        <rect width={W} height={H} filter="url(#wc-bloom-land)" opacity={0.55} />
      </g>
      <g fill="none" stroke="#B9A877" strokeWidth={1.4} strokeOpacity={0.55} filter="url(#wc-edge)">{land}</g>

      {/* Pencil roads */}
      <g fill="none" stroke="#7D7358" strokeOpacity={0.42} strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" filter="url(#wc-rough)">
        {ROADS.map((r, k) => <path key={k} d={smooth(r)} />)}
      </g>

      {/* Brushstroke waves and a boat on the bay */}
      <g fill="none" stroke={SEA_INK} strokeOpacity={0.4} strokeWidth={1.1} strokeLinecap="round">
        {WAVES.map((p, k) => {
          const [x, y] = at(p)
          return <path key={k} d={`M${x} ${y} q4 -3.5 8 0 t8 0 t8 0`} />
        })}
      </g>
      <Sailboat at={[25.872, -80.1585]} />

      {/* Palms by each place */}
      <Palm at={GARDEN_AT} dx={42} dy={16} s={0.85} />
      <Palm at={[25.8025, -80.1290]} dx={-4} dy={6} s={0.7} flip />

      {/* Title, in the open water top right */}
      <g className="font-script" fill={GOLD_DEEP} textAnchor="end">
        <text x={W - 14} y={38} fontSize={31}>Our Wedding</text>
        <text x={W - 14} y={70} fontSize={31}>Weekend</text>
      </g>
      <path d={`M${W - 128} 80 q30 -6 58 0 t56 -2`} fill="none" stroke={GOLD} strokeWidth={1.1} strokeLinecap="round" />
      <text x={W - 14} y={95} textAnchor="end" className="font-sans" fontSize={8.5} letterSpacing="0.22em" fill={OLIVE}>FEBRUARY 17–18, 2027</text>

      {/* Water and area names */}
      <text x={bayX} y={bayY} textAnchor="middle" className="font-script" fontSize={24} fill={SEA_INK} {...paperHalo}>Biscayne Bay</text>
      <text x={oceanX} y={oceanY} textAnchor="middle" className="font-script" fontSize={26} fill={SEA_INK}>
        <tspan x={oceanX}>Atlantic</tspan>
        <tspan x={oceanX} dy={24}>Ocean</tspan>
      </text>

      <PlaceLabel at={[25.9135, -80.1180]} dx={4}>Sunny Isles</PlaceLabel>
      <PlaceLabel at={[25.8925, -80.1180]} dx={4}>Bal Harbour</PlaceLabel>
      <PlaceLabel at={[25.8290, -80.1180]} dx={4} size={18}>Miami Beach</PlaceLabel>
      <PlaceLabel at={[25.7790, -80.1265]} dx={4}>South Beach</PlaceLabel>
      <PlaceLabel at={[25.7790, -80.1990]} size={22}>Miami</PlaceLabel>

      {/* Drives from the hotel, as a hand-drawn gold dotted line */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#wc-rough)">
        <path d={smooth(ROUTE_TO_SANGEET)} stroke={PAPER} strokeOpacity={0.75} strokeWidth={5} />
        <path d={smooth(ROUTE_TO_GARDEN)} stroke={PAPER} strokeOpacity={0.75} strokeWidth={5} />
        <path d={smooth(ROUTE_TO_SANGEET)} stroke={GOLD_DEEP} strokeWidth={2.2} strokeDasharray="5 5" />
        <path d={smooth(ROUTE_TO_GARDEN)} stroke={GOLD_DEEP} strokeWidth={2.2} strokeDasharray="5 5" />
      </g>

      <RouteTag at={[25.8975, -80.1460]} dy={-4} lines={[DRIVES.sangeet.miles, DRIVES.sangeet.time]} />
      <RouteTag at={[25.8120, -80.1115]} dx={24} lines={[DRIVES.garden.miles, DRIVES.garden.time]} />

      {/* Airports, both off the edge of the map */}
      <g className="font-sans" fill={OLIVE}>
        <g transform={`translate(10 ${at([25.8135, 0])[1]})`}>
          <path d="M0 0 L8 -5 L8 5 Z" fill={GOLD} />
          <text x={13} y={-2} fontSize={11} fontWeight={600} fill={GOLD_DEEP} {...paperHalo}>MIA</text>
          <text x={13} y={10} fontSize={9.5} {...paperHalo}>{`${DRIVES.mia.miles} · ${DRIVES.mia.time}`}</text>
        </g>
        <g transform={`translate(${at([0, -80.1527])[0] - 8} 10)`}>
          <path d="M0 0 L-5 8 L5 8 Z" fill={GOLD} />
          <text x={10} y={8} fontSize={11} fontWeight={600} fill={GOLD_DEEP} {...paperHalo}>FLL</text>
          <text x={10} y={20} fontSize={9.5} {...paperHalo}>{`${DRIVES.fll.miles} · ${DRIVES.fll.time}`}</text>
        </g>
      </g>

      {/* Compass and scale, drawn in ink */}
      <g transform={`translate(${W - 26} ${H - 64})`}>
        <path d="M0 -13 L3.6 0 L0 13 L-3.6 0 Z" fill="none" stroke={OLIVE} strokeWidth={0.9} />
        <path d="M0 -13 L3.6 0 L-3.6 0 Z" fill={GOLD} />
        <text y={-17} textAnchor="middle" className="font-script" fontSize={15} fill={OLIVE}>N</text>
      </g>
      <g transform={`translate(${r1(W - 20 - mile)} ${H - 16})`} className="font-sans">
        <path d={`M0 -4 V0 H${r1(mile)} V-4`} fill="none" stroke={OLIVE} strokeWidth={1} filter="url(#wc-rough)" />
        <text x={r1(mile / 2)} y={-7} textAnchor="middle" fontSize={8.5} letterSpacing="0.12em" fill={OLIVE}>1 MILE</text>
      </g>

      {/* Pins */}
      <EventPin at={MONASTERY_AT}>
        <g transform="translate(-9 -9)"><SangeetIcon size={18} className="text-charcoal" /></g>
      </EventPin>
      <EventPin at={GARDEN_AT} width={52}>
        <g transform="translate(-21 -9)"><DiyaIcon size={18} className="text-charcoal" /></g>
        <g transform="translate(3 -9)"><CheersIcon size={18} className="text-charcoal" /></g>
      </EventPin>
      <EventPin at={HOTEL_AT} fill={OLIVE}>
        <BedDouble x={-9} y={-9} width={18} height={18} strokeWidth={2} color={PAPER} />
      </EventPin>

      {/* Pin labels, on paper cards so they read over any wash, even on a phone */}
      <g className="font-sans">
        <LabelCard x={8} y={my - 33} w={mx - 30} h={66}>
          <text x={11} y={23} fontSize={17} fontWeight={600} fill={INK}>Sangeet</text>
          <text x={11} y={39} fontSize={10} fontWeight={600} letterSpacing="0.06em" fill={GOLD_DEEP}>WED · 6 PM</text>
          <text x={11} y={55} fontSize={10} fill={OLIVE}>{VENUES.monastery.name}</text>
        </LabelCard>

        <LabelCard x={gx - 30 - 128} y={gy - 37} w={128} h={84}>
          <text x={11} y={23} fontSize={17} fontWeight={600} fill={INK}>Ceremony &amp;</text>
          <text x={11} y={42} fontSize={17} fontWeight={600} fill={INK}>Reception</text>
          <text x={11} y={58} fontSize={10} fontWeight={600} letterSpacing="0.06em" fill={GOLD_DEEP}>THU · 8 AM &amp; 6 PM</text>
          <text x={11} y={73} fontSize={10} fill={OLIVE}>Botanical Garden</text>
        </LabelCard>

        <LabelCard x={hx + 23} y={hy - 23} w={116} h={46}>
          <text x={11} y={20} fontSize={15} fontWeight={600} fill={INK}>Hilton Cabana</text>
          <text x={11} y={36} fontSize={10} fontWeight={600} letterSpacing="0.08em" fill={GOLD_DEEP}>HOTEL NEARBY</text>
        </LabelCard>
      </g>

      {/* Paper grain, over everything */}
      <rect width={W} height={H} filter="url(#wc-paper)" opacity={0.5} pointerEvents="none" />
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
