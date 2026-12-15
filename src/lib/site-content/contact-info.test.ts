import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const pages = ["index", "about", "service", "appoinment", "contact"];
const read = (p: string) => readFileSync(resolve(process.cwd(), `src/site/${p}.html`), "utf8");

describe("Dr. Vanush Karapetyan contact details", () => {
  it("sends every booking form to the doctor's WhatsApp +374 94 569212", () => {
    for (const p of ["appoinment", "contact"]) {
      expect(read(p)).toContain('const phoneNumber = "37494569212"');
    }
  });

  it("links the doctor's number and the clinic number for calling", () => {
    const all = pages.map(read).join("\n");
    expect(all).toContain("tel:+37494569212");
    expect(all).toContain("tel:+37494982832");
    expect(all).toContain("https://wa.me/37494569212");
  });

  it("points every Instagram profile link to @dr.vanush", () => {
    const all = pages.map(read).join("\n");
    const profiles = all.match(/https:\/\/www\.instagram\.com\/(?!reel\/)[^"'\s]*/g) ?? [];
    expect(profiles.length).toBeGreaterThan(0);
    for (const url of profiles) expect(url).toBe("https://www.instagram.com/dr.vanush/");
  });
});
