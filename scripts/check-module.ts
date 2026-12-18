// Module-exists check for the business-analyst skill.
//
// Answers two questions against your Semantius instance, via the
// semantius CLI (must be installed and signed in: `semantius use <host>`):
//
//   1. Exact: does the proposed module (name and slug) exist?
//   2. Overlap: which other modules already hold the researched key
//      entities, ranked by how many they hold?
//
// Exact hit means extend that module, never rebuild. Overlap is
// evidence for the agent to judge: generic entities (Vendor, Contract)
// prove nothing, domain entities (Candidate, SaaS Application) suggest
// a differently named twin. No threshold verdict. Entity matching is
// by normalized label (singular/plural), so renamed entities are missed.
//
// Usage: bun scripts/check-module.ts "<Module Name>" <module-slug> "<Entity One,Entity Two,...>"
// Output: JSON on stdout. Exit 0 = check ran, 1 = CLI missing or failed.

import { spawnSync } from "node:child_process";

const MODULE_NAME = process.argv[2] ?? "";
const MODULE_SLUG = process.argv[3] ?? "";
const KEY_ENTITIES: string[] = (process.argv[4] ?? "").split(",").map((s) => s.trim()).filter(Boolean);

type Module = { id: number; module_name: string; module_slug: string };
type Entity = {
  table_name: string;
  singular_label: string;
  plural_label: string;
  module_id: number;
};

const call = <T>(tool: string, args: object): T => {
  const r = spawnSync("semantius", ["call", "crud", tool, JSON.stringify(args)], {
    encoding: "utf8",
    timeout: 30_000,
  });
  if (r.error || r.status !== 0) {
    const timedOut = (r.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT";
    console.error(
      timedOut
        ? `semantius CLI timed out (${tool}) after 30s: network or instance unreachable, not an install problem. Check connectivity and retry.`
        : `semantius CLI failed (${tool}): ${r.error?.message ?? r.stderr ?? r.status}`,
    );
    if (!timedOut) {
      console.error("Install the CLI and sign in first: semantius use <your-host>");
    }
    process.exit(1);
  }
  return JSON.parse(r.stdout) as T;
};

const normalize = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/s$/, "");

const MODULE_LIMIT = 1000;
const ENTITY_LIMIT = 5000;
const modules = call<Module[]>("read_module", {
  select: "id,module_name,module_slug",
  limit: MODULE_LIMIT,
});
const entities = call<Entity[]>("read_entity", {
  select: "table_name,singular_label,plural_label,module_id",
  limit: ENTITY_LIMIT,
});
const truncated =
  modules.length >= MODULE_LIMIT || entities.length >= ENTITY_LIMIT;
if (truncated) {
  console.error(
    "WARNING: result hit the read limit; the check may miss modules " +
      "or entities and a 'build new' verdict is not reliable.",
  );
}

const exact = modules.find((m) => m.module_slug === MODULE_SLUG) ?? null;
// Both name and slug are unique fields: a module with the deterministic
// name under a different slug would collide on build, so it is an exact
// hit too, not "build new".
const exactByName =
  exact ?? modules.find((m) => m.module_name === MODULE_NAME) ?? null;

const wanted = new Map(KEY_ENTITIES.map((e) => [normalize(e), e]));
const byModule = new Map<number, string[]>();
for (const e of entities) {
  for (const label of [e.singular_label, e.plural_label]) {
    const hit = wanted.get(normalize(label ?? ""));
    if (hit) {
      const list = byModule.get(e.module_id) ?? [];
      if (!list.includes(hit)) list.push(hit);
      byModule.set(e.module_id, list);
    }
  }
}

const overlap = [...byModule.entries()]
  .map(([moduleId, matched]) => {
    const m = modules.find((x) => x.id === moduleId);
    return {
      module: m?.module_name ?? `module ${moduleId}`,
      slug: m?.module_slug ?? null,
      matchedEntities: matched,
      matched: matched.length,
      of: KEY_ENTITIES.length,
    };
  })
  .sort((a, b) => b.matched - a.matched);

console.log(
  JSON.stringify(
    {
      moduleName: MODULE_NAME,
      moduleSlug: MODULE_SLUG,
      exactMatch: exactByName
        ? { module: exactByName.module_name, slug: exactByName.module_slug }
        : null,
      overlap,
      truncated,
      verdict: exactByName
        ? "exists: extend this module, never rebuild"
        : "no exact module: judge the overlap evidence; build new unless a listed module is this domain under another name",
    },
    null,
    2,
  ),
);
