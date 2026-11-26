import { Routes, Route } from "react-router-dom";
import AppShell from "@/pages/AppShell";

// Tek ekranlı PWA: sekmeler AppShell içinde yönetilir (GitHub Pages alt klasöründe her yol eşleşir).
export default function App() {
  return (
    <Routes>
      <Route path="*" element={<AppShell />} />
    </Routes>
  );
}
