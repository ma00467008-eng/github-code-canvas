import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockRpc } = vi.hoisted(() => ({ mockRpc: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: mockRpc },
}));

import { adminAdjustBalance, adminCheckPin, adminDecideDeposit, adminDecideWithdrawal, adminSaveSetting, adminUpdatePlayer, setAdminPinPrompt, setAdminToken } from "@/lib/server-wallet";

describe("admin action PIN boundaries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    setAdminToken("verified-admin-session");
    mockRpc.mockResolvedValue({ data: { ok: true }, error: null });
  });

  it("asks for the PIN before deposit decisions, never for withdrawals", async () => {
    const prompt = vi.fn().mockResolvedValue(true);
    setAdminPinPrompt(prompt);
    await adminDecideWithdrawal("wd-15", true);
    await adminDecideWithdrawal("wd-16", false, "Account mismatch", 250);
    expect(prompt).not.toHaveBeenCalled();
    expect(mockRpc).toHaveBeenNthCalledWith(1, "admin_decide_withdrawal_no_pin", {
      p_token: "verified-admin-session", p_id: "wd-15", p_approve: true, p_reason: "", p_wager: 0,
    });
    expect(mockRpc).toHaveBeenNthCalledWith(2, "admin_decide_withdrawal_no_pin", {
      p_token: "verified-admin-session", p_id: "wd-16", p_approve: false, p_reason: "Account mismatch", p_wager: 250,
    });

    await adminDecideDeposit("dep-42", true);
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(prompt).toHaveBeenLastCalledWith("Deposit decision", "section");
    expect(mockRpc).toHaveBeenNthCalledWith(3, "admin_decide_deposit_no_pin", {
      p_token: "verified-admin-session", p_id: "dep-42", p_approve: true, p_reason: "",
    });
    setAdminPinPrompt(null);
  });

  it("uses the main PIN for settings and the section PIN for users", async () => {
    const prompt = vi.fn().mockResolvedValue(true);
    setAdminPinPrompt(prompt);
    await adminSaveSetting("some_key", { a: 1 });
    expect(prompt).toHaveBeenLastCalledWith("Save settings", "main");
    await adminUpdatePlayer("03000000000", { suspended: true });
    expect(prompt).toHaveBeenLastCalledWith("Update user", "section");
    await adminSaveSetting("other_key", { a: 2 });
    expect(prompt).toHaveBeenCalledTimes(2);
    setAdminPinPrompt(null);
  });

  it("does not save admin changes when the PIN is not entered", async () => {
    setAdminPinPrompt(vi.fn().mockResolvedValue(false));
    const r = await adminSaveSetting("some_key", { a: 1 });
    expect(r.ok).toBe(false);
    expect(mockRpc).not.toHaveBeenCalled();
    setAdminPinPrompt(null);
  });

  it("continues sending the PIN for balance adjustments and QR edits", async () => {
    await adminAdjustBalance("198420", "03000000000", 500, "Manual credit");
    await adminCheckPin("198420");

    expect(mockRpc).toHaveBeenNthCalledWith(1, "admin_adjust_balance", {
      p_token: "verified-admin-session",
      p_pin: "198420",
      p_phone: "03000000000",
      p_delta: 500,
      p_reason: "Manual credit",
    });
    expect(mockRpc).toHaveBeenNthCalledWith(2, "admin_check_pin", {
      p_token: "verified-admin-session",
      p_pin: "198420",
    });
  });
});