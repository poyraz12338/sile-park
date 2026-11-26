import { Car, CircleParking, Clock, LogOut, MapPin, X } from "lucide-react";
import Ring from "@/components/Ring";
import { RESERVATION_MS, useNow, useStore } from "@/lib/store";
import { SLOT_BY_ID, STATUS_COLOR, zoneName } from "@/lib/parking";
import { clock, hms, mmss } from "@/lib/format";
import { toast } from "sonner";
import type { Tab } from "@/components/BottomNav";

const btn = "flex h-13 w-full items-center justify-center gap-2 rounded-2xl text-base font-bold transition-transform active:scale-[0.98]";

export default function ParkTab({ go }: { go: (t: Tab) => void }) {
  const { data, park, cancel, leave } = useStore();
  const now = useNow();
  const a = data.active;
  const slot = a ? SLOT_BY_ID.get(a.slotId) : undefined;

  if (!a || !slot) {
    return (
      <div className="px-4 pb-6">
        <h1 className="pt-2 text-2xl font-extrabold">Park Yerim</h1>
        <div className="mt-6 flex flex-col items-center rounded-3xl border border-slate-700/40 bg-[#172033] p-8 text-center" data-testid="park-empty-state">
          <CircleParking className="size-12 text-[#94A3B8]" />
          <p className="mt-3 font-semibold">Aktif rezervasyon veya park işleminiz yok.</p>
          <p className="mt-1 text-sm text-[#94A3B8]">Haritadan boş bir park yeri seçip 10 dakikalığına rezerve edebilirsiniz.</p>
          <button type="button" onClick={() => go("map")} className={`${btn} mt-6 bg-[#3B82F6] text-white`} data-testid="park-go-map-button">
            <MapPin className="size-5" /> Haritaya git
          </button>
        </div>
      </div>
    );
  }

  const header = (
    <div className="rounded-2xl border border-slate-700/40 bg-[#172033] p-4">
      <p className="text-xs uppercase tracking-wide text-[#94A3B8]">Park yeri</p>
      <p className="font-mono text-2xl font-extrabold" data-testid="park-slot-id">{a.slotId}</p>
      <p className="text-sm text-[#94A3B8]" data-testid="park-zone-name">
        {zoneName(slot.zone)} · Çizgi {slot.line}
        {slot.row && ` · ${slot.row} sırası`}
      </p>
    </div>
  );

  if (a.status === "reserved") {
    const remaining = Math.max(0, Math.min(RESERVATION_MS, a.expiresAt - now));
    const low = remaining < 2 * 60 * 1000;
    return (
      <div className="space-y-4 px-4 pb-6">
        <h1 className="pt-2 text-2xl font-extrabold">Park Yerim</h1>
        {header}
        <div className="flex flex-col items-center rounded-3xl border border-[#F59E0B]/30 bg-[#172033] p-6">
          <span className="mb-4 rounded-full bg-[#451A03] px-3 py-1 text-xs font-bold text-[#FBBF24]" data-testid="park-status-badge">
            ● Rezerve
          </span>
          <Ring testId="park-countdown-ring" size={200} stroke={16} total={RESERVATION_MS} segments={[{ value: remaining, color: low ? STATUS_COLOR.occupied : STATUS_COLOR.reserved }]}>
            <span className="font-mono text-4xl font-extrabold tabular-nums" data-testid="park-countdown-text">{mmss(remaining)}</span>
            <span className="text-xs text-[#94A3B8]">kalan süre</span>
          </Ring>
          <p className="mt-4 text-sm text-[#94A3B8]">Rezervasyon bitişi: {clock(a.expiresAt)}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            park();
            toast.success("Park işlemi başladı.");
          }}
          className={`${btn} bg-[#3B82F6] text-white hover:bg-[#2563EB]`}
          data-testid="park-parked-button"
        >
          <Car className="size-5" /> Park Ettim
        </button>
        <button
          type="button"
          onClick={() => {
            cancel();
            toast("Rezervasyon iptal edildi.");
          }}
          className={`${btn} border border-[#EF4444]/40 bg-transparent text-[#F87171]`}
          data-testid="park-cancel-button"
        >
          <X className="size-5" /> Rezervasyonu İptal Et
        </button>
      </div>
    );
  }

  const start = a.parkedAt ?? now;
  return (
    <div className="space-y-4 px-4 pb-6">
      <h1 className="pt-2 text-2xl font-extrabold">Park Yerim</h1>
      {header}
      <div className="rounded-3xl border border-[#EF4444]/30 bg-[#172033] p-6 text-center">
        <span className="rounded-full bg-[#450A0A] px-3 py-1 text-xs font-bold text-[#F87171]" data-testid="park-status-badge">
          ● Park edildi (Dolu)
        </span>
        <p className="mt-5 text-xs uppercase tracking-wide text-[#94A3B8]">Geçen park süresi</p>
        <p className="font-mono text-5xl font-extrabold tabular-nums" data-testid="park-elapsed-text">{hms(now - start)}</p>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-[#94A3B8]" data-testid="park-start-time">
          <Clock className="size-4" /> Başlangıç: {clock(start)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          leave();
          toast.success("Otoparktan ayrıldınız. İşlem geçmişe kaydedildi.");
        }}
        className={`${btn} bg-[#3B82F6] text-white hover:bg-[#2563EB]`}
        data-testid="park-leave-button"
      >
        <LogOut className="size-5" /> Otoparktan Ayrıldım
      </button>
    </div>
  );
}
