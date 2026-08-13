import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminService } from "./adminService";
import type { PribaSiteMediaRow } from "@/types/database";

function makeTableBuilder(finalResult: { data: unknown; error: unknown }) {
  const builder = {
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(() => builder),
    insert: vi.fn(() => builder),
    update: vi.fn(() => builder),
    delete: vi.fn(() => builder),
    upsert: vi.fn(() => Promise.resolve(finalResult)),
    single: vi.fn(() => Promise.resolve(finalResult)),
    then: (
      onFulfilled?: (v: typeof finalResult) => unknown,
      onRejected?: (r: unknown) => unknown,
    ) => Promise.resolve(finalResult).then(onFulfilled, onRejected),
  };

  return builder;
}

function makeMockClient(options: {
  tables?: Record<string, unknown>;
  storage?: Record<string, unknown>;
}) {
  return {
    from: vi.fn((table: string) => {
      const builder = options.tables?.[table];
      if (!builder) {
        throw new Error(`No mock builder configured for table "${table}"`);
      }
      return builder;
    }),
    storage: {
      from: vi.fn(() => options.storage ?? {}),
    },
  } as unknown as SupabaseClient;
}

describe("adminService.listPribaImmeubles", () => {
  it("returns the list of immeubles scoped to entreprise priba", async () => {
    const immeubles = [{ id: "1", nom_projet: "HEDI 3", entreprise: "priba" }];
    const client = makeMockClient({
      tables: { immeubles: makeTableBuilder({ data: immeubles, error: null }) },
    });

    const service = createAdminService(client);
    await expect(service.listPribaImmeubles()).resolves.toEqual(immeubles);
  });

  it("throws a descriptive error on failure", async () => {
    const client = makeMockClient({
      tables: {
        immeubles: makeTableBuilder({
          data: null,
          error: { message: "db unreachable" },
        }),
      },
    });

    const service = createAdminService(client);
    await expect(service.listPribaImmeubles()).rejects.toThrow(/db unreachable/);
  });
});

describe("adminService.createProject", () => {
  it("inserts a project and returns the created row", async () => {
    const created = { id: "p1", slug: "residence-hedi-3" };
    const client = makeMockClient({
      tables: {
        priba_site_projects: makeTableBuilder({ data: created, error: null }),
      },
    });

    const service = createAdminService(client);
    const result = await service.createProject({
      immeuble_id: "im-1",
      slug: "residence-hedi-3",
    });

    expect(result).toEqual(created);
  });
});

describe("adminService.uploadMediaFile / getMediaPublicUrl", () => {
  it("uploads the file under a sanitized, unique path and returns it", async () => {
    const upload = vi.fn().mockResolvedValue({ error: null });
    const client = makeMockClient({ storage: { upload } });
    const service = createAdminService(client);

    const file = new File(["content"], "Façade Hédi 3.jpg", {
      type: "image/jpeg",
    });

    const path = await service.uploadMediaFile("project-1", file);

    expect(path.startsWith("project-1/")).toBe(true);
    expect(path).toMatch(/Facade-Hedi-3\.jpg$/);
    expect(upload).toHaveBeenCalledTimes(1);
  });

  it("throws a descriptive error when the upload fails", async () => {
    const upload = vi
      .fn()
      .mockResolvedValue({ error: { message: "quota exceeded" } });
    const client = makeMockClient({ storage: { upload } });
    const service = createAdminService(client);

    const file = new File(["content"], "plan.pdf", {
      type: "application/pdf",
    });

    await expect(service.uploadMediaFile("project-1", file)).rejects.toThrow(
      /quota exceeded/,
    );
  });

  it("builds the public URL for a given storage path", () => {
    const getPublicUrl = vi.fn().mockReturnValue({
      data: { publicUrl: "https://cdn.example.com/priba-site-media/x.jpg" },
    });
    const client = makeMockClient({ storage: { getPublicUrl } });
    const service = createAdminService(client);

    expect(service.getMediaPublicUrl("x.jpg")).toBe(
      "https://cdn.example.com/priba-site-media/x.jpg",
    );
  });
});

describe("adminService.deleteMedia", () => {
  it("removes both the storage file and the database row when a storage_path exists", async () => {
    const remove = vi.fn().mockResolvedValue({ error: null });
    const deleteBuilder = makeTableBuilder({ data: null, error: null });
    const client = makeMockClient({
      tables: { priba_site_media: deleteBuilder },
      storage: { remove },
    });

    const service = createAdminService(client);
    const media: PribaSiteMediaRow = {
      id: "m1",
      project_id: "p1",
      kind: "photo",
      category: null,
      unit_type: null,
      storage_path: "p1/photo.jpg",
      external_url: null,
      tour_type: null,
      alt_text: "Façade",
      caption: null,
      is_cover: false,
      is_published: true,
      display_order: 1,
      created_at: "",
      updated_at: "",
      created_by: null,
    };

    await service.deleteMedia(media);

    expect(remove).toHaveBeenCalledWith(["p1/photo.jpg"]);
    expect(deleteBuilder.delete).toHaveBeenCalled();
  });

  it("skips storage deletion for media without a storage_path", async () => {
    const remove = vi.fn().mockResolvedValue({ error: null });
    const deleteBuilder = makeTableBuilder({ data: null, error: null });
    const client = makeMockClient({
      tables: { priba_site_media: deleteBuilder },
      storage: { remove },
    });

    const service = createAdminService(client);
    const media: PribaSiteMediaRow = {
      id: "m2",
      project_id: "p1",
      kind: "photo",
      category: null,
      unit_type: null,
      storage_path: null,
      external_url: "/demo-media/x.jpg",
      tour_type: null,
      alt_text: "Illustration",
      caption: null,
      is_cover: false,
      is_published: true,
      display_order: 1,
      created_at: "",
      updated_at: "",
      created_by: null,
    };

    await service.deleteMedia(media);

    expect(remove).not.toHaveBeenCalled();
    expect(deleteBuilder.delete).toHaveBeenCalled();
  });
});

describe("adminService.getProjectById", () => {
  it("returns the project row when found", async () => {
    const project = { id: "p1", slug: "residence-hedi-3" };
    const client = makeMockClient({
      tables: {
        priba_site_projects: {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          maybeSingle: vi.fn().mockResolvedValue({ data: project, error: null }),
        },
      },
    });

    const service = createAdminService(client);
    await expect(service.getProjectById("p1")).resolves.toEqual(project);
  });

  it("returns null when no project matches", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_projects: {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        },
      },
    });

    const service = createAdminService(client);
    await expect(service.getProjectById("missing")).resolves.toBeNull();
  });

  it("throws a descriptive error on failure", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_projects: {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          maybeSingle: vi
            .fn()
            .mockResolvedValue({ data: null, error: { message: "network error" } }),
        },
      },
    });

    const service = createAdminService(client);
    await expect(service.getProjectById("p1")).rejects.toThrow(/network error/);
  });
});

describe("adminService.updateProject", () => {
  it("updates the project and returns the updated row", async () => {
    const updated = { id: "p1", is_published: true };
    const client = makeMockClient({
      tables: { priba_site_projects: makeTableBuilder({ data: updated, error: null }) },
    });

    const service = createAdminService(client);
    await expect(
      service.updateProject("p1", { is_published: true }),
    ).resolves.toEqual(updated);
  });
});

describe("adminService.listProjectMedia", () => {
  it("returns the media rows ordered by display_order", async () => {
    const media = [{ id: "m1", display_order: 1 }];
    const client = makeMockClient({
      tables: { priba_site_media: makeTableBuilder({ data: media, error: null }) },
    });

    const service = createAdminService(client);
    await expect(service.listProjectMedia("p1")).resolves.toEqual(media);
  });

  it("throws a descriptive error on failure", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_media: makeTableBuilder({
          data: null,
          error: { message: "db unreachable" },
        }),
      },
    });

    const service = createAdminService(client);
    await expect(service.listProjectMedia("p1")).rejects.toThrow(/db unreachable/);
  });
});

describe("adminService.createMediaRow / updateMediaRow / deleteMediaRow", () => {
  it("creates a media row", async () => {
    const created = { id: "m1", kind: "photo" };
    const client = makeMockClient({
      tables: { priba_site_media: makeTableBuilder({ data: created, error: null }) },
    });

    const service = createAdminService(client);
    await expect(
      service.createMediaRow({ project_id: "p1", kind: "photo", alt_text: "Façade" }),
    ).resolves.toEqual(created);
  });

  it("throws when creating a media row fails", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_media: makeTableBuilder({
          data: null,
          error: { message: "constraint violation" },
        }),
      },
    });

    const service = createAdminService(client);
    await expect(
      service.createMediaRow({ project_id: "p1", kind: "photo", alt_text: "Façade" }),
    ).rejects.toThrow(/constraint violation/);
  });

  it("updates a media row", async () => {
    const updated = { id: "m1", is_cover: true };
    const client = makeMockClient({
      tables: { priba_site_media: makeTableBuilder({ data: updated, error: null }) },
    });

    const service = createAdminService(client);
    await expect(
      service.updateMediaRow("m1", { is_cover: true }),
    ).resolves.toEqual(updated);
  });

  it("throws when updating a media row fails", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_media: makeTableBuilder({
          data: null,
          error: { message: "not found" },
        }),
      },
    });

    const service = createAdminService(client);
    await expect(
      service.updateMediaRow("m1", { is_cover: true }),
    ).rejects.toThrow(/not found/);
  });

  it("deletes a media row", async () => {
    const deleteBuilder = makeTableBuilder({ data: null, error: null });
    const client = makeMockClient({ tables: { priba_site_media: deleteBuilder } });

    const service = createAdminService(client);
    await service.deleteMediaRow("m1");

    expect(deleteBuilder.delete).toHaveBeenCalled();
  });

  it("throws when deleting a media row fails", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_media: makeTableBuilder({
          data: null,
          error: { message: "forbidden" },
        }),
      },
    });

    const service = createAdminService(client);
    await expect(service.deleteMediaRow("m1")).rejects.toThrow(/forbidden/);
  });
});

describe("adminService.deleteMediaFile", () => {
  it("throws a descriptive error when storage removal fails", async () => {
    const remove = vi
      .fn()
      .mockResolvedValue({ error: { message: "object not found" } });
    const client = makeMockClient({ storage: { remove } });

    const service = createAdminService(client);
    await expect(service.deleteMediaFile("p1/x.jpg")).rejects.toThrow(
      /object not found/,
    );
  });
});

describe("adminService.swapMediaDisplayOrder", () => {
  it("swaps the display_order of both media rows", async () => {
    const updateMock = vi.fn().mockReturnThis();
    const eqMock = vi.fn().mockReturnThis();
    const singleMock = vi.fn().mockResolvedValue({ data: {}, error: null });
    const client = makeMockClient({
      tables: {
        priba_site_media: {
          update: updateMock,
          eq: eqMock,
          select: vi.fn().mockReturnThis(),
          single: singleMock,
        },
      },
    });

    const service = createAdminService(client);
    const a = { id: "m1", display_order: 1 } as PribaSiteMediaRow;
    const b = { id: "m2", display_order: 2 } as PribaSiteMediaRow;

    await service.swapMediaDisplayOrder(a, b);

    expect(updateMock).toHaveBeenCalledWith({ display_order: 2 });
    expect(updateMock).toHaveBeenCalledWith({ display_order: 1 });
  });
});

describe("adminService.setCoverMedia", () => {
  it("unsets the previous cover and sets the new one", async () => {
    const updateMock = vi.fn().mockReturnThis();
    const client = makeMockClient({
      tables: {
        priba_site_media: {
          update: updateMock,
          eq: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({ data: {}, error: null }),
        },
      },
    });

    const service = createAdminService(client);
    await service.setCoverMedia("m2", "m1");

    expect(updateMock).toHaveBeenCalledWith({ is_cover: false });
    expect(updateMock).toHaveBeenCalledWith({ is_cover: true });
  });

  it("only sets the new cover when there is no previous cover", async () => {
    const updateMock = vi.fn().mockReturnThis();
    const client = makeMockClient({
      tables: {
        priba_site_media: {
          update: updateMock,
          eq: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({ data: {}, error: null }),
        },
      },
    });

    const service = createAdminService(client);
    await service.setCoverMedia("m2", null);

    expect(updateMock).toHaveBeenCalledTimes(1);
    expect(updateMock).toHaveBeenCalledWith({ is_cover: true });
  });
});

describe("adminService.replaceHomepageImage", () => {
  it("uploads under homepage/ then deletes the previous storage file", async () => {
    const upload = vi.fn().mockResolvedValue({ error: null });
    const remove = vi.fn().mockResolvedValue({ error: null });
    const client = makeMockClient({ storage: { upload, remove } });
    const service = createAdminService(client);

    const file = new File(["content"], "nouvelle-facade.jpg", {
      type: "image/jpeg",
    });

    const path = await service.replaceHomepageImage(
      "homepage/old-facade.jpg",
      file,
    );

    expect(path.startsWith("homepage/")).toBe(true);
    expect(path).toMatch(/nouvelle-facade\.jpg$/);
    expect(upload).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith(["homepage/old-facade.jpg"]);
  });

  it("skips storage deletion when there is no previous file", async () => {
    const upload = vi.fn().mockResolvedValue({ error: null });
    const remove = vi.fn().mockResolvedValue({ error: null });
    const client = makeMockClient({ storage: { upload, remove } });
    const service = createAdminService(client);

    const file = new File(["content"], "hero.jpg", { type: "image/jpeg" });
    await service.replaceHomepageImage(null, file);

    expect(upload).toHaveBeenCalledTimes(1);
    expect(remove).not.toHaveBeenCalled();
  });

  it("does not delete the previous file when the new upload fails", async () => {
    const upload = vi
      .fn()
      .mockResolvedValue({ error: { message: "quota exceeded" } });
    const remove = vi.fn().mockResolvedValue({ error: null });
    const client = makeMockClient({ storage: { upload, remove } });
    const service = createAdminService(client);

    const file = new File(["content"], "hero.jpg", { type: "image/jpeg" });

    await expect(
      service.replaceHomepageImage("homepage/old.jpg", file),
    ).rejects.toThrow(/quota exceeded/);
    expect(remove).not.toHaveBeenCalled();
  });
});

describe("adminService.listAllSettings", () => {
  it("returns all settings rows", async () => {
    const settings = [{ key: "hero", value: {} }];
    const client = makeMockClient({
      tables: {
        priba_site_settings: makeTableBuilder({ data: settings, error: null }),
      },
    });

    const service = createAdminService(client);
    await expect(service.listAllSettings()).resolves.toEqual(settings);
  });

  it("throws a descriptive error on failure", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_settings: makeTableBuilder({
          data: null,
          error: { message: "db unreachable" },
        }),
      },
    });

    const service = createAdminService(client);
    await expect(service.listAllSettings()).rejects.toThrow(/db unreachable/);
  });
});

describe("adminService.listAllProjects", () => {
  it("throws a descriptive error on failure", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_projects: makeTableBuilder({
          data: null,
          error: { message: "db unreachable" },
        }),
      },
    });

    const service = createAdminService(client);
    await expect(service.listAllProjects()).rejects.toThrow(/db unreachable/);
  });
});

describe("adminService.createProject failure", () => {
  it("throws a descriptive error on failure", async () => {
    const client = makeMockClient({
      tables: {
        priba_site_projects: makeTableBuilder({
          data: null,
          error: { message: "duplicate slug" },
        }),
      },
    });

    const service = createAdminService(client);
    await expect(
      service.createProject({ immeuble_id: "im-1", slug: "residence-hedi-3" }),
    ).rejects.toThrow(/duplicate slug/);
  });
});

describe("adminService.upsertSetting", () => {
  it("upserts the key/value pair", async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null });
    const client = makeMockClient({
      tables: {
        priba_site_settings: { upsert },
      },
    });

    const service = createAdminService(client);
    await service.upsertSetting("hero", { title: "Bienvenue" });

    expect(upsert).toHaveBeenCalledWith(
      { key: "hero", value: { title: "Bienvenue" } },
      { onConflict: "key" },
    );
  });

  it("throws a descriptive error when the upsert fails", async () => {
    const upsert = vi
      .fn()
      .mockResolvedValue({ error: { message: "permission denied" } });
    const client = makeMockClient({
      tables: { priba_site_settings: { upsert } },
    });

    const service = createAdminService(client);
    await expect(service.upsertSetting("hero", {})).rejects.toThrow(
      /permission denied/,
    );
  });
});
