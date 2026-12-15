import { describe, expect, it } from "vitest";
import indexHtml from "../../site/index.html?raw";
import fallback from "./fallback.generated.json?raw";

const ASSET_URL = /\/__l5e\/assets-v1\/[a-f0-9-]+\/reel-[A-Za-z0-9._-]+\.(?:mp4|webp)/g;

describe("Reel media", () => {
  it("serves every Reel thumbnail and video from this project's own asset storage", () => {
    // 6 posters + 6 videos in the page, 6 poster image slots in the snapshot.
    expect(indexHtml.match(ASSET_URL)).toHaveLength(12);
    expect(fallback.match(ASSET_URL)).toHaveLength(6);
    expect(indexHtml + fallback).not.toContain("id-preview--");
  });
});
