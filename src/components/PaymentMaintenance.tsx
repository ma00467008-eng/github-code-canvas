import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";
import { getPaymentMaintLive } from "@/lib/payment-maint.functions";

// One maintenance switch, turned on from Admin > Settings.
// When it is on, Deposit, Withdraw, Deposit history and Withdrawal history
// all show only "SERVICE WILL BE AVAILABLE SOON".
// Saved in site_settings under this key. deposit / withdraw are saved too
// (same value) so the database keeps blocking new deposits and withdrawals.
export const PAYMENT_MAINT_KEY = "winzo_admin_payment_maintenance";

export const MAINT_TEXT = "SERVICE WILL BE AVAILABLE SOON";

export type PaymentMaint = { enabled: boolean; deposit: boolean; withdraw: boolean; message: string };

const DEFAULT: PaymentMaint = { enabled: false, deposit: false, withdraw: false, message: "" };

const norm = (v: any): PaymentMaint => {
  const on = typeof v?.enabled === "boolean" ? v.enabled : !!(v?.deposit || v?.withdraw);
  return { enabled: on, deposit: on, withdraw: on, message: "" };
};

export function readPaymentMaint(): PaymentMaint {
  try {
    return norm(JSON.parse(localStorage.getItem(PAYMENT_MAINT_KEY) || "null"));
  } catch {
    return DEFAULT;
  }
}

// Public copy of the switch, kept inside the public games settings row so every
// device can read it even when the private setting or the server check is unavailable.
export const PAYMENT_MAINT_MIRROR = "__payment_maintenance__";

function cache(v: PaymentMaint) {
  const before = localStorage.getItem(PAYMENT_MAINT_KEY);
  const after = JSON.stringify(v);
  localStorage.setItem(PAYMENT_MAINT_KEY, after);
  if (before !== after) window.dispatchEvent(new Event("winzo-payment-maint"));
}

/** Reads the public copy. Returns undefined when it can't be read or was never saved. */
async function readMirror(): Promise<PaymentMaint | undefined> {
  try {
    const { data, error } = await (supabase as any).from("site_settings").select("value").eq("key", "winzo_admin_games_config").maybeSingle();
    if (error) return undefined;
    const m = data?.value?.[PAYMENT_MAINT_MIRROR];
    if (!m || typeof m !== "object") return undefined;
    return norm(m);
  } catch {
    return undefined;
  }
}

/** Reads the latest switch and caches it. Public copy first, then the server check. */
export async function fetchPaymentMaint(): Promise<PaymentMaint> {
  const mirror = await readMirror();
  if (mirror) { cache(mirror); return mirror; }
  try {
    // players can't read the private setting directly, so ask the server
    const r = await getPaymentMaintLive();
    if (r.ok) { const v = norm(r); cache(v); return v; }
  } catch {}
  return readPaymentMaint();
}

/** Current maintenance state. Checks on start, every 15 s, when the tab is shown again, and each time `recheck` changes (e.g. when a page opens). */
export function usePaymentMaint(recheck?: unknown): PaymentMaint {
  const [m, setM] = useState<PaymentMaint>(DEFAULT);
  useEffect(() => {
    const sync = () => setM(readPaymentMaint());
    sync();
    const check = () => { fetchPaymentMaint().then(setM); };
    const t = setInterval(check, 15000);
    const onShow = () => { if (document.visibilityState === "visible") check(); };
    const onStorage = (e: StorageEvent) => { if (!e.key || e.key === PAYMENT_MAINT_KEY) sync(); };
    window.addEventListener("winzo-payment-maint", sync);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onShow);
    return () => {
      clearInterval(t);
      window.removeEventListener("winzo-payment-maint", sync);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, []);
  useEffect(() => { fetchPaymentMaint().then(setM); }, [recheck]);
  return m;
}

/** Full-screen notice shown instead of Deposit, Withdraw and both history pages: only the text, plus a small back arrow. */
export function MaintenancePage({ onClose }: { title?: string; message?: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[300] flex justify-center bg-[#EBF2FB]">
      <div className="relative w-full max-w-md h-full flex items-center justify-center bg-[#EBF2FB] px-6">
        <button onClick={onClose} aria-label="Back" className="absolute left-[13px] top-0 h-[49px] w-8 flex items-center text-[#04060A]">
          <svg viewBox="0 0 24 24" className="w-[19px] h-[19px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="text-center text-[#04060A] text-[20px] font-bold tracking-wide leading-snug">{MAINT_TEXT}</div>
      </div>
    </div>
  );
}

/** Admin > Settings block: one maintenance switch for deposit, withdrawal and both history pages. */
export function PaymentMaintenanceSettings() {
  const [m, setM] = useState<PaymentMaint>(DEFAULT);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => { fetchPaymentMaint().then(setM); }, []);

  const save = async (on: boolean) => {
    const prev = m;
    const next: PaymentMaint = { enabled: on, deposit: on, withdraw: on, message: "" };
    setM(next);
    setSaving(true);
    setNote("");
    const { adminSaveSetting } = await import("@/lib/server-wallet");
    // 1) private setting (the database uses it to block deposits / withdrawals)
    const r = await adminSaveSetting(PAYMENT_MAINT_KEY, next);
    if (!r.ok) { setSaving(false); setM(prev); setNote("Not saved: " + (r.message || r.error)); return; }
    // 2) public copy every player's device reads
    const { data } = await (supabase as any).from("site_settings").select("value").eq("key", "winzo_admin_games_config").maybeSingle();
    const games = data?.value && typeof data.value === "object" && !Array.isArray(data.value) ? data.value : {};
    const r2 = await adminSaveSetting("winzo_admin_games_config", { ...games, [PAYMENT_MAINT_MIRROR]: { enabled: on } });
    setSaving(false);
    cache(next);
    if (!r2.ok) { setNote("Saved, but players may not see it yet: " + (r2.message || r2.error)); return; }
    setNote(on ? "Maintenance is ON. Players see it within 15 seconds." : "Maintenance is OFF. Players see it within 15 seconds.");
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between p-3.5 bg-[#17223b] rounded-xl border border-[#263047]">
        <div>
          <div className="text-sm font-semibold text-white">Maintenance</div>
          <div className="text-xs text-[#8290aa]">Deposit, Withdraw, Deposit history and Withdrawal history show only "{MAINT_TEXT}".</div>
        </div>
        <Switch checked={m.enabled} disabled={saving} onCheckedChange={(v) => save(v)} />
      </div>
      {note && <div className="text-[11px] text-[#8290aa] px-1">{note}</div>}
    </div>
  );
}
