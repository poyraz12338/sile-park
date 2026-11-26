import { useState } from "react";
import { Lock, ParkingSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

export default function LoginScreen() {
  const { login, rememberedNo } = useStore();
  const [no, setNo] = useState(rememberedNo);
  const [idNo, setIdNo] = useState("");
  const [remember, setRemember] = useState(Boolean(rememberedNo));
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(no, idNo, remember)) setError("Öğrenci numarası veya demo kimlik numarası hatalı.");
  };

  return (
    <div className="safe-top mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 pb-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-[#3B82F6] shadow-lg shadow-blue-900/40">
          <ParkingSquare className="size-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight" data-testid="login-title">IşıkPark</h1>
          <p className="text-sm text-[#94A3B8]">Işık Üniversitesi Şile Kampüsü</p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4 rounded-3xl border border-slate-700/50 bg-[#172033] p-5" data-testid="login-form">
        <h2 className="text-lg font-bold">Öğrenci Girişi</h2>
        <div className="space-y-2">
          <Label htmlFor="student-no">Öğrenci numarası</Label>
          <Input
            id="student-no"
            inputMode="numeric"
            autoComplete="username"
            placeholder="2026xxxx"
            value={no}
            onChange={(e) => setNo(e.target.value)}
            className="h-12 rounded-xl border-slate-700 bg-[#0B1120] text-base"
            data-testid="login-student-no-input"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="demo-id">Demo kimlik numarası</Label>
          <Input
            id="demo-id"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            placeholder="•••••••••••"
            value={idNo}
            onChange={(e) => setIdNo(e.target.value)}
            className="h-12 rounded-xl border-slate-700 bg-[#0B1120] text-base"
            data-testid="login-demo-id-input"
          />
        </div>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-[#94A3B8]">
          <Checkbox checked={remember} onCheckedChange={(v) => setRemember(Boolean(v))} data-testid="login-remember-checkbox" />
          Beni hatırla
        </label>
        {error && (
          <p className="rounded-xl bg-[#450A0A] px-3 py-2 text-sm text-[#F87171]" role="alert" data-testid="login-error">
            {error}
          </p>
        )}
        <Button type="submit" className="h-12 w-full rounded-xl bg-[#3B82F6] text-base font-bold text-white hover:bg-[#2563EB] active:scale-[0.98] transition-transform" data-testid="login-submit-button">
          <Lock className="size-4" /> Giriş yap
        </Button>
      </form>

    </div>
  );
}
