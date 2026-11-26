import { ArrowRight, MapPin, Trophy } from "lucide-react";
import Ring from "@/components/Ring";
import { DEMO, RESERVATION_MS, useNow, useStore } from "@/lib/store";
import { SLOT_BY_ID, STATUS_COLOR, zoneName } from "@/lib/parking";
import { hms, mmss } from "@/lib/format";
import type { Tab } from "@/components/BottomNav";
import type { ZoneId } from "@/data/parkLines";

export default function HomeTab({ go, openZone }: { go: (t: Tab) => void; openZone: (z: ZoneId) => void }) {
  const { totals, zones, data } = useStore();
  const now = useNow();
  const pct = totals.capacity ? Math.round(((totals.occupied + totals.reserved) / totals.capacity) * 100) : 0;
  const best = [...zones].sort((a, b) => b.empty - a.empty)[0];
  const active = data.active;
  const activeSlot = active ? SLOT_BY_ID.get(active.slotId) : undefined;

  const stats = [
    { k: "capacity", label: "Toplam kapasite", value: totals.capacity, color: "#F8FAFC" },
    { k: "empty", label: "Boş", value: totals.empty, color: STATUS_COLOR.empty },
    { k: "occupied", label: "Dolu", value: totals.occupied, color: STATUS_COLOR.occupied },
    { k: "reserved", label: "Rezerve", value: totals.reserved, color: STATUS_COLOR.reserved },
  ];

  return (
    <div className="space-y-4 px-4 pb-6">
      <header className="pt-2">
        <h1 className="text-3xl font-extrabold tracking-tight" data-testid="home-title">IşıkPark</h1>
        <p className="text-[15px] text-[#94A3B8]" data-testid="home-welcome">
          Merhaba, <span className="font-semibold text-[#F8FAFC]">{DEMO.name}</span> 👋 Şile Kampüsü otopark durumu
        </p>
      </header>

      {active && activeSlot && (
        <button
          type="button"
          onClick={() => go("park")}
          className="flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-transform active:scale-[0.98]"
          style={{
            borderColor: active.status === "reserved" ? "#F59E0B66" : "#EF444466",
            background: active.status === "reserved" ? "#451A0366" : "#450A0A66",
          }}
          data-testid="home-active-summary"
        >
          <span className="size-3 shrink-0 rounded-full" style={{ background: active.status === "reserved" ? STATUS_COLOR.reserved : STATUS_COLOR.occupied }} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#94A3B8]">
              {active.status === "reserved" ? "Aktif rezervasyon" : "Aktif park işlemi"}
            </p>
            <p className="truncate font-bold">
              {active.slotId} · {zoneName(activeSlot.zone)}
            </p>
          </div>
          <span className="font-mono text-lg font-bold tabular-nums">
            {active.status === "reserved"
              ? mmss(Math.min(RESERVATION_MS, active.expiresAt - now))
              : hms(now - (active.parkedAt ?? now))}
          </span>
        </button>
      )}

      <section className="rounded-3xl border border-slate-700/40 bg-[#172033] p-5" data-testid="home-stats-card">
        <div className="flex items-center gap-5">
          <Ring
            testId="home-occupancy-ring"
            total={totals.capacity}
            segments={[
              { value: totals.occupied, color: STATUS_COLOR.occupied },
              { value: totals.reserved, color: STATUS_COLOR.reserved },
              { value: totals.empty, color: STATUS_COLOR.empty },
            ]}
          >
            <span className="text-3xl font-extrabold tabular-nums" data-testid="home-occupancy-percent">%{pct}</span>
            <span className="text-[11px] text-[#94A3B8]">doluluk</span>
          </Ring>
          <dl className="grid flex-1 grid-cols-1 gap-2">
            {stats.map((s) => (
              <div key={s.k} className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-[13px] text-[#94A3B8]">
                  <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                  {s.label}
                </dt>
                <dd className="text-lg font-bold tabular-nums" data-testid={`home-stat-${s.k}`}>
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="flex items-center gap-3 rounded-2xl border border-[#22C55E]/25 bg-[#052E16]/50 p-4" data-testid="home-best-zone">
        <Trophy className="size-5 text-[#4ADE80]" />
        <p className="text-sm text-[#94A3B8]">
          En fazla boş yer: <span className="font-bold text-[#F8FAFC]">{best.name}</span>{" "}
          <span className="font-bold text-[#4ADE80]">({best.empty} boş)</span>
        </p>
      </div>

      <button
        type="button"
        onClick={() => go("map")}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#3B82F6] text-base font-bold text-white shadow-lg shadow-blue-900/30 transition-transform hover:bg-[#2563EB] active:scale-[0.98]"
        data-testid="home-find-on-map-button"
      >
        <MapPin className="size-5" /> Haritadan Park Yeri Bul <ArrowRight className="size-4" />
      </button>

      <section>
        <h2 className="mb-3 text-lg font-bold">Otopark bölgeleri <span className="text-xs font-medium text-[#94A3B8]">· haritada görmek için dokunun</span></h2>
        <div className="grid grid-cols-2 gap-3">
          {zones.map((z) => {
            const freePct = z.capacity ? (z.empty / z.capacity) * 100 : 0;
            return (
              <button
                type="button"
                key={z.id}
                onClick={() => openZone(z.id)}
                aria-label={`${z.name} bölgesini haritada göster`}
                className="rounded-2xl border border-slate-700/40 bg-[#172033] p-4 text-left transition-transform hover:border-[#3B82F6]/50 active:scale-[0.98]"
                data-testid={`zone-card-${z.id}`}
              >
                <p className="text-sm font-semibold">{z.name}</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#4ADE80]" data-testid={`zone-card-${z.id}-empty`}>
                  {z.empty}
                  <span className="text-sm font-medium text-[#94A3B8]"> / {z.capacity} boş</span>
                </p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EF4444]/70">
                  <div className="h-full rounded-full bg-[#22C55E]" style={{ width: `${freePct}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-[#94A3B8]">
                  Dolu {z.occupied}
                  {z.reserved > 0 && ` · Rezerve ${z.reserved}`}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <p className="text-center text-[12px] text-[#94A3B8]" data-testid="home-device-note">
        Doluluk ve rezervasyon bilgileri yalnızca bu cihazda geçerlidir (demo). Gerçek zamanlı ortak doluluk sistemi değildir.
      </p>
    </div>
  );
}
