// Combines the results of several domains of one job
// (references/jobs.md) into one result with the structure of a single
// run (references/research-process.md, section 6), so the filter and
// the lists work on it as on one run.
//
// Usage: bun scripts/combine.ts <combine.json> <result.json>
//
// combine.json:
//   runs       each "domain" with the "path" of its result, the main
//              domain first; a relative path starts at combine.json
//   same       what several domains have in common: "what" as "feature"
//              or "entity" (a list too), its "name" in the combined
//              result, and "in", the name each domain has for it
//   different  one name for different things: "what", the "name", and
//              "becomes", the new name in each domain that changes it
//   links      "from" and "to", the names in the combined result, and
//              "how" one leads to the other across domains
//
// Prints the errors, or one status line and writes <result.json>. No
// name of two domains is joined or kept apart without a word, except
// a shared reference entity both have marked as one. "runs" stays 1:
// the domains are parts of one model, not several runs of the same.
//
// A result can also be existing research (references/existing-research.md):
// its features have a "level" instead of a score, and keep it.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { weightOf } from "./levels.ts";

type Obj = Record<string, any>;
type What = "feature" | "entity";

const [combinePath, outPath, ...extra] = process.argv.slice(2);
if (!combinePath || !outPath || extra.length) {
  console.error("Usage: bun scripts/combine.ts <combine.json> <result.json>");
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
const errors: string[] = [];
const err = (m: string) => errors.push(m);
const low = (s: unknown) => String(s ?? "").trim().toLowerCase();
const key = (s: unknown) => low(s).replace(/[\s_-]+/g, " ").replace(/s$/, "");
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const list = (v: unknown, at: string): Obj[] => {
  if (!Array.isArray(v)) {
    err(`${at} must be an array.`);
    return [];
  }
  return v.filter((x, i) => (isObj(x) ? true : (err(`${at}[${i}] must be an object.`), false)));
};
const text = (o: Obj, field: string, at: string): string => {
  const v = o[field];
  if (typeof v === "string" && v.trim()) return v.trim();
  err(`${at}: "${field}" must be a non-empty string.`);
  return "";
};
const stop = () => {
  if (!errors.length) return;
  console.error(`${errors.length} error(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
};

// The runs: complete, with verified products, for one segment. Existing
// research is used for an organization of any size, so only its country
// has to fit.
const combine = read(combinePath);
type Run = { domain: string; result: Obj };
const entries = list(combine.runs, "runs").map((raw, i) => ({ domain: text(raw, "domain", `runs[${i}]`), path: text(raw, "path", `runs[${i}]`) }));
if (entries.length < 2) err("runs must name two domains or more; the result of one run is used as it is.");
stop();
const runs: Run[] = entries.map((r) => ({ domain: r.domain, result: read(resolve(dirname(combinePath), r.path)) }));
const segmentOf = (r: Run) => `${low(r.result.segment?.size)}, ${low(r.result.segment?.country)}`;
const isExisting = (r: Run) => typeof r.result.existing_research === "string";
// The run whose segment counts: the first one researched for this job.
const lead = runs.find((r) => !isExisting(r)) ?? runs[0];
const fits = (r: Run) => low(r.result.segment?.country) === low(lead.result.segment?.country) && (isExisting(r) || low(r.result.segment?.size) === low(lead.result.segment?.size));
for (const r of runs) {
  if (r.result.completeness?.complete !== true) err(`"${r.domain}": the run is incomplete. Finish its research first.`);
  // A part no domain covers has a run of its own when the main domain's
  // result is existing research.
  if (!r.result.products?.length && !(r.result.scenario === "no_domain" && runs.some(isExisting)))
    err(`"${r.domain}": the run has no verified vendor. A part no domain covers goes into the main domain's run.`);
  if (!fits(r)) err(`"${r.domain}": the run is for another segment (${segmentOf(r)}) than "${lead.domain}" (${segmentOf(lead)}).`);
}
stop();

// What combine.json says about names. Every other name stays.
const itemsOf = (r: Run, what: What): Obj[] => (what === "feature" ? r.result.features : [...r.result.entities, ...r.result.lists]);
type Decided = { name: string; same: Obj | null };
const decided = new Map<string, Decided>();
const place = (domain: string, what: string, name: string) => [key(domain), what, key(name)].join("|");
const decide = (raw: Obj, at: string, domain: string, name: string, to: Decided) => {
  const run = runs.find((r) => key(r.domain) === key(domain));
  if (!run) err(`${at}: "${domain}" is not the domain of a run.`);
  else if (!itemsOf(run, raw.what).some((x) => key(x.name) === key(name))) err(`${at}: "${domain}" has no ${raw.what} "${name}".`);
  else if (decided.has(place(domain, raw.what, name))) err(`${at}: "${name}" of "${domain}" appears twice.`);
  else decided.set(place(domain, raw.what, name), to);
};
for (const [part, field] of [["same", "in"], ["different", "becomes"]] as const)
  for (const [i, raw] of list(combine[part] ?? [], part).entries()) {
    const at = `${part}[${i}]`;
    const name = text(raw, "name", at);
    if (raw.what !== "feature" && raw.what !== "entity") {
      err(`${at}: "what" must be feature or entity.`);
      continue;
    }
    if (!isObj(raw[field])) err(`${at}: "${field}" must name each domain with its name for "${name}".`);
    else
      for (const domain of Object.keys(raw[field])) {
        const other = text(raw[field], domain, at);
        if (part === "same") decide(raw, at, domain, other, { name, same: raw });
        else decide(raw, at, domain, name, { name: other, same: null });
      }
  }

// The items of all runs under their names in the combined result. A
// name in more than one place is one thing when combine.json says so,
// or when every one is marked as a shared reference.
type Part = { run: Run; item: Obj; same: Obj | null };
const groupsOf = (what: What): Map<string, { name: string; parts: Part[] }> => {
  const groups = new Map<string, { name: string; parts: Part[] }>();
  for (const run of runs)
    for (const item of itemsOf(run, what)) {
      const to = decided.get(place(run.domain, what, item.name)) ?? { name: item.name, same: null };
      if (!groups.has(key(to.name))) groups.set(key(to.name), { name: to.name, parts: [] });
      groups.get(key(to.name))!.parts.push({ run, item, same: to.same });
    }
  for (const { name, parts } of groups.values()) {
    if (parts.length < 2) continue;
    const said = parts[0].same !== null && parts.every((p) => p.same === parts[0].same);
    if (said || (what === "entity" && parts.every((p) => p.item.shared_reference === true))) continue;
    err(`The ${what} "${name}" is in ${parts.map((p) => `"${p.run.domain}"`).join(" and ")}. Say in combine.json whether it is "same" or "different".`);
  }
  return groups;
};
const featureGroups = groupsOf("feature");
const thingGroups = groupsOf("entity");
const links = list(combine.links ?? [], "links").map((raw, i) => ({
  from: text(raw, "from", `links[${i}]`),
  to: text(raw, "to", `links[${i}]`),
  how: text(raw, "how", `links[${i}]`),
}));
for (const [i, link] of links.entries())
  for (const end of ["from", "to"] as const)
    if (link[end] && !thingGroups.has(key(link[end]))) err(`links[${i}]: "${link[end]}" is not an entity or list of the combined result.`);
stop();
const nameIn = (run: Run, what: What, name: string): string => {
  const to = decided.get(place(run.domain, what, name))?.name ?? name;
  return (what === "feature" ? featureGroups : thingGroups).get(key(to))?.name ?? to;
};

const unique = (names: string[]) => [...new Map(names.map((n) => [key(n), n])).values()];
const uniqueByName = (items: Obj[]): Obj[] => items.filter((x, i) => items.findIndex((y) => key(y.name) === key(x.name)) === i);
const larger = (order: string[], values: string[]) => order[Math.max(...values.map((v) => order.indexOf(v)))] ?? null;
// The share of the checked products of its domains that have it. Existing
// research does not say which product has what.
const provided = (parts: Part[], products: Obj[]) =>
  parts.some((p) => isExisting(p.run)) ? null : Math.round((products.length / uniqueByName(parts.flatMap((p) => p.run.result.products)).length) * 100);

// Entities and lists. Of the same one the larger band wins and the
// fields are united, so it is a list only when it is one everywhere.
const isEntity = (p: Part) => p.run.result.entities.includes(p.item);
const things = [...thingGroups.values()].map(({ name, parts }) => {
  const items = parts.map((p) => p.item);
  const features = unique(parts.flatMap((p) => p.item.features.map((f: string) => nameIn(p.run, "feature", f))));
  const entity = parts.some(isEntity);
  if (parts.length === 1) return { entity, item: { ...items[0], name, features } as Obj };
  const inMemory = Math.max(...items.map((x) => Math.max(x.memory.entity, x.memory.list)));
  const asEntity = uniqueByName(items.flatMap((x) => x.products.entity));
  const asList = uniqueByName(items.flatMap((x) => x.products.list)).filter((p) => !asEntity.some((e) => key(e.name) === key(p.name)));
  const item: Obj = {
    ...items[0],
    name,
    features,
    size: larger(["up_to_20", "more_than_20"], items.map((x) => x.size)),
    fields: larger(["name_only", "own_fields"], items.map((x) => x.fields)),
    common_fields: unique(items.flatMap((x) => x.common_fields)),
    added_by: larger(["never", "admin", "users"], items.map((x) => x.added_by)),
    shared_reference: items.some((x) => x.shared_reference),
    owner_domain: items.find((x) => x.owner_domain)?.owner_domain ?? null,
    also_used_by: unique(items.flatMap((x) => x.also_used_by)),
    request_named: items.some((x) => x.request_named),
    provided: provided(parts, [...asEntity, ...asList]),
    memory: { entity: entity ? inMemory : 0, list: entity ? 0 : inMemory },
    products: { entity: asEntity, list: asList },
  };
  return { entity, item };
});
const byName = (a: Obj, b: Obj) => a.name.localeCompare(b.name);
const entities = things.filter((t) => t.entity).map((t) => t.item).sort(byName);
const lists = things.filter((t) => !t.entity).map((t) => t.item).sort(byName);
const isList = (name: string) => lists.some((x) => key(x.name) === key(name));

// Features. The same one keeps the higher estimate of use, with the
// domain that has it, and brings what each domain needs in it. The
// filter gives each domain its own lists. Of existing research and a new
// run the higher level counts, at the same level the existing research.
// Existing research lists the most used first ("tie_order").
const order = (x: Obj) => (x.level ? x.tie_order : Infinity);
const byUse = (a: Obj, b: Obj) => weightOf(b) - weightOf(a) || (order(a) === order(b) ? 0 : order(a) - order(b));
const features = [...featureGroups.values()]
  .map(({ name, parts }): Obj => {
    const { item: best, run } = [...parts].sort((a, b) => byUse(a.item, b.item))[0];
    const items = parts.map((p) => p.item);
    const inside = (field: string) => unique(parts.flatMap((p) => p.item[field].map((x: string) => nameIn(p.run, "entity", x))));
    const holds = unique([...inside("entities"), ...inside("lists")]);
    const products = uniqueByName(items.flatMap((x) => x.products));
    return {
      ...best,
      name,
      job: best.job ?? items.find((x) => x.job)?.job ?? null,
      domain: run.domain,
      defining_entities: inside("defining_entities"),
      request_named: items.some((x) => x.request_named),
      descriptions: items.flatMap((x) => x.descriptions),
      provided: parts.length === 1 ? best.provided : provided(parts, products),
      memory: Math.max(...items.map((x) => x.memory)),
      products,
      entities: holds.filter((x) => !isList(x)),
      lists: holds.filter(isList),
    };
  })
  .sort((a, b) => byUse(a, b) || byName(a, b));

// The request already answered where a domain with its own run belongs:
// it is no neighbor and no question. Another neighbor that several
// domains have is one, with what each says about it.
const hasRun = (name: string) => runs.some((r) => key(r.domain) === key(name));
const neighbors = new Map<string, Obj>();
for (const d of runs.flatMap((r) => r.result.neighboring_domains as Obj[])) {
  if (hasRun(d.name)) continue;
  const known = neighbors.get(key(d.name));
  if (!known) neighbors.set(key(d.name), { ...d });
  else {
    for (const field of ["boundary", "handoff"]) if (!known[field].includes(d[field])) known[field] = `${known[field]} ${d[field]}`.trim();
    known.memory = Math.max(known.memory, d.memory);
  }
}
const decisions = new Map<string, Obj>();
for (const r of runs)
  for (const d of r.result.boundary_decisions as Obj[]) {
    if (hasRun(d.candidate)) continue;
    const candidate = d.classification === "feature" ? nameIn(r, "feature", d.candidate) : d.candidate;
    if (!decisions.has(key(candidate))) decisions.set(key(candidate), { ...d, candidate, topic: d.topic.replace(d.candidate, candidate) });
  }

const completeness = (field: string) => runs.flatMap((r) => r.result.completeness[field]);
const variance = (field: string, nameOf: (run: Run, name: string) => string = (_, name) => name) =>
  uniqueByName(runs.flatMap((r) => r.result.variance[field].map((x: Obj) => ({ ...x, name: nameOf(r, x.name) }))));
const asFeature = (run: Run, name: string) => nameIn(run, "feature", name);
const asThing = (run: Run, name: string) => nameIn(run, "entity", name);
const productsOf = new Map(things.map((t) => [key(t.item.name), t.item.products]));
const first = runs[0].result;
const notes = [...new Set(runs.flatMap((r) => (r.result.notes ?? []) as string[]))];
const result = {
  runs: 1,
  request: first.request,
  scenario: first.scenario,
  segment: lead.result.segment,
  products: uniqueByName(runs.flatMap((r) => r.result.products)),
  features,
  entities,
  lists,
  // Each domain lists its own; one name in two domains is joined by nobody.
  side_effects: runs.flatMap((r) => (r.result.side_effects ?? []).map((x: Obj) => ({ ...x, entities: x.entities.map((name: string) => nameIn(r, "entity", name)) }))),
  neighboring_domains: [...neighbors.values()],
  obligations: runs.flatMap((r) => r.result.obligations.map((o: Obj) => ({ ...o, records: o.records.map((x: string) => nameIn(r, "entity", x)) }))),
  boundary_decisions: [...decisions.values()],
  completeness: {
    complete: true,
    inputs_unclassified: completeness("inputs_unclassified"),
    vendor_objects_unclassified: completeness("vendor_objects_unclassified"),
    flows_unclassified: completeness("flows_unclassified"),
    closure_contradictions_unexplained: runs.reduce((sum, r) => sum + r.result.completeness.closure_contradictions_unexplained, 0),
    // Checked in one domain is checked.
    packaging_unchecked: [...featureGroups.values()]
      .filter((g) => g.parts.every((p) => p.run.result.completeness.packaging_unchecked.includes(p.item.name)))
      .map((g) => g.name),
  },
  variance: {
    memory_only: variance("memory_only", asThing).filter((x) => {
      const products = productsOf.get(key(x.name));
      return !products || products.entity.length + products.list.length === 0;
    }),
    kind_contradicted: variance("kind_contradicted", asThing),
    feature_contradicted: variance("feature_contradicted", asFeature),
    neighboring_domain_contradicted: variance("neighboring_domain_contradicted").filter((x) => !hasRun(x.name)),
    products_dropped: variance("products_dropped"),
    closure_contradictions: variance("closure_contradictions"),
  },
  ...(notes.length ? { notes } : {}),
  ...(links.length ? { links } : {}),
};
writeFileSync(outPath, JSON.stringify(result, null, 2) + "\n");
console.log(`combined: ${runs.length} domains, ${features.length} features, ${entities.length} entities, ${lists.length} lists; written to ${outPath}`);
