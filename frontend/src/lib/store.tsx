import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ZONES, type ZoneId } from "@/data/parkLines";
import { SLOTS, SLOT_BY_ID, zoneName } from "@/lib/parking";

export type SlotStatus = "empty" | "occupied" | "reserved";

export interface Active {
  slotId: string;
  status: "reserved" | "parked";
  reservedAt: number;
  expiresAt: number;
  parkedAt?: number;
}

export interface HistoryItem {
  id: string;
  slotId: string;
  zoneName: string;
  parkedAt: number;
  leftAt: number;
}

interface Persisted {
  version: 1;
  slots: Record<string, SlotStatus>;
  active: Active | null;
  history: HistoryItem[];
}

export const RESERVATION_MS = 10 * 60 * 1000;
export const DEMO = { name: "Demo Öğrenci", studentNo: "20260001", idNo: "00000000000" };

const DATA_KEY = "isikpark_data_v1";
const AUTH_KEY = "isikpark_auth";
const REMEMBER_KEY = "isikpark_remember_no";

function seed(): Persisted {
  const slots: Record<string, SlotStatus> = {};
  for (const z of ZONES) {
    const ids = SLOTS.filter((s) => s.zone === z.id).map((s) => s.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    ids.forEach((id, i) => (slots[id] = i < z.initialFree ? "empty" : "occupied"));
  }
  return { version: 1, slots, active: null, history: [] };
}

function save(d: Persisted) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(d));
  } catch {
    /* depolama dolu / gizli mod */
  }
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const d = JSON.parse(raw) as Persisted;
      if (d.version === 1 && SLOTS.every((s) => d.slots[s.id])) return d;
    }
  } catch {
    /* bozuk veri → yeniden oluştur */
  }
  const d = seed();
  save(d);
  return d;
}

/** Süresi dolan rezervasyonu boşa çıkarır */
function expire(d: Persisted, now: number): Persisted | null {
  if (d.active?.status === "reserved" && now >= d.active.expiresAt) {
    return { ...d, slots: { ...d.slots, [d.active.slotId]: "empty" }, active: null };
  }
  return null;
}

function readAuth(): boolean {
  return localStorage.getItem(AUTH_KEY) === DEMO.studentNo || sessionStorage.getItem(AUTH_KEY) === DEMO.studentNo;
}

export interface ZoneStat {
  id: ZoneId;
  name: string;
  capacity: number;
  empty: number;
  occupied: number;
  reserved: number;
}

interface StoreValue {
  data: Persisted;
  loggedIn: boolean;
  rememberedNo: string;
  totals: { capacity: number; empty: number; occupied: number; reserved: number };
  zones: ZoneStat[];
  login: (studentNo: string, idNo: string, remember: boolean) => boolean;
  logout: () => void;
  reserve: (slotId: string) => string | null;
  cancel: () => void;
  park: () => void;
  leave: () => void;
  reset: () => void;
}

const Ctx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Persisted>(() => {
    const d = load();
    const e = expire(d, Date.now());
    if (e) save(e);
    return e ?? d;
  });
  const [loggedIn, setLoggedIn] = useState(readAuth);

  const update = (fn: (d: Persisted) => Persisted) =>
    setData((prev) => {
      const next = fn(prev);
      save(next);
      return next;
    });

  // Süre dolumu kontrolü (uygulama açıkken her saniye; kapalıyken açılışta yapılır)
  useEffect(() => {
    if (data.active?.status !== "reserved") return;
    const t = setInterval(() => {
      const e = expire(data, Date.now());
      if (e) {
        save(e);
        setData(e);
        toast.warning("Rezervasyon süresi doldu. Park yeri tekrar boş.");
      }
    }, 1000);
    return () => clearInterval(t);
  }, [data]);

  const { totals, zones } = useMemo(() => {
    const zs: ZoneStat[] = ZONES.map((z) => ({ id: z.id, name: z.name, capacity: 0, empty: 0, occupied: 0, reserved: 0 }));
    const byId = new Map(zs.map((z) => [z.id, z]));
    for (const s of SLOTS) {
      const z = byId.get(s.zone)!;
      z.capacity++;
      z[data.slots[s.id]]++;
    }
    const sum = (k: "capacity" | "empty" | "occupied" | "reserved") => zs.reduce((a, z) => a + z[k], 0);
    return {
      zones: zs,
      totals: { capacity: sum("capacity"), empty: sum("empty"), occupied: sum("occupied"), reserved: sum("reserved") },
    };
  }, [data.slots]);

  const value: StoreValue = {
    data,
    loggedIn,
    rememberedNo: localStorage.getItem(REMEMBER_KEY) ?? "",
    totals,
    zones,
    login: (studentNo, idNo, remember) => {
      if (studentNo.trim() !== DEMO.studentNo || idNo.trim() !== DEMO.idNo) return false;
      (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, DEMO.studentNo);
      if (remember) localStorage.setItem(REMEMBER_KEY, DEMO.studentNo);
      else localStorage.removeItem(REMEMBER_KEY);
      setLoggedIn(true);
      return true;
    },
    logout: () => {
      // Rezervasyon, park kaydı ve geçmiş silinmez
      localStorage.removeItem(AUTH_KEY);
      sessionStorage.removeItem(AUTH_KEY);
      setLoggedIn(false);
    },
    reserve: (slotId) => {
      const fresh = expire(data, Date.now()) ?? data;
      if (fresh.active) return "Aynı anda yalnızca bir rezervasyon veya aktif park işlemi olabilir.";
      if (fresh.slots[slotId] !== "empty") return "Bu park yeri şu anda boş değil.";
      const now = Date.now();
      update(() => ({
        ...fresh,
        slots: { ...fresh.slots, [slotId]: "reserved" },
        active: { slotId, status: "reserved", reservedAt: now, expiresAt: now + RESERVATION_MS },
      }));
      return null;
    },
    cancel: () =>
      update((d) => (d.active?.status === "reserved" ? { ...d, slots: { ...d.slots, [d.active.slotId]: "empty" }, active: null } : d)),
    park: () =>
      update((d) =>
        d.active?.status === "reserved" && Date.now() < d.active.expiresAt
          ? {
              ...d,
              slots: { ...d.slots, [d.active.slotId]: "occupied" },
              active: { ...d.active, status: "parked", parkedAt: Date.now() },
            }
          : d,
      ),
    leave: () =>
      update((d) => {
        if (d.active?.status !== "parked") return d;
        const s = SLOT_BY_ID.get(d.active.slotId)!;
        const item: HistoryItem = {
          id: `${d.active.slotId}-${d.active.parkedAt}`,
          slotId: d.active.slotId,
          zoneName: zoneName(s.zone),
          parkedAt: d.active.parkedAt ?? d.active.reservedAt,
          leftAt: Date.now(),
        };
        return { ...d, slots: { ...d.slots, [d.active.slotId]: "empty" }, active: null, history: [item, ...d.history] };
      }),
    reset: () => update(() => seed()),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("StoreProvider eksik");
  return v;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(t);
  }, [interval]);
  return now;
}
