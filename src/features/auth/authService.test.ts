import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAuthService } from "./authService";

function makeMockClient(overrides: Record<string, unknown> = {}) {
  return {
    auth: {
      signInWithPassword: vi.fn().mockResolvedValue({ error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
      ...((overrides.auth as object) ?? {}),
    },
    rpc: vi.fn().mockResolvedValue({ data: false, error: null }),
    ...overrides,
  } as unknown as SupabaseClient;
}

describe("authService.signInWithPassword", () => {
  it("returns no error on a successful sign-in", async () => {
    const client = makeMockClient();
    const service = createAuthService(client);

    const result = await service.signInWithPassword(
      "staff@priba.tn",
      "correct-password",
    );

    expect(result).toEqual({ error: null });
    expect(client.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "staff@priba.tn",
      password: "correct-password",
    });
  });

  it("surfaces the Supabase error message on failure", async () => {
    const client = makeMockClient({
      auth: {
        signInWithPassword: vi
          .fn()
          .mockResolvedValue({ error: { message: "Invalid login credentials" } }),
      },
    });
    const service = createAuthService(client);

    const result = await service.signInWithPassword("staff@priba.tn", "wrong");

    expect(result).toEqual({ error: "Invalid login credentials" });
  });
});

describe("authService.checkIsPribaStaff", () => {
  it("returns true when the RPC confirms entreprise access", async () => {
    const client = makeMockClient({
      rpc: vi.fn().mockResolvedValue({ data: true, error: null }),
    });
    const service = createAuthService(client);

    await expect(service.checkIsPribaStaff()).resolves.toBe(true);
    expect(client.rpc).toHaveBeenCalledWith("user_can_access_entreprise", {
      p_entreprise: "priba",
    });
  });

  it("returns false when the RPC reports no access", async () => {
    const client = makeMockClient({
      rpc: vi.fn().mockResolvedValue({ data: false, error: null }),
    });
    const service = createAuthService(client);

    await expect(service.checkIsPribaStaff()).resolves.toBe(false);
  });

  it("fails closed (returns false) when the RPC call errors", async () => {
    const client = makeMockClient({
      rpc: vi.fn().mockResolvedValue({
        data: null,
        error: { message: "connection lost" },
      }),
    });
    const service = createAuthService(client);

    await expect(service.checkIsPribaStaff()).resolves.toBe(false);
  });
});

describe("authService.onAuthStateChange", () => {
  it("forwards session updates and returns an unsubscribe function", () => {
    const unsubscribe = vi.fn();
    const captured: {
      cb?: (event: string, session: unknown) => void;
    } = {};

    const client = makeMockClient({
      auth: {
        onAuthStateChange: vi.fn((cb: (event: string, session: unknown) => void) => {
          captured.cb = cb;
          return { data: { subscription: { unsubscribe } } };
        }),
      },
    });
    const service = createAuthService(client);
    const callback = vi.fn();

    const stop = service.onAuthStateChange(callback);
    captured.cb?.("SIGNED_IN", { user: { id: "1" } });

    expect(callback).toHaveBeenCalledWith({ user: { id: "1" } });

    stop();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
