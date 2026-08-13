import { describe, expect, it, vi } from "vitest";
import { resolveMediaUrl } from "./resolveMediaUrl";

const toPublicUrl = vi.fn(
  (path: string) =>
    `https://test-project.supabase.co/storage/v1/object/public/priba-site-media/${path}`,
);

describe("resolveMediaUrl", () => {
  it("converts an uploaded storage_path into a public Supabase URL", () => {
    const src = resolveMediaUrl(
      {
        external_url: null,
        storage_path:
          "bb2ebbd5-a4c6-449a-8c5a-0bed60a683e6/e61f5526-829e-4de0-8878-ed1cbeb37a43-R03--1-.jpg",
      },
      toPublicUrl,
    );

    expect(src).toBe(
      "https://test-project.supabase.co/storage/v1/object/public/priba-site-media/bb2ebbd5-a4c6-449a-8c5a-0bed60a683e6/e61f5526-829e-4de0-8878-ed1cbeb37a43-R03--1-.jpg",
    );
    expect(toPublicUrl).toHaveBeenCalledWith(
      "bb2ebbd5-a4c6-449a-8c5a-0bed60a683e6/e61f5526-829e-4de0-8878-ed1cbeb37a43-R03--1-.jpg",
    );
  });

  it("keeps demo and remote external_url values as-is", () => {
    expect(
      resolveMediaUrl(
        { external_url: "/demo-media/hedi-2/facade-hero.jpg", storage_path: null },
        toPublicUrl,
      ),
    ).toBe("/demo-media/hedi-2/facade-hero.jpg");

    expect(
      resolveMediaUrl(
        {
          external_url: "https://cdn.example.com/photo.jpg",
          storage_path: "ignored.jpg",
        },
        toPublicUrl,
      ),
    ).toBe("https://cdn.example.com/photo.jpg");
  });

  it("converts a homepage storage_path into a public Supabase URL", () => {
    const src = resolveMediaUrl(
      {
        external_url: null,
        storage_path: "homepage/e61f5526-829e-4de0-8878-ed1cbeb37a43-facade.jpg",
      },
      toPublicUrl,
    );

    expect(src).toBe(
      "https://test-project.supabase.co/storage/v1/object/public/priba-site-media/homepage/e61f5526-829e-4de0-8878-ed1cbeb37a43-facade.jpg",
    );
    expect(src).not.toBe(
      "homepage/e61f5526-829e-4de0-8878-ed1cbeb37a43-facade.jpg",
    );
  });

  it("does not treat a relative storage_path as a site-relative img src", () => {
    const src = resolveMediaUrl(
      { external_url: null, storage_path: "project-id/photo.jpg" },
      toPublicUrl,
    );

    expect(src.startsWith("http")).toBe(true);
    expect(src).not.toBe("project-id/photo.jpg");
  });

  it("passes through a storage_path that is already a usable URL", () => {
    expect(
      resolveMediaUrl(
        { external_url: null, storage_path: "/demo-media/plans/plan-s1.jpg" },
        toPublicUrl,
      ),
    ).toBe("/demo-media/plans/plan-s1.jpg");
  });

  it("returns an empty string when no source is available", () => {
    expect(
      resolveMediaUrl({ external_url: null, storage_path: null }, toPublicUrl),
    ).toBe("");
  });
});
