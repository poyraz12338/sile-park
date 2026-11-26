import { toast } from "sonner";

const CACHE = "isikpark-v1";
const READY_KEY = "isikpark_offline_ready";

export const isOfflineReady = () => localStorage.getItem(READY_KEY) === "1";

/** Service Worker kaydı + ilk yüklemede yüklenen tüm dosyaların önbelleğe alınması */
export function registerPWA() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js", { scope: "./" });
      await navigator.serviceWorker.ready;
      await new Promise((r) => setTimeout(r, 2500));
      const urls = new Set<string>([new URL("./", location.href).href, new URL("./index.html", location.href).href]);
      for (const e of performance.getEntriesByType("resource")) {
        if (e.name.startsWith(location.origin)) urls.add(e.name.split("#")[0]);
      }
      const cache = await caches.open(CACHE);
      await Promise.all([...urls].map((u) => cache.add(u).catch(() => undefined)));
      if (!isOfflineReady()) {
        localStorage.setItem(READY_KEY, "1");
        toast.success("Çevrimdışı kullanım hazır. IşıkPark artık internetsiz de çalışır.");
      }
    } catch {
      /* SW desteklenmiyor */
    }
  });
}
