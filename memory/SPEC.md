# IşıkPark – SPEC
Frontend-only PWA (no backend used). All state in LocalStorage key `isikpark_data_v1` ({slots: Record<id,'empty'|'occupied'|'reserved'>, active, history}); auth flag `isikpark_auth` (local or session storage).
- Demo login: 20260001 / 00000000000 only.
- Data: src/data/parkLines.ts (6 zones, 22 lines, 485 slots generated in src/lib/parking.ts; IDs like SFL-05A-001, AY-12-001). Unverified lines: 4,10,14,16,17.
- Seed per zone: SFL 142 free, AY 48, UY 18, DK 52, MY(Mavi Yurtlar) 45, AT 7 → 312 free / 173 occupied.
- Flow: map (SVG, pinch/zoom, line tap → plan sheet) → Rezerve Et (10 min, expiresAt timestamp) → Park Yerim (Park Ettim / İptal) → parked timer → Otoparktan Ayrıldım → history.
- Tabs: home, map, park, profile (state in AppShell; single Route "*").
- Home zone cards (zone-card-<ID>) open the map zoomed to that zone (detail mode, slots tappable).
- SW: public/sw.js + src/lib/pwa.ts (prod build only). vite base "./" for GitHub Pages.
