import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { isolateLtrRuns, renderPage } from "./transform";

const fallback = JSON.parse(
  fs.readFileSync(path.join(__dirname, "fallback.generated.json"), "utf8"),
) as { langs: { en: Record<string, string>; ru: Record<string, string> } };

describe("text direction", () => {
  it("serves Russian and English left-to-right with numbers untouched", () => {
    const html = "<html><head></head><body><p>+374 94 569212</p></body></html>";
    for (const lang of ["ru", "en"]) {
      const out = renderPage(html, { texts: {}, images: {}, lang });
      expect(out).toContain(`lang="${lang}" dir="ltr"`);
      expect(out).not.toContain("\u2066");
    }
  });

  it("still isolates numbers and handles if a right-to-left language is added", () => {
    const once = isolateLtrRuns("+374 94 569212");
    expect(once).toBe("\u2066+374 94 569212\u2069");
    expect(isolateLtrRuns(once)).toBe(once);
    expect(isolateLtrRuns("@dr.vanush")).toBe("\u2066@dr.vanush\u2069");
  });

  it("loads the shared layout styles on every page", () => {
    for (const page of ["index", "about", "service", "appoinment", "contact"]) {
      const html = fs.readFileSync(path.join(__dirname, "../../site", `${page}.html`), "utf8");
      expect(html, page).toContain('href="/rtl.css"');
    }
  });
});

describe("Spelling", () => {
  it("uses one English spelling style (no British variants)", () => {
    const all = Object.values(fallback.langs.en).join(" ");
    for (const word of ["practising", "sterilised", "Sterilisation", "coloured", "travelled"]) {
      expect(all, word).not.toContain(word);
    }
  });
});

describe("previous doctor's content", () => {
  it("is gone from every page and both languages", () => {
    const pages = ["index", "about", "service", "appoinment", "contact"]
      .map((p) => fs.readFileSync(path.join(__dirname, "../../site", `${p}.html`), "utf8"))
      .join("\n");
    const all = pages + JSON.stringify(fallback);
    expect(all).not.toMatch(/salama|husien|baghdad|mansour|clear dental|9647\d|dentist|root canal/i);
    expect(all).not.toMatch(/[\u0600-\u06FF]/);
  });
});
