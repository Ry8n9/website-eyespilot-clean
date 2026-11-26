import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";

const read = (p: string) => readFileSync(resolve(__dirname, "../..", p), "utf-8");
const canonical = read("index.html").match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "";

describe("sitemap et robots", () => {
  it("le sitemap liste les 3 routes sur le domaine canonique", () => {
    const locs = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(canonical).toMatch(/^https:\/\//);
    expect(locs).toEqual([canonical, `${canonical}mentions-legales`, `${canonical}confidentialite`]);
  });

  it("robots.txt déclare le sitemap et ne bloque rien", () => {
    const robots = read("public/robots.txt");
    expect(robots).toContain(`Sitemap: ${canonical}sitemap.xml`);
    expect(robots).not.toMatch(/^Disallow:\s*\S/m);
  });
});
