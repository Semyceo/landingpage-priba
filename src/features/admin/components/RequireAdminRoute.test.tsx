import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { RequireAdminRoute } from "./RequireAdminRoute";

const { useAuthMock } = vi.hoisted(() => ({ useAuthMock: vi.fn() }));

vi.mock("@/features/auth/AuthContext", () => ({
  useAuth: useAuthMock,
}));

function renderGuard() {
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route path="/login" element={<div>Page de connexion</div>} />
        <Route element={<RequireAdminRoute />}>
          <Route path="/admin" element={<div>Tableau de bord</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("RequireAdminRoute", () => {
  it("shows a loading state while the session is being resolved", () => {
    useAuthMock.mockReturnValue({ session: null, isStaff: false, isLoading: true });
    renderGuard();

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("Tableau de bord")).not.toBeInTheDocument();
  });

  it("redirects to /login when there is no session", () => {
    useAuthMock.mockReturnValue({ session: null, isStaff: false, isLoading: false });
    renderGuard();

    expect(screen.getByText("Page de connexion")).toBeInTheDocument();
  });

  it("redirects to /login when the session exists but the user is not PRIBA staff", () => {
    useAuthMock.mockReturnValue({
      session: { user: { id: "1" } },
      isStaff: false,
      isLoading: false,
    });
    renderGuard();

    expect(screen.getByText("Page de connexion")).toBeInTheDocument();
  });

  it("renders the protected content for authenticated PRIBA staff", () => {
    useAuthMock.mockReturnValue({
      session: { user: { id: "1" } },
      isStaff: true,
      isLoading: false,
    });
    renderGuard();

    expect(screen.getByText("Tableau de bord")).toBeInTheDocument();
  });
});
