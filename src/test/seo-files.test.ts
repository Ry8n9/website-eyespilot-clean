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

describe("vercel.json", () => {
  it("ne réécrit que les routes déclarées dans App.tsx : le reste reçoit un 404", () => {
    const routes = [...read("src/App.tsx").matchAll(/path="([^"*]+)"/g)].map((m) => m[1]);
    const config = JSON.parse(read("vercel.json")) as { rewrites: { source: string; destination: string }[] };
    expect(config.rewrites.map((r) => r.source)).toEqual(routes);
    config.rewrites.forEach((r) => expect(r.destination).toBe("/index.html"));
  });
});
