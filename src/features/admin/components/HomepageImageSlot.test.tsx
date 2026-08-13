import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HomepageImageSlot } from "./HomepageImageSlot";
import type { SiteImage } from "@/features/catalog/settingsTypes";

const { replaceHomepageImage, getMediaPublicUrl } = vi.hoisted(() => ({
  replaceHomepageImage: vi.fn(),
  getMediaPublicUrl: vi.fn(
    (path: string) => `https://cdn.example.com/priba-site-media/${path}`,
  ),
}));

vi.mock("@/features/admin/api/adminService", () => ({
  adminService: {
    replaceHomepageImage,
    getMediaPublicUrl,
  },
}));

const demoImage: SiteImage = {
  storage_path: null,
  external_url: "/demo-media/hedi-3/facade-hero.jpg",
  alt: "Façade",
};

describe("HomepageImageSlot", () => {
  beforeEach(() => {
    replaceHomepageImage.mockReset();
    getMediaPublicUrl.mockClear();
  });

  it("previews the current image via the public media URL helper", () => {
    render(
      <HomepageImageSlot
        label="Photo du hero"
        image={demoImage}
        onReplaced={vi.fn()}
      />,
    );

    const img = screen.getByRole("img", { name: "Façade" });
    expect(img).toHaveAttribute("src", "/demo-media/hedi-3/facade-hero.jpg");
  });

  it("replaces the photo and reports the new storage_path without keeping the demo URL", async () => {
    const user = userEvent.setup();
    replaceHomepageImage.mockResolvedValue("homepage/uuid-nouvelle.jpg");
    const onReplaced = vi.fn();

    render(
      <HomepageImageSlot
        label="Photo du hero"
        image={demoImage}
        onReplaced={onReplaced}
      />,
    );

    const file = new File(["photo"], "nouvelle.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText("Nouveau fichier"), file);
    await user.click(screen.getByRole("button", { name: /remplacer/i }));

    expect(replaceHomepageImage).toHaveBeenCalledWith(null, file);
    expect(onReplaced).toHaveBeenCalledWith({
      storage_path: "homepage/uuid-nouvelle.jpg",
      external_url: null,
      alt: "Façade",
    });
  });

  it("rejects a PDF before calling storage", async () => {
    const user = userEvent.setup();
    const onReplaced = vi.fn();

    render(
      <HomepageImageSlot
        label="Photo du hero"
        image={demoImage}
        onReplaced={onReplaced}
      />,
    );

    const file = new File(["pdf"], "plan.pdf", { type: "application/pdf" });
    const input = screen.getByLabelText("Nouveau fichier");
    fireEvent.change(input, { target: { files: [file] } });
    await user.click(screen.getByRole("button", { name: /remplacer/i }));

    expect(replaceHomepageImage).not.toHaveBeenCalled();
    expect(onReplaced).not.toHaveBeenCalled();
    expect(screen.getByText(/JPEG, PNG ou WebP/i)).toBeInTheDocument();
  });
});
