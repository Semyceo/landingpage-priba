import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AdminHomepageEditorPage } from "@/pages/admin/AdminHomepageEditorPage";

const { listAllSettings, upsertSetting } = vi.hoisted(() => ({
  listAllSettings: vi.fn(),
  upsertSetting: vi.fn(),
}));

vi.mock("@/features/admin/api/adminService", () => ({
  adminService: {
    listAllSettings,
    upsertSetting,
    replaceHomepageImage: vi.fn(),
    getMediaPublicUrl: vi.fn((path: string) => path),
  },
}));

describe("AdminHomepageEditorPage", () => {
  it("loads CMS copy and saves the hero section", async () => {
    const user = userEvent.setup();
    listAllSettings.mockResolvedValue([
      {
        key: "hero",
        value: {
          eyebrow: "Eyebrow CMS",
          title_line_1: "Titre CMS",
          title_line_2: "Ligne 2",
          subtitle: "Sous-titre CMS",
        },
      },
    ]);
    upsertSetting.mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <AdminHomepageEditorPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByDisplayValue("Titre CMS"),
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Titre — ligne 1"));
    await user.type(screen.getByLabelText("Titre — ligne 1"), "Nouveau titre");
    await user.click(
      screen.getByRole("button", { name: "Enregistrer le hero" }),
    );

    await waitFor(() => {
      expect(upsertSetting).toHaveBeenCalledWith(
        "hero",
        expect.objectContaining({
          title_line_1: "Nouveau titre",
          title_line_2: "Ligne 2",
        }),
      );
    });
  });
});
