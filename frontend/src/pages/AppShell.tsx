import { useState } from "react";
import BottomNav, { type Tab } from "@/components/BottomNav";
import LoginScreen from "@/components/LoginScreen";
import HomeTab from "@/components/HomeTab";
import MapTab from "@/components/MapTab";
import ParkTab from "@/components/ParkTab";
import ProfileTab from "@/components/ProfileTab";
import { useStore } from "@/lib/store";
import type { ZoneId } from "@/data/parkLines";

export default function AppShell() {
  const { loggedIn, data } = useStore();
  const [tab, setTabRaw] = useState<Tab>("home");
  const [focus, setFocus] = useState<ZoneId | null>(null);
  const setTab = (t: Tab) => {
    setFocus(null);
    setTabRaw(t);
  };

  if (!loggedIn) return <LoginScreen />;

  return (
    <div className="mx-auto min-h-dvh max-w-md">
      {tab === "map" ? (
        <MapTab focus={focus} onReserved={() => setTab("park")} />
      ) : (
        <main className="safe-top pb-[calc(env(safe-area-inset-bottom)+5rem)]" key={tab}>
          {tab === "home" && <HomeTab
              go={setTab}
              openZone={(z) => {
                setFocus(z);
                setTabRaw("map");
              }}
            />}
          {tab === "park" && <ParkTab go={setTab} />}
          {tab === "profile" && <ProfileTab />}
        </main>
      )}
      <BottomNav tab={tab} onChange={setTab} hasActive={Boolean(data.active)} />
    </div>
  );
}
