import { describe, expect, it } from "vitest";
import {
  MAX_MEDIA_FILE_SIZE_BYTES,
  isAllowedVirtualTourEmbedUrl,
  validateHomepageImageFile,
  validateMediaFile,
  validateSlug,
  validateVirtualTourInput,
} from "./validators";

function makeFile(
  name: string,
  type: string,
  sizeInBytes: number,
): File {
  const blob = new Blob([new Uint8Array(Math.max(sizeInBytes, 0))], { type });
  return new File([blob], name, { type });
}

describe("validateMediaFile", () => {
  it("accepts a valid JPEG photo under the size limit", () => {
    const file = makeFile("facade.jpg", "image/jpeg", 1024);
    expect(validateMediaFile(file)).toBeNull();
  });

  it("accepts a valid PDF plan", () => {
    const file = makeFile("plan.pdf", "application/pdf", 2048);
    expect(validateMediaFile(file)).toBeNull();
  });

  it("rejects a disallowed mime type", () => {
    const file = makeFile("video.mp4", "video/mp4", 1024);
    expect(validateMediaFile(file)).toMatch(/format non autorisé/i);
  });

  it("rejects a file larger than 15 MB", () => {
    const file = makeFile(
      "huge.jpg",
      "image/jpeg",
      MAX_MEDIA_FILE_SIZE_BYTES + 1,
    );
    expect(validateMediaFile(file)).toMatch(/15 Mo/);
  });

  it("rejects an empty file", () => {
    const file = makeFile("empty.jpg", "image/jpeg", 0);
    expect(validateMediaFile(file)).toMatch(/vide/i);
  });
});

describe("validateHomepageImageFile", () => {
  it("accepts a JPEG photo", () => {
    const file = makeFile("hero.jpg", "image/jpeg", 1024);
    expect(validateHomepageImageFile(file)).toBeNull();
  });

  it("rejects a PDF — homepage slots are photos only", () => {
    const file = makeFile("plan.pdf", "application/pdf", 2048);
    expect(validateHomepageImageFile(file)).toMatch(/JPEG, PNG ou WebP/i);
  });

  it("rejects an empty file", () => {
    const file = makeFile("empty.jpg", "image/jpeg", 0);
    expect(validateHomepageImageFile(file)).toMatch(/vide/i);
  });
});

describe("isAllowedVirtualTourEmbedUrl", () => {
  it("allows an https Matterport URL", () => {
    expect(
      isAllowedVirtualTourEmbedUrl("https://my.matterport.com/show/?m=abc"),
    ).toBe(true);
  });

  it("allows an https YouTube URL with a subdomain", () => {
    expect(isAllowedVirtualTourEmbedUrl("https://www.youtube.com/embed/abc")).toBe(
      true,
    );
  });

  it("rejects a non-https URL", () => {
    expect(isAllowedVirtualTourEmbedUrl("http://kuula.co/share/abc")).toBe(
      false,
    );
  });

  it("rejects an untrusted host", () => {
    expect(isAllowedVirtualTourEmbedUrl("https://evil.example.com/abc")).toBe(
      false,
    );
  });

  it("rejects a malformed URL", () => {
    expect(isAllowedVirtualTourEmbedUrl("not-a-url")).toBe(false);
  });
});

describe("validateVirtualTourInput", () => {
  it("requires a file for a panorama tour", () => {
    expect(
      validateVirtualTourInput({ tourType: "panorama", hasFile: false }),
    ).toMatch(/panoramique/i);
  });

  it("accepts a panorama tour once a file is provided", () => {
    expect(
      validateVirtualTourInput({ tourType: "panorama", hasFile: true }),
    ).toBeNull();
  });

  it("requires a URL for an embed tour", () => {
    expect(
      validateVirtualTourInput({ tourType: "embed", hasFile: false }),
    ).toMatch(/URL/);
  });

  it("rejects an embed tour with an untrusted URL", () => {
    expect(
      validateVirtualTourInput({
        tourType: "embed",
        hasFile: false,
        externalUrl: "https://evil.example.com",
      }),
    ).toMatch(/Matterport/);
  });

  it("accepts an embed tour with a trusted URL", () => {
    expect(
      validateVirtualTourInput({
        tourType: "embed",
        hasFile: false,
        externalUrl: "https://kuula.co/share/abc",
      }),
    ).toBeNull();
  });
});

describe("validateSlug", () => {
  it("accepts a valid lowercase hyphenated slug", () => {
    expect(validateSlug("residence-hedi-3")).toBeNull();
  });

  it("rejects an empty slug", () => {
    expect(validateSlug("")).toMatch(/obligatoire/i);
  });

  it("rejects a slug with uppercase letters or spaces", () => {
    expect(validateSlug("Résidence HEDI 3")).toMatch(/minuscules/i);
  });
});
