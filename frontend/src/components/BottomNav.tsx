import { Car, Home, Map, User } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tab = "home" | "map" | "park" | "profile";

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Ana Sayfa", icon: Home },
  { id: "map", label: "Harita", icon: Map },
  { id: "park", label: "Park Yerim", icon: Car },
  { id: "profile", label: "Profil", icon: User },
];

export default function BottomNav({ tab, onChange, hasActive }: { tab: Tab; onChange: (t: Tab) => void; hasActive: boolean }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/80 bg-[#0B1120]/90 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      data-testid="bottom-nav"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              data-testid={`nav-tab-${id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-150",
                active ? "text-[#3B82F6]" : "text-slate-500 hover:text-slate-300",
              )}
            >
              <span className={cn("relative rounded-full px-4 py-1 transition-colors", active && "bg-[#3B82F6]/15")}>
                <Icon className="size-5" />
                {id === "park" && hasActive && (
                  <span className="absolute right-2 top-0.5 size-2 rounded-full bg-[#F59E0B]" data-testid="nav-active-dot" />
                )}
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
