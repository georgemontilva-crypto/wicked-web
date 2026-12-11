import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LINES } from "@shared/lines";
import { catalogRows, DROPS, labReportRows } from "./seed";

const pub = (url: string) => path.resolve(__dirname, "../client/public", url.replace(/^\//, ""));

describe("seed catalogue", () => {
  const rows = catalogRows();

  it("has the 42 WICK'D flavours, six per line, in the seven known lines", () => {
    expect(rows).toHaveLength(42);
    for (const line of LINES) {
      expect(rows.filter(r => r.collection === line.name)).toHaveLength(6);
    }
  });

  it("puts every Winter Edition product in a drop, so it reaches a live database", () => {
    const dropped = new Set(DROPS.flatMap(d => d.collections));
    for (const line of LINES.filter(l => l.season === "winter")) {
      expect(dropped.has(line.name), line.name).toBe(true);
    }
  });

  it("sorts the Winter Edition before the year-round lines without collisions", () => {
    expect(new Set(rows.map(r => r.sortOrder)).size).toBe(rows.length);
    const winter = rows.filter(r => r.collection.startsWith("Winter"));
    const core = rows.filter(r => !r.collection.startsWith("Winter"));
    expect(Math.max(...winter.map(r => r.sortOrder))).toBeLessThan(Math.min(...core.map(r => r.sortOrder)));
  });

  it("uses unique slugs", () => {
    expect(new Set(rows.map(r => r.slug)).size).toBe(rows.length);
  });

  it("ships the photos of every product", () => {
    for (const r of rows) {
      expect(existsSync(pub(r.imageUrl)), r.imageUrl).toBe(true);
      if (r.altImageUrl) expect(existsSync(pub(r.altImageUrl)), r.altImageUrl).toBe(true);
    }
  });

  it("links every lab report to a seeded product and a shipped PDF of the right size", () => {
    const slugs = new Set(rows.map(r => r.slug));
    const reports = labReportRows();
    expect(reports).toHaveLength(18);
    for (const r of reports) {
      expect(slugs.has(r.slug), r.slug).toBe(true);
      expect(statSync(pub(r.fileUrl)).size).toBe(r.sizeBytes);
      expect(r.batch).toMatch(/^WCD\d{8}$/);
    }
  });
});
