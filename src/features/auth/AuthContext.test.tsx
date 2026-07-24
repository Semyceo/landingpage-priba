import { act, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";

const { authServiceMock } = vi.hoisted(() => ({
  authServiceMock: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    checkIsPribaStaff: vi.fn(),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
  },
}));

vi.mock("@/features/auth/authService", () => ({
  authService: authServiceMock,
}));

function Probe() {
  const { session, isStaff, isLoading } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="staff">{String(isStaff)}</span>
      <span data-testid="session">{session ? session.user.id : "none"}</span>
    </div>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  authServiceMock.onAuthStateChange.mockReturnValue(() => {});
});

describe("AuthProvider", () => {
  it("exposes a signed-out state with no staff access when there is no session", async () => {
    authServiceMock.getSession.mockResolvedValue(null);

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("loading").textContent).toBe("false"),
    );
    expect(screen.getByTestId("staff").textContent).toBe("false");
    expect(screen.getByTestId("session").textContent).toBe("none");
    expect(authServiceMock.checkIsPribaStaff).not.toHaveBeenCalled();
  });

  it("checks staff access when an initial session exists", async () => {
    const fakeSession = { user: { id: "user-1" } };
    authServiceMock.getSession.mockResolvedValue(fakeSession);
    authServiceMock.checkIsPribaStaff.mockResolvedValue(true);

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("staff").textContent).toBe("true"),
    );
    expect(screen.getByTestId("session").textContent).toBe("user-1");
  });

  it("reacts to auth state changes emitted after mount", async () => {
    authServiceMock.getSession.mockResolvedValue(null);
    let emit: ((session: unknown) => void) | undefined;
    authServiceMock.onAuthStateChange.mockImplementation((cb: (s: unknown) => void) => {
      emit = cb;
      return () => {};
    });
    authServiceMock.checkIsPribaStaff.mockResolvedValue(false);

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("loading").textContent).toBe("false"),
    );

    act(() => {
      emit?.({ user: { id: "user-2" } });
    });

    await waitFor(() =>
      expect(screen.getByTestId("session").textContent).toBe("user-2"),
    );
  });
});
