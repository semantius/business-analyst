// Prints the filtered model in short, for the overview, the decisions and
// the build (SKILL.md, steps 6, 8 and 9), so that nobody has to read the
// long files it comes from.
//
// Usage: bun scripts/overview.ts <result.json> <filtered.json>
//
// The features by level, each with its job, entities and lists as they are
// built, what is on request in existing research, what the request names,
// the boundary decisions, shared entities, links, other domains, automations,
// notes, limits and products. What a run researched besides, such as
// completeness, variance and the sources, stays in its own files.

import { readFileSync } from "node:fs";
import { subjectOf } from "./find-domain.ts";

type Obj = Record<string, any>;
const [resultPath, filteredPath, ...extra] = process.argv.slice(2);
if (!resultPath || !filteredPath || extra.length) {
  console.error("Usage: bun scripts/overview.ts <result.json> <filtered.json>");
  process.exit(2);
}
const read = (path: string): Obj => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    console.error(`Cannot read ${path} as JSON: ${(e as Error).message}`);
    process.exit(2);
  }
};
const result = read(resultPath);
const filtered = read(filteredPath);
const key = (s: unknown) => String(s ?? "").trim().toLowerCase().replace(/[\s_-]+/g, " ").replace(/s$/, "");
const features = new Map<string, Obj>(result.features.map((f: Obj) => [key(f.name), f]));
const listKeys = new Set<string>(result.lists.map((x: Obj) => key(x.name)));
const built: Obj[] = filtered.placement;
const lines: string[] = [];
const block = (title: string, items: string[]) => {
  if (items.length) lines.push("", `${title}:`, ...items.map((x) => `- ${x}`));
};
const sentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

// The most used first, as the result has them; each domain on its own.
const inOrder: Obj[] = result.features
  .map((f: Obj) => filtered.features.find((x: Obj) => key(x.name) === key(f.name)))
  .filter(Boolean);
const domainOf = (f: Obj): string => features.get(key(f.name))?.domain ?? "";
const domains = [...new Set(inOrder.map(domainOf))];
for (const domain of domains)
  for (const [status, label] of [["core", "core"], ["common", "common"], ["also_available", "also available"]])
    block(
      domain ? `${domain}, ${label}` : label,
      inOrder
        .filter((f) => f.status === status && domainOf(f) === domain)
        .map((f) => {
          const job = features.get(key(f.name))?.job;
          const things = built.filter((t) => t.features.some((x: string) => key(x) === key(f.name))).map((t) => t.name as string);
          const [entities, lists] = [things.filter((t) => !listKeys.has(key(t))), things.filter((t) => listKeys.has(key(t)))];
          return `${f.name}: ${job ? `${sentence(job)} ` : ""}Entities: ${entities.join(", ")}.${lists.length ? ` Lists: ${lists.join(", ")}.` : ""}`;
        }),
    );
const onRequest = inOrder.filter((f) => f.status === "cut" && features.get(key(f.name))?.level).map((f) => f.name);
if (onRequest.length) lines.push("", `on request (${onRequest.length}): ${onRequest.join(", ")}`);
block("named by the request", (filtered.named ?? []).map((n: Obj) => `"${n.words}": ${n.is ? `built, ${n.is}` : `not built, ${n.not_built}`}`));
block("boundary decisions, to ask", (result.boundary_decisions ?? []).map((d: Obj) => `${d.topic}: ${d.candidate}, ${d.classification === "feature" ? "a feature of this module" : "a neighboring domain"} by default`));
block("leads to another domain", (result.links ?? []).map((l: Obj) => `${l.from} to ${l.to}: ${l.how}`));
const isBuilt = (name: string) => built.some((t) => key(t.name) === key(name));
const shared = result.entities.filter((e: Obj) => e.shared_reference && isBuilt(e.name)).map((e: Obj) => e.name);
if (shared.length) lines.push("", `shared with other domains: ${shared.join(", ")}`);
// Work with a feature that is built is not left to another domain.
const others: Obj[] = result.neighboring_domains.filter((d: Obj) => !filtered.features.some((f: Obj) => f.status === "core" && key(f.name) === key(d.name)));
const plain = others.filter((d) => !d.boundary && !d.handoff).map((d) => d.name);
block("other domains, not built", [...(plain.length ? [plain.join(", ")] : []), ...others.filter((d) => d.boundary || d.handoff).map((d) => `${d.name}: ${[d.boundary, d.handoff].filter(Boolean).join(" ")}`)]);
const automations = (result.side_effects ?? []).filter((x: Obj) => x.entities.every(isBuilt)).map((x: Obj) => x.name);
if (automations.length) lines.push("", `automations, not part of the build: ${automations.join(", ")}`);
// A note about an entity only optional features have goes with them.
const isCore = (name: string) => filtered.features.some((f: Obj) => key(f.name) === key(name) && f.status === "core");
block("notes", filtered.notes.map((n: Obj) => {
  const about = subjectOf(n.text, result.entities.map((e: Obj) => e.name));
  const homes: string[] = built.find((t) => key(t.name) === key(about))?.features ?? [];
  return homes.length && !homes.some(isCore) ? `${n.text} Only with ${homes.join(" or ")}.` : n.text;
}));
block("limits", filtered.limits);
lines.push("", `products: ${result.products.map((p: Obj) => p.name).join(", ") || "none"}`);
console.log(lines.join("\n").trim());
