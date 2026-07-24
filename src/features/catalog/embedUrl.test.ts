import { describe, expect, it } from "vitest";
import { toEmbeddableUrl } from "./embedUrl";

describe("toEmbeddableUrl", () => {
  it("converts a youtu.be short link into an embed URL", () => {
    expect(toEmbeddableUrl("https://youtu.be/abc123")).toBe(
      "https://www.youtube.com/embed/abc123",
    );
  });

  it("converts a standard youtube watch URL into an embed URL", () => {
    expect(
      toEmbeddableUrl("https://www.youtube.com/watch?v=abc123&t=10s"),
    ).toBe("https://www.youtube.com/embed/abc123");
  });

  it("leaves an already-embeddable youtube URL untouched", () => {
    expect(toEmbeddableUrl("https://www.youtube.com/embed/abc123")).toBe(
      "https://www.youtube.com/embed/abc123",
    );
  });

  it("returns Matterport/Kuula URLs unchanged", () => {
    expect(toEmbeddableUrl("https://my.matterport.com/show/?m=abc")).toBe(
      "https://my.matterport.com/show/?m=abc",
    );
  });

  it("returns the original string when it is not a valid URL", () => {
    expect(toEmbeddableUrl("not-a-url")).toBe("not-a-url");
  });
});
