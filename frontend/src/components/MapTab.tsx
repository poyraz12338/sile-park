import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Maximize2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { BUILDINGS, LOTS, MAP_H, MAP_W, ROADS } from "@/data/campusSketch";
import { LINES, ZONES, type ZoneId } from "@/data/parkLines";
import {
  LINE_BY_NO,
  LINE_PATHS,
  SLOTS,
  SLOTS_BY_LINE,
  SLOT_BY_ID,
  STATUS_COLOR,
  STATUS_LABEL,
  UNVERIFIED_LINES,
  smooth,
  toPath,
  zoneName,
  type P,
} from "@/lib/parking";
import { useStore, type SlotStatus } from "@/lib/store";
import { cn } from "@/lib/utils";

const DETAIL_ZOOM = 2.5; // bu yakınlaştırma oranından sonra tek tek park yerleri seçilebilir
const ROAD_PATHS = ROADS.map((r) => toPath(smooth(r as P[], 8)));
const LOT_PATHS = LOTS.map((l) => toPath(l as P[]) + " Z");
const LINE_D = new Map(LINES.map((l) => [l.no, toPath(LINE_PATHS.get(l.no)!)]));

const Legend = () => (
  <div className="flex flex-wrap gap-x-3 gap-y-1" data-testid="map-legend">
    {(["empty", "occupied", "reserved", "selected"] as const).map((k) => (
      <span key={k} className="flex items-center gap-1.5 text-[12px] text-[#94A3B8]">
        <span className="size-3 rounded-[3px]" style={{ background: STATUS_COLOR[k] }} />
        {STATUS_LABEL[k]}
      </span>
    ))}
  </div>
);

const SlotsLayer = memo(function SlotsLayer({
  slots,
  selected,
  interactive,
  onPick,
}: {
  slots: Record<string, SlotStatus>;
  selected: string | null;
  interactive: boolean;
  onPick: (id: string) => void;
}) {
  return (
    <g style={{ pointerEvents: interactive ? "auto" : "none" }}>
      {SLOTS.map((s) => {
        const st = slots[s.id];
        const isSel = s.id === selected;
        return (
          <rect
            key={s.id}
            x={-s.w / 2}
            y={-s.h / 2}
            width={s.w}
            height={s.h}
            rx={1.2}
            transform={`translate(${s.cx.toFixed(1)} ${s.cy.toFixed(1)}) rotate(${s.angle.toFixed(1)})`}
            fill={isSel ? STATUS_COLOR.selected : STATUS_COLOR[st]}
            stroke={isSel ? "#F8FAFC" : "#0B1120"}
            strokeWidth={isSel ? 1.6 : 0.6}
            data-testid={`map-slot-${s.id}`}
            aria-label={`${s.id} ${STATUS_LABEL[st]}`}
            style={{ cursor: interactive ? "pointer" : undefined }}
            onClick={() => onPick(s.id)}
          />
        );
      })}
    </g>
  );
});

export default function MapTab({ onReserved, focus }: { onReserved: () => void; focus?: ZoneId | null }) {
  const { data, zones, reserve } = useStore();
  const wrap = useRef<HTMLDivElement>(null);
  const base = useRef(0.25);
  const [view, setView] = useState({ k: 0.25, x: 0, y: 0 });
  const [sheetLine, setSheetLine] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);

  const fit = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const k = Math.min(width / MAP_W, height / MAP_H);
    base.current = k;
    setView({ k, x: (width - MAP_W * k) / 2, y: (height - MAP_H * k) / 2 });
  }, []);

  // Seçilen bölgeye yakınlaştır (ana sayfadaki bölge kartından gelindiğinde)
  const focusZone = useCallback((zone: ZoneId) => {
    const el = wrap.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const zs = SLOTS.filter((s) => s.zone === zone);
    const xs = zs.map((s) => s.cx);
    const ys = zs.map((s) => s.cy);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const pad = 40;
    const fitK = Math.min(width / (x1 - x0 + pad * 2), height / (y1 - y0 + pad * 2));
    const k = Math.min(Math.max(fitK, base.current * DETAIL_ZOOM), base.current * 14);
    // Tamamı sığmıyorsa park yerlerinin yoğun olduğu kısma (medyan) odaklan
    const fits = k <= fitK;
    const med = (a: number[]) => [...a].sort((m, n) => m - n)[Math.floor(a.length / 2)];
    const cx = fits ? (x0 + x1) / 2 : med(xs);
    const cy = fits ? (y0 + y1) / 2 : med(ys);
    setView({ k, x: width / 2 - cx * k, y: height / 2 - cy * k });
  }, []);

  useLayoutEffect(() => {
    fit();
    if (focus) focusZone(focus);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [fit, focus, focusZone]);

  const zoomAt = useCallback((cx: number, cy: number, factor: number) => {
    setView((v) => {
      const k = Math.min(Math.max(v.k * factor, base.current * 0.8), base.current * 14);
      const f = k / v.k;
      return { k, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f };
    });
  }, []);

  const local = (e: React.PointerEvent | React.WheelEvent) => {
    const r = wrap.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onDown = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 1) moved.current = 0;
  };
  const onMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const cur = local(e);
    if (pointers.current.size === 1) {
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      moved.current += Math.abs(dx) + Math.abs(dy);
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
    } else if (pointers.current.size === 2) {
      const other = [...pointers.current.entries()].find(([id]) => id !== e.pointerId)![1];
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y);
      const d1 = Math.hypot(cur.x - other.x, cur.y - other.y);
      moved.current += 100;
      if (d0 > 0) zoomAt((cur.x + other.x) / 2, (cur.y + other.y) / 2, d1 / d0);
    }
    pointers.current.set(e.pointerId, cur);
  };
  const onUp = (e: React.PointerEvent) => pointers.current.delete(e.pointerId);

  const isTap = () => moved.current < 8;
  const ratio = view.k / base.current;
  const detail = ratio >= DETAIL_ZOOM;

  const pickSlot = useCallback((id: string) => {
    if (moved.current >= 8) return;
    const s = SLOT_BY_ID.get(id)!;
    setSelected(id);
    setSheetLine(s.line);
  }, []);

  const center = () => {
    const r = wrap.current!.getBoundingClientRect();
    return { x: r.width / 2, y: r.height / 2 };
  };

  const zoneFree = useMemo(() => new Map(zones.map((z) => [z.id, z.empty])), [zones]);

  const line = sheetLine ? LINE_BY_NO.get(sheetLine) : undefined;
  const lineSlots = sheetLine ? SLOTS_BY_LINE.get(sheetLine)! : [];
  const sel = selected ? SLOT_BY_ID.get(selected) : undefined;
  const selStatus = selected ? data.slots[selected] : undefined;

  const doReserve = () => {
    if (!selected) return;
    const err = reserve(selected);
    if (err) {
      toast.error(err);
      return;
    }
    toast.success(`${selected} 10 dakikalığına rezerve edildi.`);
    setSheetLine(null);
    setSelected(null);
    onReserved();
  };

  return (
    <div className="fixed inset-x-0 top-0 mx-auto flex max-w-md flex-col" style={{ bottom: "calc(env(safe-area-inset-bottom) + 4rem)" }}>
      <div className="safe-top space-y-2 px-4 pb-2">
        <div className="flex items-end justify-between">
          <h1 className="text-2xl font-extrabold">Harita</h1>
          <span className="text-[12px] text-[#94A3B8]" data-testid="map-zoom-hint">
            {detail ? "Park yerine dokunun" : "Yakınlaştırın veya çizgiye dokunun"}
          </span>
        </div>
        <Legend />
      </div>

      <div ref={wrap} className="relative flex-1 overflow-hidden bg-[#0D1527]" data-testid="map-canvas">
        <svg
          width="100%"
          height="100%"
          style={{ touchAction: "none", display: "block" }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={onUp}
          onWheel={(e) => {
            const p = local(e);
            zoomAt(p.x, p.y, e.deltaY < 0 ? 1.15 : 1 / 1.15);
          }}
          role="img"
          aria-label="Işık Üniversitesi Şile Kampüsü otopark krokisi"
        >
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <rect width={MAP_W} height={MAP_H} rx={24} fill="#101A2E" />
            {LOT_PATHS.map((d, i) => (
              <path key={i} d={d} fill="#1A2540" stroke="#26324D" strokeWidth={3} />
            ))}
            {ROAD_PATHS.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="#24304A" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {BUILDINGS.map((b) => (
              <g key={b.label} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
                <rect width={b.w} height={b.h} rx={8} fill="#1C2740" stroke="#2E3B58" strokeWidth={2} />
              </g>
            ))}
            {BUILDINGS.map((b) => (
              <text key={b.label} x={b.x + b.w / 2} y={b.y - 12} textAnchor="middle" fontSize={20} fontWeight={600} fill="#64748B">
                {b.label}
              </text>
            ))}
            {/* park şeritleri */}
            {LINES.map((l) => (
              <path
                key={l.no}
                d={LINE_D.get(l.no)}
                fill="none"
                stroke={l.verified ? "#334155" : "#78350F"}
                strokeWidth={l.rows.length === 2 ? 26 : 18}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            <SlotsLayer slots={data.slots} selected={selected} interactive={detail} onPick={pickSlot} />
            {/* uzak görünüm: çizgiye dokunma alanı */}
            {!detail &&
              LINES.map((l) => (
                <path
                  key={l.no}
                  d={LINE_D.get(l.no)}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={40}
                  strokeLinecap="round"
                  style={{ cursor: "pointer" }}
                  data-testid={`map-line-hit-${l.no}`}
                  onClick={() => {
                    if (!isTap()) return;
                    setSelected(null);
                    setSheetLine(l.no);
                  }}
                />
              ))}
            {/* çizgi numaraları */}
            {ratio >= 1.6 &&
              LINES.map((l) => {
                const p = l.points[0];
                return (
                  <g
                    key={l.no}
                    transform={`translate(${p[0]} ${p[1]}) scale(${1 / view.k})`}
                    style={{ cursor: "pointer" }}
                    data-testid={`map-line-label-${l.no}`}
                    onClick={() => {
                      if (!isTap()) return;
                      setSelected(null);
                      setSheetLine(l.no);
                    }}
                  >
                    <circle r={11} cx={-12} cy={-12} fill={l.verified ? "#172033" : "#451A03"} stroke={l.verified ? "#3B82F6" : "#F59E0B"} strokeWidth={1.5} />
                    <text x={-12} y={-8} textAnchor="middle" fontSize={11} fontWeight={700} fill="#F8FAFC">
                      {l.no}
                    </text>
                  </g>
                );
              })}
            {/* uzak görünüm: bölge rozetleri */}
            {!detail &&
              ZONES.map((z) => (
                <g key={z.id} transform={`translate(${z.badge[0]} ${z.badge[1]}) scale(${1 / view.k})`} style={{ pointerEvents: "none" }} data-testid={`map-zone-badge-${z.id}`}>
                  <rect x={-50} y={-17} width={100} height={34} rx={17} fill="#172033" fillOpacity={0.92} stroke="#334155" />
                  <text y={-3} textAnchor="middle" fontSize={10} fontWeight={600} fill="#94A3B8">
                    {z.name}
                  </text>
                  <text y={11} textAnchor="middle" fontSize={11} fontWeight={800} fill="#4ADE80">
                    {zoneFree.get(z.id)} boş
                  </text>
                </g>
              ))}
          </g>
        </svg>

        <div className="absolute right-3 top-3 flex flex-col gap-2">
          {[
            { id: "in", icon: Plus, fn: () => zoomAt(center().x, center().y, 1.6), label: "Yakınlaştır" },
            { id: "out", icon: Minus, fn: () => zoomAt(center().x, center().y, 1 / 1.6), label: "Uzaklaştır" },
            { id: "fit", icon: Maximize2, fn: fit, label: "Tüm kampüs" },
          ].map(({ id, icon: Icon, fn, label }) => (
            <button
              key={id}
              type="button"
              onClick={fn}
              aria-label={label}
              className="flex size-11 items-center justify-center rounded-xl border border-slate-700/60 bg-[#172033]/95 text-[#F8FAFC] transition-transform active:scale-95"
              data-testid={`map-zoom-${id}-button`}
            >
              <Icon className="size-5" />
            </button>
          ))}
        </div>

        {UNVERIFIED_LINES.length > 0 && (
          <div className="absolute inset-x-3 bottom-3 flex items-start gap-2 rounded-xl border border-[#F59E0B]/30 bg-[#172033]/95 p-2.5 text-[11px] leading-snug text-[#FBBF24]" data-testid="map-unverified-note">
            <AlertTriangle className="mt-px size-3.5 shrink-0" />
            <span>
              Konumu doğrulanması gereken çizgiler: {UNVERIFIED_LINES.map((l) => l.no).join(", ")}. Harita yaklaşık bir krokidir; doluluk yalnızca bu cihazda geçerlidir.
            </span>
          </div>
        )}
      </div>

      <Sheet
        open={sheetLine !== null}
        onOpenChange={(o) => {
          if (!o) {
            setSheetLine(null);
            setSelected(null);
          }
        }}
      >
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl border-slate-700 bg-[#172033] text-[#F8FAFC]" data-testid="line-sheet">
          {line && (
            <>
              <SheetHeader className="pb-0">
                <SheetTitle className="text-xl text-[#F8FAFC]" data-testid="line-sheet-title">
                  Çizgi {line.no} · {zoneName(line.zone)}
                </SheetTitle>
                <SheetDescription className="text-[#94A3B8]">
                  {lineSlots.length} park yeri · {lineSlots.filter((s) => data.slots[s.id] === "empty").length} boş
                  {line.rows.length === 2 && " · çift sıra"}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-4 px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
                {!line.verified && (
                  <p className="rounded-xl bg-[#451A03] p-2.5 text-xs text-[#FBBF24]" data-testid="line-sheet-unverified">
                    ⚠ Bu çizginin konumu doğrulanmalı. {line.note}
                  </p>
                )}
                <Legend />
                {line.rows.map((row) => {
                  const rs = lineSlots.filter((s) => s.row === row.suffix);
                  return (
                    <div key={row.suffix || "single"}>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#94A3B8]">
                        {row.label} ({row.count})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {rs.map((s) => {
                          const st = data.slots[s.id];
                          const isSel = s.id === selected;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setSelected(s.id)}
                              aria-label={`${s.id} ${STATUS_LABEL[st]}`}
                              className={cn(
                                "flex h-9 w-8 items-center justify-center rounded-md text-[11px] font-bold text-[#0B1120] transition-transform active:scale-95",
                                isSel && "ring-2 ring-white",
                              )}
                              style={{ background: isSel ? STATUS_COLOR.selected : STATUS_COLOR[st], color: isSel ? "#fff" : undefined }}
                              data-testid={`plan-slot-${s.id}`}
                            >
                              {s.index}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {sel && selStatus ? (
                  <div className="rounded-2xl border border-slate-700/60 bg-[#0B1120] p-4" data-testid="slot-detail-panel">
                    <div className="grid grid-cols-2 gap-y-2 text-sm">
                      <span className="text-[#94A3B8]">Bölge</span>
                      <span className="text-right font-semibold" data-testid="slot-detail-zone">{zoneName(sel.zone)}</span>
                      <span className="text-[#94A3B8]">Park yeri</span>
                      <span className="text-right font-mono font-bold" data-testid="slot-detail-id">{sel.id}</span>
                      <span className="text-[#94A3B8]">Durum</span>
                      <span className="text-right">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                          style={{ background: `${STATUS_COLOR[selStatus]}22`, color: STATUS_COLOR[selStatus] }}
                          data-testid="slot-detail-status"
                        >
                          ● {STATUS_LABEL[selStatus]}
                        </span>
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={selStatus !== "empty" || Boolean(data.active)}
                      onClick={doReserve}
                      className="mt-4 h-12 w-full rounded-xl bg-[#3B82F6] font-bold text-white transition-transform hover:bg-[#2563EB] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                      data-testid="slot-reserve-button"
                    >
                      Rezerve Et
                    </button>
                    {selStatus !== "empty" && <p className="mt-2 text-center text-xs text-[#94A3B8]">Yalnızca boş park yerleri rezerve edilebilir.</p>}
                    {selStatus === "empty" && data.active && (
                      <p className="mt-2 text-center text-xs text-[#FBBF24]" data-testid="slot-active-warning">
                        Zaten aktif bir rezervasyonunuz veya park işleminiz var.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-center text-sm text-[#94A3B8]">Ayrıntı için bir park yerine dokunun.</p>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
