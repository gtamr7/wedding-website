import { BedDouble, MapPin, Plane } from 'lucide-react'
import { SangeetIcon, DiyaIcon, CheersIcon } from '@/components/icons/EventIcons'
import { VENUES, HOTEL, venueMapUrl } from '@/lib/wedding'

// An illustrated map of the wedding weekend: the room-block hotel, the two
// venues, and the drive from the hotel to each event.
//
// It is drawn by hand rather than embedded from a map provider, so it can wear
// the site's own olive and gold instead of a stock street map, and so it costs
// nothing to load. The coastline is simplified on purpose. It is accurate
// enough to show which side of the bay each place is on and roughly how far
// apart they are, which is all a guest needs before tapping "Open in Maps".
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
 * not quotes from a maps service: the free-flowing drive at in-town speeds,
 * then padded for the traffic usual at the hour a guest would set out.
 *  - Sangeet starts 6 PM on a Wednesday, so guests leave around 5:15 into
 *    weekday rush hour on Collins, the causeway and Biscayne Blvd.
 *  - The ceremony starts 8 AM; southbound on the beach at 7:30 is light.
 *  - The reception starts 6 PM; 5:30 on a weekday is the beach's busiest.
 */
const DRIVES = {
  sangeet: { miles: 'about 8.5 miles', time: '30–40 min', leave: 'around 5:15 PM' },
  ceremony: { miles: 'about 4 miles', time: '15–20 min', leave: 'around 7:30 AM' },
  reception: { miles: 'about 4 miles', time: '20–25 min', leave: 'around 5:30 PM' },
  mia: { miles: 'about 13 miles', time: '25–35 min' },
  fll: { miles: 'about 25 miles', time: '35–50 min' },
} as const

// ── Colours ──────────────────────────────────────────────────────────────────
// The site's olive and gold, with the water a shade deeper than the page.

const WATER = '#2E3B1C'
const LAND = '#5C6F3D'
const HALO = 'rgba(30, 38, 18, 0.9)'
const GOLD = '#D4B84A'

const haloText = {
  stroke: HALO,
  strokeWidth: 3.5,
  strokeLinejoin: 'round',
  paintOrder: 'stroke',
} as const

function PlaceLabel({ at, dx = 0, dy = 0, children, anchor = 'start', size = 9.5 }: {
  at: LatLon; dx?: number; dy?: number; children: string; anchor?: 'start' | 'middle' | 'end'; size?: number
}) {
  const [x, y] = xy(at)
  return (
    <text
      x={r1(x + dx)} y={r1(y + dy)} textAnchor={anchor}
      className="font-sans uppercase" fontSize={size} letterSpacing="0.12em" fill="rgba(253,252,248,0.62)"
      {...haloText}
    >
      {children}
    </text>
  )
}

/** A route's distance tag, centred on a point. */
function RouteTag({ at, dx = 0, dy = 0, lines }: { at: LatLon; dx?: number; dy?: number; lines: [string, string] }) {
  const [x0, y0] = xy(at)
  const x = x0 + dx
  const y = y0 + dy
  const w = 86
  return (
    <g>
      <rect x={r1(x - w / 2)} y={r1(y - 15)} width={w} height={30} rx={8} fill="#1C1C1A" fillOpacity={0.88} stroke={GOLD} strokeOpacity={0.7} strokeWidth={1} />
      <text x={r1(x)} y={r1(y - 2.5)} textAnchor="middle" className="font-sans" fontSize={11} fontWeight={600} fill={GOLD}>{lines[0]}</text>
      <text x={r1(x)} y={r1(y + 9.5)} textAnchor="middle" className="font-sans" fontSize={9.5} fill="rgba(253,252,248,0.8)">{lines[1]}</text>
    </g>
  )
}

/** Gold disc with an event icon, ringed in ivory so it lifts off the map. */
function EventPin({ at, children, width = 32 }: { at: LatLon; children: React.ReactNode; width?: number }) {
  const [x, y] = xy(at)
  const h = 32
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      <rect x={-width / 2} y={-h / 2} width={width} height={h} rx={h / 2} fill="#B8972A" stroke="#FDFCF8" strokeWidth={2} filter="url(#wm-shadow)" />
      {children}
    </g>
  )
}

export default function WeekendMap() {
  const [hx, hy] = xy(HOTEL_AT)
  const [mx, my] = xy(MONASTERY_AT)
  const [gx, gy] = xy(GARDEN_AT)
  const mile = 1.609 * PX_PER_KM

  return (
    <div>
      <h3 className="font-display text-2xl text-ivory mb-1">The Weekend at a Glance</h3>
      <div className="gold-divider w-12 mb-5" />

      <div className="grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
        {/* Full-bleed on phones: every pixel of width goes to legibility. */}
        <figure className="-mx-6 sm:mx-0 sm:rounded-2xl overflow-hidden border-y sm:border border-gold/30 shadow-xl">
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto" role="img" aria-labelledby="wm-title wm-desc">
            <title id="wm-title">Map of the wedding weekend</title>
            <desc id="wm-desc">
              {`The ${HOTEL.name} sits on the beach in Miami Beach. The Sangeet, at the ${VENUES.monastery.name}, is ${DRIVES.sangeet.miles} north across Biscayne Bay. The ceremony and reception, at the ${VENUES.garden.name}, are ${DRIVES.ceremony.miles} south in Miami Beach.`}
            </desc>
            <defs>
              <pattern id="wm-waves" width="14" height="9" patternUnits="userSpaceOnUse">
                <path d="M0 6 Q3.5 3.5 7 6 T14 6" fill="none" stroke="#FDFCF8" strokeOpacity={0.05} strokeWidth={0.8} />
              </pattern>
              <filter id="wm-shadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#000" floodOpacity="0.45" />
              </filter>
            </defs>

            {/* Water */}
            <rect width={W} height={H} fill={WATER} />
            <rect width={W} height={H} fill="url(#wm-waves)" />

            {/* Land, with a fine gilded coastline */}
            <g fill={LAND} stroke={GOLD} strokeOpacity={0.4} strokeWidth={0.9} strokeLinejoin="round">
              <path d={smooth(MAINLAND, true)} />
              <path d={smooth(MIAMI_BEACH, true)} />
              <path d={smooth(SUNNY_ISLES, true)} />
              <path d={smooth(NORMANDY, true)} />
              {ISLETS.map((i, k) => (
                <ellipse key={k} cx={i.cx} cy={i.cy} rx={i.rx} ry={i.ry} transform={i.tilt ? `rotate(${i.tilt} ${i.cx} ${i.cy})` : undefined} />
              ))}
            </g>

            {/* Roads */}
            <g fill="none" stroke="#FDFCF8" strokeOpacity={0.16} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round">
              {ROADS.map((r, k) => <path key={k} d={smooth(r)} />)}
            </g>

            {/* Water and area names */}
            <text
              x={r1(xy([25.835, -80.1625])[0])} y={r1(xy([25.835, -80.1625])[1])} textAnchor="middle"
              className="font-display" fontSize={19} letterSpacing="0.06em" fill="rgba(253,252,248,0.55)" {...haloText}
            >
              Biscayne Bay
            </text>
            <text
              x={r1(xy([25.866, -80.093])[0])} y={r1(xy([25.866, -80.093])[1])} textAnchor="middle"
              className="font-display" fontSize={19} letterSpacing="0.06em" fill="rgba(253,252,248,0.55)" {...haloText}
            >
              <tspan x={r1(xy([25.866, -80.093])[0])}>Atlantic</tspan>
              <tspan x={r1(xy([25.866, -80.093])[0])} dy={21}>Ocean</tspan>
            </text>

            <PlaceLabel at={[25.9230, -80.1180]} dx={4}>Sunny Isles</PlaceLabel>
            <PlaceLabel at={[25.8925, -80.1180]} dx={4}>Bal Harbour</PlaceLabel>
            <PlaceLabel at={[25.8760, -80.1180]} dx={4}>Surfside</PlaceLabel>
            <PlaceLabel at={[25.8290, -80.1180]} dx={4} size={11}>Miami Beach</PlaceLabel>
            <PlaceLabel at={[25.7795, -80.1265]} dx={4}>South Beach</PlaceLabel>
            <PlaceLabel at={[25.8555, -80.1585]} anchor="middle" size={8.5}>North Bay Village</PlaceLabel>
            <PlaceLabel at={[25.8700, -80.1880]} anchor="middle" size={9}>Miami Shores</PlaceLabel>
            <text
              x={r1(xy([25.7795, -80.1990])[0])} y={r1(xy([25.7795, -80.1990])[1])}
              className="font-display" fontSize={20} letterSpacing="0.08em" fill="rgba(253,252,248,0.7)" {...haloText}
            >
              Miami
            </text>

            {/* Drives from the hotel: a dark underlay keeps the dashes crisp
                where they cross roads and coast. */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={smooth(ROUTE_TO_SANGEET)} stroke={HALO} strokeWidth={5.5} />
              <path d={smooth(ROUTE_TO_GARDEN)} stroke={HALO} strokeWidth={5.5} />
              <path d={smooth(ROUTE_TO_SANGEET)} stroke={GOLD} strokeWidth={2.6} strokeDasharray="1 6" />
              <path d={smooth(ROUTE_TO_GARDEN)} stroke={GOLD} strokeWidth={2.6} strokeDasharray="1 6" />
            </g>

            <RouteTag at={[25.8975, -80.1460]} dy={-4} lines={['8.5 mi', '30–40 min']} />
            <RouteTag at={[25.8120, -80.1115]} dx={24} lines={['4 mi', '15–25 min']} />

            {/* Airports, both off the edge of the map */}
            <g className="font-sans" fill="rgba(253,252,248,0.85)">
              <g transform={`translate(10 ${r1(xy([25.8135, 0])[1])})`}>
                <path d="M0 0 L8 -5 L8 5 Z" fill={GOLD} />
                <text x={13} y={-2} fontSize={11} fontWeight={600} fill={GOLD} {...haloText}>MIA</text>
                <text x={13} y={10} fontSize={9.5} {...haloText}>13 mi · 25–35 min</text>
              </g>
              <g transform={`translate(${r1(xy([0, -80.1460])[0])} 10)`}>
                <path d="M0 0 L-5 8 L5 8 Z" fill={GOLD} />
                <text x={10} y={8} fontSize={11} fontWeight={600} fill={GOLD} {...haloText}>FLL</text>
                <text x={10} y={20} fontSize={9.5} {...haloText}>25 mi · 35–50 min</text>
              </g>
            </g>

            {/* Compass and scale */}
            <g transform={`translate(${W - 26} 92)`} className="font-display">
              <circle r={12} fill="none" stroke={GOLD} strokeOpacity={0.45} strokeWidth={0.8} />
              <path d="M0 -10 L3.2 0 L0 -2 L-3.2 0 Z" fill={GOLD} />
              <path d="M0 10 L3.2 0 L0 2 L-3.2 0 Z" fill={GOLD} fillOpacity={0.35} />
              <text y={-16} textAnchor="middle" fontSize={11} fill={GOLD}>N</text>
            </g>
            <g transform={`translate(${r1(W - 20 - mile)} ${H - 18})`} className="font-sans">
              <path d={`M0 -4 V0 H${r1(mile)} V-4`} fill="none" stroke="rgba(253,252,248,0.6)" strokeWidth={1.1} />
              <text x={r1(mile / 2)} y={-7} textAnchor="middle" fontSize={9} letterSpacing="0.1em" fill="rgba(253,252,248,0.6)">1 MILE</text>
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
              <circle r={17} fill="#FDFCF8" stroke="#B8972A" strokeWidth={2.5} filter="url(#wm-shadow)" />
              <BedDouble x={-9} y={-9} width={18} height={18} strokeWidth={2} className="text-olive-dark" />
            </g>

            {/* Pin labels */}
            <g className="font-sans">
              <text x={r1(mx - 22)} y={r1(my - 4)} textAnchor="end" className="font-display" fontSize={20} fill="#FDFCF8" {...haloText}>Sangeet</text>
              <text x={r1(mx - 22)} y={r1(my + 11)} textAnchor="end" fontSize={9.5} letterSpacing="0.08em" fill={GOLD} {...haloText}>WED, FEB 17 · 6 PM</text>
              <text x={r1(mx - 22)} y={r1(my + 24)} textAnchor="end" fontSize={9.5} fill="rgba(253,252,248,0.75)" {...haloText}>{VENUES.monastery.name}</text>

              <text x={r1(gx - 32)} y={r1(gy - 4)} textAnchor="end" className="font-display" fontSize={19} fill="#FDFCF8" {...haloText}>Ceremony &amp;</text>
              <text x={r1(gx - 32)} y={r1(gy + 16)} textAnchor="end" className="font-display" fontSize={19} fill="#FDFCF8" {...haloText}>Reception</text>
              <text x={r1(gx - 32)} y={r1(gy + 31)} textAnchor="end" fontSize={9.5} letterSpacing="0.08em" fill={GOLD} {...haloText}>THU, FEB 18 · 8 AM &amp; 6 PM</text>
              <text x={r1(gx - 32)} y={r1(gy + 44)} textAnchor="end" fontSize={9.5} fill="rgba(253,252,248,0.75)" {...haloText}>Botanical Garden</text>

              <text x={r1(hx + 24)} y={r1(hy - 3)} fontSize={13} fontWeight={600} fill="#FDFCF8" {...haloText}>Hilton Cabana</text>
              <text x={r1(hx + 24)} y={r1(hy + 11)} fontSize={9.5} letterSpacing="0.08em" fill={GOLD} {...haloText}>OUR HOTEL BLOCK</text>
            </g>
          </svg>
        </figure>

        <Legend />
      </div>
    </div>
  )
}

/** The key beside the map: what happens where, and how long the drive is from
 *  the hotel at the time a guest would actually be leaving. */
function Legend() {
  const stops = [
    {
      key: 'hotel',
      icon: <BedDouble size={18} strokeWidth={2} />,
      light: true,
      label: 'Our hotel block',
      name: HOTEL.name,
      address: HOTEL.address,
      map: HOTEL.mapUrl,
      drives: [] as { when: string; text: string }[],
    },
    {
      key: 'sangeet',
      icon: <SangeetIcon size={18} />,
      label: 'Wed, Feb 17 · Sangeet · 6 PM',
      name: VENUES.monastery.name,
      address: `${VENUES.monastery.street}, ${VENUES.monastery.city}`,
      map: venueMapUrl('monastery'),
      drives: [{ when: `Leaving ${DRIVES.sangeet.leave}`, text: `${DRIVES.sangeet.time}, ${DRIVES.sangeet.miles}` }],
    },
    {
      key: 'garden',
      icon: <span className="flex -space-x-0.5"><DiyaIcon size={16} /><CheersIcon size={16} /></span>,
      label: 'Thu, Feb 18 · Ceremony 8 AM · Reception 6 PM',
      name: VENUES.garden.name,
      address: `${VENUES.garden.street}, ${VENUES.garden.city}`,
      map: venueMapUrl('garden'),
      drives: [
        { when: `Ceremony, leaving ${DRIVES.ceremony.leave}`, text: `${DRIVES.ceremony.time}, ${DRIVES.ceremony.miles}` },
        { when: `Reception, leaving ${DRIVES.reception.leave}`, text: `${DRIVES.reception.time}` },
      ],
    },
  ]

  return (
    <div className="space-y-5">
      {stops.map(s => (
        <div key={s.key} className="flex items-start gap-3.5">
          <span
            className={`mt-0.5 shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
              s.light ? 'bg-ivory border-gold text-olive-dark' : 'bg-gold border-ivory text-charcoal'
            }`}
            aria-hidden="true"
          >
            {s.icon}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-gold/80 mb-0.5">{s.label}</p>
            <p className="text-ivory font-medium leading-snug">{s.name}</p>
            <p className="text-ivory/55 text-sm">{s.address}</p>
            {s.drives.length > 0 && (
              <ul className="mt-1.5 space-y-0.5">
                {s.drives.map(d => (
                  <li key={d.when} className="text-sm text-ivory/80">
                    <span className="text-ivory/50">{d.when}:</span> <span className="font-medium text-gold-light">{d.text}</span>
                  </li>
                ))}
              </ul>
            )}
            <a href={s.map} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-ivory/50 hover:text-gold transition-colors mt-1">
              <MapPin size={11} className="shrink-0" />Open in Maps
            </a>
          </div>
        </div>
      ))}

      <div className="flex items-start gap-3.5 pt-1">
        <span className="mt-0.5 shrink-0 w-10 h-10 rounded-full flex items-center justify-center border border-gold/40 text-gold" aria-hidden="true">
          <Plane size={17} strokeWidth={2} />
        </span>
        <div className="min-w-0 text-sm text-ivory/70 leading-relaxed">
          <p><span className="font-sans font-semibold tracking-wide text-gold">MIA</span> to the hotel: {DRIVES.mia.time}, {DRIVES.mia.miles}</p>
          <p><span className="font-sans font-semibold tracking-wide text-gold">FLL</span> to the hotel: {DRIVES.fll.time}, {DRIVES.fll.miles}</p>
        </div>
      </div>

      <p className="text-xs text-ivory/40 leading-relaxed">
        Drive times are our estimates from the hotel for when you&apos;d be leaving, with normal
        traffic for that hour. Allow a few extra minutes to park, and check your maps app on the day.
      </p>
    </div>
  )
}
