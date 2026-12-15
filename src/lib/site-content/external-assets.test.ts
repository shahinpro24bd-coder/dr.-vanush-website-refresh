import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import indexHtml from "../../site/index.html?raw";
import fallback from "./fallback.generated.json?raw";

const REEL_URL = /\/reels\/reel-[A-Za-z0-9_-]+\.(?:mp4|webp)/g;

describe("Reel media", () => {
  it("ships every Reel thumbnail and video with the site, so it loads on any host", () => {
    // 6 posters + 6 videos in the page, 6 poster image slots in the snapshot.
    const inPage = indexHtml.match(REEL_URL) ?? [];
    expect(inPage).toHaveLength(12);
    expect(fallback.match(REEL_URL)).toHaveLength(6);
    for (const url of inPage) expect(existsSync(`public${url}`), url).toBe(true);
    // Addresses that only one hosting provider serves must never return.
    expect(indexHtml + fallback).not.toContain("/__l5e/");
    expect(indexHtml + fallback).not.toContain("id-preview--");
  });
});
