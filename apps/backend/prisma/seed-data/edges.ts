// apps/backend/prisma/seed-data/edges.ts

type Edge = {
  id: string
  fromId: string
  toId: string
  minutes: number
  priceYen: number
  bidirectional: boolean
}

const edges: Edge[] = []

function addEdge(fromId: string, toId: string, minutes: number, priceYen: number, bidirectional = true) {
  edges.push({
    id: `e_${fromId}__${toId}`,
    fromId,
    toId,
    minutes,
    priceYen,
    bidirectional,
  })

  if (bidirectional) {
    edges.push({
      id: `e_${toId}__${fromId}`,
      fromId: toId,
      toId: fromId,
      minutes,
      priceYen,
      bidirectional,
    })
  }
}

// --- YAMANOTE LOOP (approx) ---
const yamanote = [
  'st_tokyo',
  'st_kanda',
  'st_akihabara',
  'st_okachimachi',
  'st_ueno',
  'st_uguisudani',
  'st_nippori',
  'st_tabata',
  'st_komagome',
  'st_sugamo',
  'st_otsuka',
  'st_ikebukuro',
  'st_mejiro',
  'st_takadanobaba',
  'st_shinokubo',
  'st_shinjuku',
  'st_yoyogi',
  'st_harajuku',
  'st_shibuya',
  'st_ebisu',
  'st_meguro',
  'st_gotanda',
  'st_osaki',
  'st_shinagawa',
  'st_takanawa_gateway',
  'st_tamachi',
  'st_hamamatsucho',
  'st_shimbashi',
  'st_yurakucho',
  'st_tokyo',
]

for (let i = 0; i < yamanote.length - 1; i++) {
  // 隣駅は 2〜5分 / 150〜200円くらいのダミー
  const m = 3 + (i % 3) // 3,4,5...
  const y = 160 + (i % 3) * 20 // 160,180,200
  addEdge(yamanote[i], yamanote[i + 1], m, y, true)
}

// --- CORE SHORTCUTS (make isochrone stable) ---
addEdge('st_shibuya', 'st_shinjuku', 7, 210, true)
addEdge('st_shibuya', 'st_ikebukuro', 12, 240, true)
addEdge('st_shinjuku', 'st_tokyo', 14, 250, true)
addEdge('st_tokyo', 'st_ueno', 7, 200, true)
addEdge('st_tokyo', 'st_shinagawa', 9, 220, true)
addEdge('st_shinjuku', 'st_kichijoji', 16, 280, true)
addEdge('st_kichijoji', 'st_mitaka', 3, 160, true)

// --- CHUO / SOBU-ish connectors ---
addEdge('st_tokyo', 'st_ochanomizu', 4, 170, true)
addEdge('st_ochanomizu', 'st_suidobashi', 2, 160, true)
addEdge('st_suidobashi', 'st_iidabashi', 2, 160, true)
addEdge('st_iidabashi', 'st_yotsuya', 4, 170, true)
addEdge('st_yotsuya', 'st_shinjuku', 5, 180, true)

addEdge('st_akihabara', 'st_kinshicho', 9, 220, true)
addEdge('st_kinshicho', 'st_shin_kiba', 13, 260, true)
addEdge('st_shin_kiba', 'st_maihama', 8, 220, true)
addEdge('st_maihama', 'st_shin_urayasu', 4, 180, true)
addEdge('st_shin_urayasu', 'st_funabashi', 16, 320, true)
addEdge('st_funabashi', 'st_chiba', 19, 370, true)

// --- NORTH (to Saitama) ---
addEdge('st_tabata', 'st_akabane', 9, 240, true)
addEdge('st_akabane', 'st_urawa', 14, 300, true)
addEdge('st_urawa', 'st_omiya', 6, 210, true)

// --- SOUTH (to Kanagawa / Yokohama) ---
addEdge('st_shinagawa', 'st_kamata', 11, 240, true)
addEdge('st_kamata', 'st_kawasaki', 9, 230, true)
addEdge('st_kawasaki', 'st_musashi_kosugi', 8, 220, true)
addEdge('st_musashi_kosugi', 'st_yokohama', 13, 280, true)
addEdge('st_yokohama', 'st_sakuragicho', 3, 170, true)
addEdge('st_sakuragicho', 'st_ishikawacho', 3, 170, true)
addEdge('st_ishikawacho', 'st_motomachi_chukagai', 4, 180, true)

export const stationEdges = edges