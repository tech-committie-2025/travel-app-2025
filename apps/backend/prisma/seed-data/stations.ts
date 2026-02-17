// apps/backend/prisma/seed-data/stations.ts
export const stations = [
  // --- TOKYO CORE ---
  { id: 'st_tokyo', name: '東京', city: '東京', lat: 35.681236, lng: 139.767125 },
  { id: 'st_kanda', name: '神田', city: '東京', lat: 35.69169, lng: 139.770883 },
  { id: 'st_akihabara', name: '秋葉原', city: '東京', lat: 35.698683, lng: 139.774219 },
  { id: 'st_okachimachi', name: '御徒町', city: '東京', lat: 35.707438, lng: 139.774632 },
  { id: 'st_ueno', name: '上野', city: '東京', lat: 35.713768, lng: 139.777254 },
  { id: 'st_uguisudani', name: '鶯谷', city: '東京', lat: 35.721484, lng: 139.778316 },
  { id: 'st_nippori', name: '日暮里', city: '東京', lat: 35.727772, lng: 139.770987 },
  { id: 'st_tabata', name: '田端', city: '東京', lat: 35.738062, lng: 139.76086 },
  { id: 'st_komagome', name: '駒込', city: '東京', lat: 35.736489, lng: 139.746875 },
  { id: 'st_sugamo', name: '巣鴨', city: '東京', lat: 35.73349, lng: 139.739345 },
  { id: 'st_otsuka', name: '大塚', city: '東京', lat: 35.731989, lng: 139.728983 },
  { id: 'st_ikebukuro', name: '池袋', city: '東京', lat: 35.728926, lng: 139.71038 },
  { id: 'st_mejiro', name: '目白', city: '東京', lat: 35.721363, lng: 139.7062 },
  { id: 'st_takadanobaba', name: '高田馬場', city: '東京', lat: 35.712285, lng: 139.703782 },
  { id: 'st_shinokubo', name: '新大久保', city: '東京', lat: 35.701306, lng: 139.700044 },
  { id: 'st_shinjuku', name: '新宿', city: '東京', lat: 35.690921, lng: 139.700258 },
  { id: 'st_yoyogi', name: '代々木', city: '東京', lat: 35.683061, lng: 139.702042 },
  { id: 'st_harajuku', name: '原宿', city: '東京', lat: 35.670168, lng: 139.702687 },
  { id: 'st_shibuya', name: '渋谷', city: '東京', lat: 35.658034, lng: 139.701636 },
  { id: 'st_ebisu', name: '恵比寿', city: '東京', lat: 35.646686, lng: 139.710106 },
  { id: 'st_meguro', name: '目黒', city: '東京', lat: 35.633998, lng: 139.715828 },
  { id: 'st_gotanda', name: '五反田', city: '東京', lat: 35.626446, lng: 139.723444 },
  { id: 'st_osaki', name: '大崎', city: '東京', lat: 35.6197, lng: 139.728553 },
  { id: 'st_shinagawa', name: '品川', city: '東京', lat: 35.628471, lng: 139.73876 },
  { id: 'st_takanawa_gateway', name: '高輪ゲートウェイ', city: '東京', lat: 35.6359, lng: 139.7407 },
  { id: 'st_tamachi', name: '田町', city: '東京', lat: 35.645736, lng: 139.747575 },
  { id: 'st_hamamatsucho', name: '浜松町', city: '東京', lat: 35.655646, lng: 139.757121 },
  { id: 'st_shimbashi', name: '新橋', city: '東京', lat: 35.666195, lng: 139.75863 },
  { id: 'st_yurakucho', name: '有楽町', city: '東京', lat: 35.675069, lng: 139.763328 },

  // --- CHUO / SOBU / TOKYO AREA HUBS ---
  { id: 'st_ochanomizu', name: '御茶ノ水', city: '東京', lat: 35.69934, lng: 139.76507 },
  { id: 'st_yotsuya', name: '四ツ谷', city: '東京', lat: 35.6864, lng: 139.7307 },
  { id: 'st_iidabashi', name: '飯田橋', city: '東京', lat: 35.7019, lng: 139.7432 },
  { id: 'st_suidobashi', name: '水道橋', city: '東京', lat: 35.7023, lng: 139.7546 },
  { id: 'st_kinshicho', name: '錦糸町', city: '東京', lat: 35.6969, lng: 139.8142 },
  { id: 'st_shin_kiba', name: '新木場', city: '東京', lat: 35.6467, lng: 139.8268 },
  { id: 'st_maihama', name: '舞浜', city: '千葉', lat: 35.6368, lng: 139.8828 },
  { id: 'st_shin_urayasu', name: '新浦安', city: '千葉', lat: 35.6497, lng: 139.9129 },
  { id: 'st_funabashi', name: '船橋', city: '千葉', lat: 35.7019, lng: 139.9848 },
  { id: 'st_chiba', name: '千葉', city: '千葉', lat: 35.6131, lng: 140.1134 },

  // --- NORTH (SAITAMA) ---
  { id: 'st_akabane', name: '赤羽', city: '東京', lat: 35.7781, lng: 139.7215 },
  { id: 'st_urawa', name: '浦和', city: '埼玉', lat: 35.8589, lng: 139.6572 },
  { id: 'st_omiya', name: '大宮', city: '埼玉', lat: 35.9067, lng: 139.6234 },

  // --- SOUTH / KANAGAWA ---
  { id: 'st_kamata', name: '蒲田', city: '東京', lat: 35.5623, lng: 139.716 },
  { id: 'st_kawasaki', name: '川崎', city: '神奈川', lat: 35.5317, lng: 139.6969 },
  { id: 'st_musashi_kosugi', name: '武蔵小杉', city: '神奈川', lat: 35.5759, lng: 139.6597 },
  { id: 'st_yokohama', name: '横浜', city: '神奈川', lat: 35.4662, lng: 139.6227 },
  { id: 'st_sakuragicho', name: '桜木町', city: '神奈川', lat: 35.4503, lng: 139.631 },
  { id: 'st_ishikawacho', name: '石川町', city: '神奈川', lat: 35.4427, lng: 139.6426 },
  { id: 'st_motomachi_chukagai', name: '元町・中華街', city: '神奈川', lat: 35.4421, lng: 139.6501 },

  // --- WEST TOKYO (SAMPLE) ---
  { id: 'st_kichijoji', name: '吉祥寺', city: '東京', lat: 35.703152, lng: 139.57998 },
  { id: 'st_mitaka', name: '三鷹', city: '東京', lat: 35.70254, lng: 139.56077 },
] as const