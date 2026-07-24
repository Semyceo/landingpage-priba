import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createCatalogService } from "./catalogService";

type QueryResult<T> = { data: T | null; error: { message: string } | null };

function makeQueryBuilder<T>(result: QueryResult<T>) {
  const builder = {
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(() => builder),
    maybeSingle: vi.fn(() => Promise.resolve(result)),
    then: (
      onFulfilled?: (value: QueryResult<T>) => unknown,
      onRejected?: (reason: unknown) => unknown,
    ) => Promise.resolve(result).then(onFulfilled, onRejected),
  };

  return builder;
}

function makeMockClient(buildersByTable: Record<string, unknown>) {
  return {
    from: vi.fn((table: string) => {
      const builder = buildersByTable[table];
      if (!builder) {
        throw new Error(`No mock builder configured for table "${table}"`);
      }
      return builder;
    }),
  } as unknown as SupabaseClient;
}

describe("catalogService.listPublishedProjects", () => {
  it("returns the published projects ordered by display_order", async () => {
    const projects = [
      { immeuble_id: "1", project_id: "p1", slug: "hedi-3" },
      { immeuble_id: "2", project_id: "p2", slug: "hedi-2" },
    ];
    const client = makeMockClient({
      priba_site_catalog_immeubles: makeQueryBuilder({
        data: projects,
        error: null,
      }),
    });

    const service = createCatalogService(client);
    const result = await service.listPublishedProjects();

    expect(result).toEqual(projects);
  });

  it("returns an empty array when no data is returned", async () => {
    const client = makeMockClient({
      priba_site_catalog_immeubles: makeQueryBuilder({
        data: null,
        error: null,
      }),
    });

    const service = createCatalogService(client);
    const result = await service.listPublishedProjects();

    expect(result).toEqual([]);
  });

  it("throws a descriptive error when Supabase returns an error", async () => {
    const client = makeMockClient({
      priba_site_catalog_immeubles: makeQueryBuilder({
        data: null,
        error: { message: "network down" },
      }),
    });

    const service = createCatalogService(client);

    await expect(service.listPublishedProjects()).rejects.toThrow(
      /network down/,
    );
  });
});

describe("catalogService.getProjectDetailBySlug", () => {
  it("returns null when no project matches the slug", async () => {
    const client = makeMockClient({
      priba_site_catalog_immeubles: makeQueryBuilder({
        data: null,
        error: null,
      }),
    });

    const service = createCatalogService(client);
    const result = await service.getProjectDetailBySlug("unknown-slug");

    expect(result).toBeNull();
  });

  it("aggregates project, media and units for a matching slug", async () => {
    const project = { immeuble_id: "im-1", project_id: "pj-1", slug: "hedi-3" };
    const media = [{ id: "m1", project_id: "pj-1" }];
    const appartements = [{ id: "a1", immeuble_id: "im-1" }];
    const parkings = [{ id: "pk1", immeuble_id: "im-1" }];
    const celliers = [{ id: "c1", immeuble_id: "im-1" }];

    const client = makeMockClient({
      priba_site_catalog_immeubles: makeQueryBuilder({
        data: project,
        error: null,
      }),
      priba_site_media: makeQueryBuilder({ data: media, error: null }),
      priba_site_catalog_appartements: makeQueryBuilder({
        data: appartements,
        error: null,
      }),
      priba_site_catalog_places_parking: makeQueryBuilder({
        data: parkings,
        error: null,
      }),
      priba_site_catalog_celliers: makeQueryBuilder({
        data: celliers,
        error: null,
      }),
    });

    const service = createCatalogService(client);
    const result = await service.getProjectDetailBySlug("hedi-3");

    expect(result).toEqual({
      project,
      media,
      units: { appartements, parkings, celliers },
    });
  });

  it("throws a descriptive error when the media query fails", async () => {
    const project = { immeuble_id: "im-1", project_id: "pj-1", slug: "hedi-3" };
    const client = makeMockClient({
      priba_site_catalog_immeubles: makeQueryBuilder({
        data: project,
        error: null,
      }),
      priba_site_media: makeQueryBuilder({
        data: null,
        error: { message: "media table unavailable" },
      }),
      priba_site_catalog_appartements: makeQueryBuilder({
        data: [],
        error: null,
      }),
      priba_site_catalog_places_parking: makeQueryBuilder({
        data: [],
        error: null,
      }),
      priba_site_catalog_celliers: makeQueryBuilder({
        data: [],
        error: null,
      }),
    });

    const service = createCatalogService(client);

    await expect(service.getProjectDetailBySlug("hedi-3")).rejects.toThrow(
      /media table unavailable/,
    );
  });
});

describe("catalogService.listSiteSettings", () => {
  it("transforms the key/value rows into a record", async () => {
    const client = makeMockClient({
      priba_site_settings: makeQueryBuilder({
        data: [
          { key: "hero", value: { title: "Bienvenue" } },
          { key: "contact", value: { phone: "29 214 560" } },
        ],
        error: null,
      }),
    });

    const service = createCatalogService(client);
    const result = await service.listSiteSettings();

    expect(result).toEqual({
      hero: { title: "Bienvenue" },
      contact: { phone: "29 214 560" },
    });
  });
});
