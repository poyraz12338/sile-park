import { LINES, ZONES, type ParkLine, type Zone, type ZoneId } from "@/data/parkLines";

export type P = [number, number];

export interface Slot {
  id: string;
  zone: ZoneId;
  line: number;
  row: string;
  index: number;
  cx: number;
  cy: number;
  angle: number;
  w: number;
  h: number;
}

/** Catmull-Rom ile pürüzsüzleştirilmiş yoğun nokta listesi */
export function smooth(pts: P[], seg = 12): P[] {
  if (pts.length < 3) return pts;
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    for (let t = 0; t < seg; t++) {
      const s = t / seg;
      const s2 = s * s;
      const s3 = s2 * s;
      const f = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] + (-p0[k] + p2[k]) * s + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * s2 +
          (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * s3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export const toPath = (pts: P[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L");

function buildLine(line: ParkLine, zone: Zone, path: P[]): Slot[] {
  const acc = [0];
  for (let i = 1; i < path.length; i++) {
    acc.push(acc[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  }
  const total = acc[acc.length - 1];
  const at = (d: number) => {
    let i = 1;
    while (i < acc.length - 1 && acc[i] < d) i++;
    const a = path[i - 1];
    const b = path[i];
    const t = (d - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  const isDouble = line.rows.length === 2;
  const offsets = isDouble ? [-3.4, 3.4] : [0];
  const h = isDouble ? 6.2 : 8;
  const slots: Slot[] = [];
  line.rows.forEach((row, r) => {
    const step = total / row.count;
    for (let i = 0; i < row.count; i++) {
      const p = at((i + 0.5) * step);
      const off = offsets[r];
      slots.push({
        id: `${zone.prefix}-${String(line.no).padStart(2, "0")}${row.suffix}-${String(i + 1).padStart(3, "0")}`,
        zone: zone.id,
        line: line.no,
        row: row.suffix,
        index: i + 1,
        cx: p.x - Math.sin(p.ang) * off,
        cy: p.y + Math.cos(p.ang) * off,
        angle: (p.ang * 180) / Math.PI,
        w: Math.max(step * 0.8, 1.5),
        h,
      });
    }
  });
  return slots;
}

export const ZONE_BY_ID = new Map(ZONES.map((z) => [z.id, z]));
export const LINE_BY_NO = new Map(LINES.map((l) => [l.no, l]));
export const LINE_PATHS = new Map<number, P[]>(LINES.map((l) => [l.no, smooth(l.points as P[])]));

export const SLOTS: Slot[] = LINES.flatMap((l) => buildLine(l, ZONE_BY_ID.get(l.zone)!, LINE_PATHS.get(l.no)!));
export const SLOT_BY_ID = new Map(SLOTS.map((s) => [s.id, s]));
export const SLOTS_BY_LINE = new Map<number, Slot[]>(LINES.map((l) => [l.no, SLOTS.filter((s) => s.line === l.no)]));
export const TOTAL_CAPACITY = SLOTS.length; // 485 olmalı
export const UNVERIFIED_LINES = LINES.filter((l) => !l.verified);

export const zoneName = (id: ZoneId) => ZONE_BY_ID.get(id)?.name ?? id;

export const STATUS_LABEL = { empty: "Boş", occupied: "Dolu", reserved: "Rezerve", selected: "Seçili" } as const;
export const STATUS_COLOR = { empty: "#22C55E", occupied: "#EF4444", reserved: "#F59E0B", selected: "#3B82F6" } as const;
