// IşıkPark – park çizgileri veri dosyası.
// Koordinatlar, referans kampüs görselinin (1514 x 1470 px) piksel düzleminde verilmiştir.
// Haritadaki bir konumu düzeltmek için yalnızca bu dosyadaki `points` değerlerini değiştirin;
// park yerleri (kutular) bu verilerden otomatik üretilir. Kapasiteleri (count) değiştirmeyin.

export type ZoneId = "SFL" | "AY" | "UY" | "DK" | "MY" | "AT";

export interface Zone {
  id: ZoneId;
  name: string;
  prefix: string;
  /** Başlangıç (ilk açılış / sıfırlama) boş park sayısı */
  initialFree: number;
  /** Uzak görünümde bölge rozetinin konumu */
  badge: [number, number];
}

export interface ParkRow {
  /** Çift sıralı çizgilerde "A" / "B", tek sıralılarda "" */
  suffix: string;
  count: number;
  label: string;
}

export interface ParkLine {
  no: number;
  zone: ZoneId;
  rows: ParkRow[];
  points: [number, number][];
  /** false: konum görselden kesin belirlenemedi, doğrulanmalı */
  verified: boolean;
  note?: string;
}

export const ZONES: Zone[] = [
  { id: "SFL", name: "SFL", prefix: "SFL", initialFree: 142, badge: [1230, 1250] },
  { id: "AY", name: "Ana Yol", prefix: "AY", initialFree: 48, badge: [790, 1185] },
  { id: "UY", name: "Üst Yol", prefix: "UY", initialFree: 18, badge: [1015, 790] },
  { id: "DK", name: "DK Binası", prefix: "DK", initialFree: 52, badge: [800, 1030] },
  { id: "MY", name: "Mavi Yurtlar", prefix: "MY", initialFree: 45, badge: [700, 470] },
  { id: "AT", name: "Aşıklar Tepesi", prefix: "AT", initialFree: 7, badge: [750, 120] },
];

const single = (count: number): ParkRow[] => [{ suffix: "", count, label: "Tek sıra" }];
const double = (a: number, b: number, la = "A sırası", lb = "B sırası"): ParkRow[] => [
  { suffix: "A", count: a, label: la },
  { suffix: "B", count: b, label: lb },
];

export const LINES: ParkLine[] = [
  // ---- SFL (234) ----
  { no: 1, zone: "SFL", rows: single(24), points: [[750, 1276], [835, 1294], [917, 1312]], verified: true },
  { no: 2, zone: "SFL", rows: single(15), points: [[1088, 1335], [1190, 1317]], verified: true },
  { no: 3, zone: "SFL", rows: single(25), points: [[1363, 1118], [1350, 1170], [1338, 1215], [1320, 1245]], verified: true },
  {
    no: 4, zone: "SFL", rows: single(22), points: [[1368, 1236], [1336, 1275], [1307, 1313]], verified: false,
    note: "Çizgi 4'ün başlangıç ve bitiş noktaları görselde net değil.",
  },
  { no: 5, zone: "SFL", rows: double(15, 15), points: [[1420, 1140], [1392, 1230]], verified: true },
  { no: 6, zone: "SFL", rows: double(15, 15), points: [[1452, 1148], [1420, 1262]], verified: true },
  { no: 7, zone: "SFL", rows: single(14), points: [[1474, 1155], [1445, 1272]], verified: true },
  { no: 8, zone: "SFL", rows: single(14), points: [[1437, 1285], [1390, 1350], [1340, 1415]], verified: true },
  { no: 9, zone: "SFL", rows: double(14, 14), points: [[1418, 1275], [1318, 1395]], verified: true },
  {
    no: 10, zone: "SFL", rows: single(6), points: [[1297, 1348], [1302, 1405]], verified: false,
    note: "Çizgi 10'un uzunluğu ve yönü görselde kesin değil.",
  },
  { no: 11, zone: "SFL", rows: double(12, 14, "Alt sıra", "Üst sıra"), points: [[1318, 1333], [1385, 1255]], verified: true },

  // ---- Ana Yol (76) ----
  {
    no: 12, zone: "AY", rows: single(76), verified: true,
    points: [
      [1115, 645], [1170, 722], [1197, 762], [1208, 800], [1195, 880], [1170, 960], [1140, 1035],
      [1105, 1098], [1040, 1127], [955, 1137], [830, 1140], [645, 1137], [585, 1125], [493, 1095],
    ],
  },

  // ---- Üst Yol (27) ----
  { no: 13, zone: "UY", rows: single(27), points: [[1160, 803], [1100, 885], [1048, 968]], verified: true },

  // ---- DK Binası (78) ----
  {
    no: 14, zone: "DK", rows: single(22), points: [[716, 957], [775, 966], [840, 970], [925, 968]], verified: false,
    note: "Çizgi 14 ile 17 arasındaki sınır görselde kesin değil.",
  },
  { no: 15, zone: "DK", rows: single(4), points: [[673, 917], [708, 930]], verified: true },
  {
    no: 16, zone: "DK", rows: single(21), points: [[935, 942], [985, 920], [1028, 887]], verified: false,
    note: "Çizgi 16'nın başlangıç noktası doğrulanmalı.",
  },
  {
    no: 17, zone: "DK", rows: single(31), points: [[945, 966], [975, 957], [1025, 925], [1082, 858]], verified: false,
    note: "Çizgi 17'nin başlangıç noktası (Çizgi 14 ile birleşim) doğrulanmalı.",
  },

  // ---- Mavi Yurtlar (60) ----
  { no: 18, zone: "MY", rows: single(11), points: [[970, 562], [1007, 635]], verified: true },
  { no: 19, zone: "MY", rows: single(7), points: [[955, 572], [975, 615]], verified: true },
  { no: 20, zone: "MY", rows: single(33), points: [[727, 290], [805, 460], [885, 635]], verified: true },
  { no: 21, zone: "MY", rows: single(9), points: [[893, 290], [940, 380]], verified: true },

  // ---- Aşıklar Tepesi (10) ----
  { no: 22, zone: "AT", rows: single(10), points: [[700, 200], [800, 183]], verified: true },
];
