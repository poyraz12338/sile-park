// IşıkPark – park çizgileri veri dosyası.
// Koordinatlar, referans kampüs görselinin (1514 x 1470 px) piksel düzleminde verilmiştir.
// Kırmızı çizgiler görselden piksel olarak çıkarılmıştır; tek sıralarda park sırası yolun içine ~4 px kaydırılmıştır.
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
  { no: 1, zone: "SFL", rows: single(24), points: [[915, 1316], [748.1, 1279.4]], verified: true },
  { no: 2, zone: "SFL", rows: single(15), points: [[1089.3, 1339.9], [1190.8, 1320.4]], verified: true },
  { no: 3, zone: "SFL", rows: single(25), points: [[1322.2, 1244.3], [1337.4, 1223.3], [1342.7, 1212], [1364.2, 1129.5], [1368.7, 1118]], verified: true },
  {
    no: 4, zone: "SFL", rows: single(22), points: [[1307.2, 1317.4], [1369.4, 1234.4]], verified: true,
  },
  { no: 5, zone: "SFL", rows: double(15, 15), points: [[1417.2, 1138.3], [1392.9, 1231.8]], verified: true },
  { no: 6, zone: "SFL", rows: double(15, 15), points: [[1450.6, 1145.4], [1421.1, 1261.2]], verified: true },
  { no: 7, zone: "SFL", rows: single(14), points: [[1439.6, 1270.4], [1471.1, 1155.9]], verified: true },
  { no: 8, zone: "SFL", rows: single(14), points: [[1335.4, 1413.4], [1436.8, 1280.6]], verified: true },
  { no: 9, zone: "SFL", rows: double(14, 14), points: [[1413.9, 1272.7], [1320.6, 1393.8]], verified: true },
  {
    no: 10, zone: "SFL", rows: single(6), points: [[1306, 1405.1], [1300.1, 1352.9]], verified: true,
  },
  { no: 11, zone: "SFL", rows: double(12, 14, "Alt sıra", "Üst sıra"), points: [[1384.4, 1254.9], [1320.2, 1331.7]], verified: true },

  // ---- Ana Yol (76) ----
  {
    no: 12, zone: "AY", rows: single(76), verified: true,
    points: [[494.4, 1091.4], [583.9, 1120.3], [649.3, 1131.9], [818, 1135.8], [956.8, 1132.4], [1027.2, 1124.1], [1044.4, 1120.1], [1098.2, 1095.8], [1133, 1038.6], [1144.9, 1009.2], [1185.1, 894.6], [1195.5, 856.9], [1202.6, 801.8], [1199.9, 784.3], [1192, 760.3], [1170.7, 725.3], [1115.3, 652.9], [1111.4, 645.3]],
  },

  // ---- Üst Yol (27) ----
  { no: 13, zone: "UY", rows: single(27), points: [[1045.2, 964.7], [1117.6, 868.6], [1156.9, 800.8]], verified: true },

  // ---- DK Binası (78) ----
  {
    no: 14, zone: "DK", rows: single(22), points: [[718.2, 952.1], [777.5, 962.9], [839.3, 966.5], [922.7, 965.3]], verified: false,
    note: "Çizgi 14 ile 17 tek bir kırmızı çizgi olarak çizilmiş; aradaki sınır (x≈923) doğrulanmalı.",
  },
  { no: 15, zone: "DK", rows: single(4), points: [[707.9, 926.2], [675, 914]], verified: true },
  {
    no: 16, zone: "DK", rows: single(21), points: [[920.1, 950.3], [950.2, 941.7], [977.4, 930], [1003, 913.7], [1029.7, 890.2]], verified: true,
  },
  {
    no: 17, zone: "DK", rows: single(31), points: [[921.9, 965.4], [944.5, 960], [972.1, 950.4], [1020, 921.8], [1079.3, 855.1]], verified: false,
    note: "Çizgi 14 ile 17 tek bir kırmızı çizgi olarak çizilmiş; aradaki sınır (x≈923) doğrulanmalı.",
  },

  // ---- Mavi Yurtlar (60) ----
  { no: 18, zone: "MY", rows: single(11), points: [[1009.8, 630.3], [972.5, 560.1]], verified: true },
  { no: 19, zone: "MY", rows: single(7), points: [[971.4, 616.8], [950.2, 574.2]], verified: true },
  { no: 20, zone: "MY", rows: single(33), points: [[889.1, 633.3], [727.2, 285.3]], verified: true },
  { no: 21, zone: "MY", rows: single(9), points: [[943.5, 376.6], [906.1, 308.4], [896.6, 287.4]], verified: true },

  // ---- Aşıklar Tepesi (10) ----
  { no: 22, zone: "AT", rows: single(10), points: [[699.7, 203.9], [801.2, 185.9]], verified: true },
];
