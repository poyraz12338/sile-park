import { useState } from "react";
import { History, Info, LogOut, RotateCcw, WifiOff } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DEMO, useStore } from "@/lib/store";
import { dateTime, hms } from "@/lib/format";
import { isOfflineReady } from "@/lib/pwa";
import { TOTAL_CAPACITY } from "@/lib/parking";
import { toast } from "sonner";

export default function ProfileTab() {
  const { data, reset, logout } = useStore();
  const [confirm, setConfirm] = useState(false);

  return (
    <div className="space-y-4 px-4 pb-6">
      <h1 className="pt-2 text-2xl font-extrabold">Profil</h1>

      <div className="flex items-center gap-4 rounded-3xl border border-slate-700/40 bg-[#172033] p-5" data-testid="profile-card">
        <div className="flex size-14 items-center justify-center rounded-full bg-[#1E3A8A] text-xl font-bold text-[#93C5FD]">DÖ</div>
        <div>
          <p className="text-lg font-bold" data-testid="profile-name">{DEMO.name}</p>
          <p className="text-sm text-[#94A3B8]" data-testid="profile-student-no">Öğrenci No: {DEMO.studentNo}</p>
        </div>
      </div>

      <section className="rounded-3xl border border-slate-700/40 bg-[#172033] p-5" data-testid="profile-history">
        <h2 className="mb-3 flex items-center gap-2 font-bold">
          <History className="size-4" /> Park geçmişi
        </h2>
        {data.history.length === 0 ? (
          <p className="text-sm text-[#94A3B8]" data-testid="profile-history-empty">Henüz tamamlanmış park işlemi yok.</p>
        ) : (
          <ul className="divide-y divide-slate-700/50">
            {data.history.map((h) => (
              <li key={h.id} className="flex items-center justify-between py-2.5" data-testid="profile-history-item">
                <div>
                  <p className="font-mono text-sm font-bold">{h.slotId}</p>
                  <p className="text-xs text-[#94A3B8]">
                    {h.zoneName} · {dateTime(h.parkedAt)}
                  </p>
                </div>
                <span className="font-mono text-sm tabular-nums text-[#94A3B8]">{hms(h.leftAt - h.parkedAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2 rounded-3xl border border-slate-700/40 bg-[#172033] p-5 text-sm text-[#94A3B8]" data-testid="profile-about">
        <h2 className="flex items-center gap-2 font-bold text-[#F8FAFC]">
          <Info className="size-4" /> Uygulama hakkında
        </h2>
        <p>
          IşıkPark, Işık Üniversitesi Şile Kampüsü için hazırlanmış bir öğrenci projesidir (sürüm 1.0). Kampüste 6 bölge, 22
          park çizgisi ve {TOTAL_CAPACITY} araçlık kapasite bulunur.
        </p>
        <p>
          Tüm doluluk, rezervasyon ve geçmiş bilgileri yalnızca bu cihazda (LocalStorage) saklanır ve yalnızca bu cihazda
          geçerlidir. Gerçek zamanlı ortak bir doluluk sistemi değildir. Giriş sistemi demo amaçlıdır.
        </p>
        <p className="flex items-center gap-2" data-testid="profile-offline-status">
          <WifiOff className="size-4" /> Çevrimdışı kullanım: {isOfflineReady() ? "Hazır" : "Hazırlanıyor / yalnızca yayın sürümünde"}
        </p>
      </section>

      <button
        type="button"
        onClick={() => setConfirm(true)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#F59E0B]/40 font-bold text-[#FBBF24] transition-transform active:scale-[0.98]"
        data-testid="profile-reset-button"
      >
        <RotateCcw className="size-4" /> Demo verilerini sıfırla
      </button>
      <button
        type="button"
        onClick={logout}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-slate-600 font-bold text-[#F8FAFC] transition-transform active:scale-[0.98]"
        data-testid="profile-logout-button"
      >
        <LogOut className="size-4" /> Çıkış yap
      </button>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="border-slate-700 bg-[#172033] text-[#F8FAFC]" data-testid="reset-confirm-dialog">
          <DialogHeader>
            <DialogTitle>Demo verileri sıfırlansın mı?</DialogTitle>
            <DialogDescription className="text-[#94A3B8]">
              Tüm park durumları başlangıç değerlerine döner; aktif rezervasyon/park işlemi ve park geçmişi silinir.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)} data-testid="reset-cancel-button">
              Vazgeç
            </Button>
            <Button
              className="bg-[#EF4444] text-white hover:bg-[#DC2626]"
              onClick={() => {
                reset();
                setConfirm(false);
                toast.success("Demo verileri sıfırlandı.");
              }}
              data-testid="reset-confirm-button"
            >
              Sıfırla
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
