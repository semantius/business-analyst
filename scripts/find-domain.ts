// Finds existing research for a request and turns it into a result
// (references/existing-research.md).
//
// Usage: bun scripts/find-domain.ts "<words>" <found.json>
//        bun scripts/find-domain.ts --extract <DOMAIN> <found.json> <result.json>
//            [--only "<Feature A,Feature B>"] [--with "<Entity A,Entity B>"]
//
// The first form asks the domain finder through the semantius CLI, adds the
// answer to <found.json>, and prints what is needed to judge it: the domains
// found, each with the name and slug for a module of the whole domain, the
// names of its features by level, its products and its related domains. The research itself stays in the file. Ask as often as
// needed with the same file. When nothing is found, or the finder cannot be
// reached, it says so and exits 0: then the domain is researched.
//
// The second form writes the research of one domain as a result with the
// structure of a run (references/research-process.md, section 6), so
// scripts/combine.ts and scripts/filter.ts take it. Its features have a
// "level" instead of a score, the most used first ("tie_order"); what the
// existing research does not say is null or empty. --only takes only these
// features, for a narrow job; the script names the core entities this
// leaves out, and --with adds those the job needs to every feature taken.
// What is on request in the whole system is offered when it is taken so.
// The result is long: scripts/overview.ts prints it in short.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Level } from "./levels.ts";

type Feature = { name: string; entities: string[]; enums?: string[]; job?: string };
type Research = {
  research: string;
  features: Record<"core" | "common" | "alsoAvailable" | "onRequest", Feature[]>;
  products?: string[];
  modelNotes?: string[];
  implementationNotes?: { name: string; what: string; entities: string[] }[];
  relatedDomains?: { name: string; entities?: string[] }[];
};
type Match = { domainId: string; domainTitle: string; percent: number };
type Answer = { result: { match: boolean; matchPercent: number; domains: Match[] }; domains: Record<string, Research> };
export type Found = { asked: { words: string; match: boolean; domains: Match[] }[]; domains: Record<string, Research & { title: string }> };

// The levels of the existing research, as the filter calls them. What is on
// request there is cut here: never offered, built only when it is named.
const LEVEL: [keyof Research["features"], Level, string][] = [
  ["core", "core", "core"],
  ["common", "common", "common"],
  ["alsoAvailable", "also_available", "also available"],
  ["onRequest", "cut", "on request"],
];
// All existing research is made for this segment.
const SEGMENT = { size: "about 100 to 1,000 employees", country: "United States" };

const low = (s: unknown) => String(s ?? "").trim().toLowerCase();
const key = (s: unknown) => low(s).replace(/[\s_-]+/g, " ").replace(/s$/, "");
const unique = (names: string[]) => [...new Map(names.map((n) => [key(n), n])).values()];
const usable = (r: Research | undefined): r is Research =>
  Array.isArray(r?.features?.core) && r.features.core.length > 0 && LEVEL.every(([level]) => Array.isArray(r.features[level]));

// The slug is the acronym people use, which is an id of 2 to 6 capital
// letters. An id such as WORK-MGMT is internal: then it is the whole name.
const slugOf = (id: string, title: string) => (/^[A-Z]{2,6}$/.test(id) ? id.toLowerCase() : title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));

// Adds an answer to what was found and returns the lines to print. A domain
// an earlier answer had is not described again.
export const add = (found: Found, words: string, answer: Answer): string[] => {
  const matches = (answer.result.match ? answer.result.domains : []).filter((m) => usable(answer.domains?.[m.domainId]));
  found.asked.push({ words, match: matches.length > 0, domains: matches });
  if (!matches.length) return ["nothing found: research it"];
  const lines = [`found: ${matches.map((m) => `${m.domainId} (${m.domainTitle}, ${m.percent}%)`).join(", ")}`];
  for (const { domainId, domainTitle } of matches) {
    if (found.domains[domainId]) {
      lines.push("", `${domainId}: as above`);
      continue;
    }
    const r = answer.domains[domainId];
    found.domains[domainId] = { title: domainTitle, ...r };
    lines.push("", `${domainId}: ${domainTitle}`, `- module: ${domainTitle} (\`${slugOf(domainId, domainTitle)}\`)`);
    for (const [level, , label] of LEVEL) lines.push(`- ${label}: ${r.features[level].map((f) => f.name).join(", ") || "none"}`);
    lines.push(`- products: ${(r.products ?? []).join(", ") || "none"}`);
    lines.push(`- other domains, not in it: ${(r.relatedDomains ?? []).map((d) => d.name).join(", ") || "none"}`);
  }
  return lines;
};

// The entity a model note is about: the note starts with its name, mostly in
// the singular, "Agency" for "Agencies". The longest name that fits.
const singulars = (name: string) => [low(name), low(name).replace(/ies$/, "y"), low(name).replace(/es$/, ""), low(name).replace(/s$/, "")];
export const subjectOf = (note: string, names: string[]): string | undefined =>
  names
    .flatMap((name) => singulars(name).map((word) => ({ name, word })))
    .filter(({ word }) => low(note).startsWith(`${word} `))
    .sort((a, b) => b.word.length - a.word.length)[0]?.name;

export type Options = { only?: string[]; with?: string[] };
export const toResult = (found: Found, id: string, options: Options = {}) => {
  const research = found.domains[id];
  if (!research) throw new Error(`"${id}" is not in the file. It has: ${Object.keys(found.domains).join(", ") || "nothing"}.`);
  const all = LEVEL.flatMap(([from, level]) => research.features[from].map((f) => ({ ...f, level })));
  const pick = (names: string[], known: string[], what: string) =>
    names.map((name) => {
      const there = known.find((x) => low(x) === low(name)) ?? known.find((x) => key(x) === key(name));
      if (!there) throw new Error(`${id} has no ${what} "${name}".`);
      return there;
    });
  const allEntities = unique(all.flatMap((f) => f.entities));
  const only = options.only && pick(options.only, all.map((f) => f.name), "feature");
  if (options.with && !only) throw new Error("--with belongs to --only: without it every entity is there.");
  const extra = pick(options.with ?? [], allEntities, "entity");
  const taken = all
    .filter((f) => !only || only.includes(f.name))
    .map((f) => ({ ...f, level: only && f.level === "cut" ? ("also_available" as Level) : f.level, entities: unique([...f.entities, ...extra]), lists: f.enums ?? [] }));

  const related = (name: string) => (research.relatedDomains ?? []).filter((d) => d.entities?.some((x) => key(x) === key(name))).map((d) => d.name);
  const things = (kind: "entities" | "lists") =>
    unique(taken.flatMap((f) => f[kind]))
      .sort()
      .map((name) => ({
        name,
        features: taken.filter((f) => f[kind].some((x) => key(x) === key(name))).map((f) => f.name),
        size: null, fields: null, common_fields: [], added_by: null,
        // Another domain owns it or uses it too; which one owns it is not said.
        shared_reference: kind === "entities" && related(name).length > 0,
        owner_domain: null,
        also_used_by: kind === "entities" ? related(name) : [],
        request_named: false, provided: null, runs: 1,
        memory: { entity: 0, list: 0 },
        products: { entity: [], list: [] },
      }));
  const entities = things("entities");
  const has = (name: string) => entities.some((e) => key(e.name) === key(name));

  // A note goes with the features that have its entity. An entity added with
  // --with is only referred to: what the whole system records on it, such as
  // an employee's social security number, is not for this job.
  const own = all.filter((f) => !only || only.includes(f.name)).flatMap((f) => [...f.entities, ...(f.enums ?? [])]);
  const isOwn = (name: string) => own.some((x) => key(x) === key(name));
  const notes = (research.modelNotes ?? []).filter((note) => {
    const about = subjectOf(note, allEntities);
    return about === undefined || isOwn(about);
  });
  const result = {
    runs: 1,
    existing_research: research.research,
    request: found.asked[0]?.words ?? "",
    scenario: only ? "subset_of_saas_domain" : "saas_domain",
    segment: SEGMENT,
    products: (research.products ?? []).map((name) => ({ name, runs: 1 })),
    features: taken.map((f, i) => ({
      name: f.name, job: f.job ?? null, leave_out: null, defining_entities: [], subset_scope: only ? "narrow" : null, expansion_group: null,
      request_named: false, descriptions: [], level: f.level, tie_order: i + 1, used: null, used_each: [], provided: null, runs: 1, memory: 0,
      products: [], entities: f.entities, lists: f.lists,
    })),
    entities,
    lists: things("lists"),
    // What such systems do beyond keeping records, such as a calendar sync.
    side_effects: (research.implementationNotes ?? [])
      .filter((x) => x.entities.every(isOwn))
      .map((x) => ({ name: x.name, what: x.what, entities: x.entities, used: null, used_each: [], provided: null, runs: 1, memory: 0, products: [] })),
    neighboring_domains: (research.relatedDomains ?? []).map((d) => ({ name: d.name, job: null, boundary: "", handoff: "", runs: 1, memory: 0 })),
    obligations: [],
    boundary_decisions: [],
    completeness: { complete: true, inputs_unclassified: [], vendor_objects_unclassified: [], flows_unclassified: [], closure_contradictions_unexplained: 0, packaging_unchecked: [] },
    variance: { memory_only: [], kind_contradicted: [], feature_contradicted: [], neighboring_domain_contradicted: [], products_dropped: [], closure_contradictions: [] },
    notes,
  };
  return {
    result,
    coreLeftOut: unique(research.features.core.flatMap((f) => f.entities)).filter((name) => !has(name)),
    notesLeftOut: (research.modelNotes ?? []).length - notes.length,
  };
};

// A failed call costs minutes of research, so it is tried twice.
const ask = (words: string): Answer | string => {
  let why = "";
  for (let i = 0; i < 2; i++) {
    const r = spawnSync("semantius", ["call", "crud", "findDomain", JSON.stringify({ prompt: words.slice(0, 4000) })], {
      encoding: "utf8", timeout: 30_000, maxBuffer: 64 * 1024 * 1024,
    });
    try {
      if (r.error) throw r.error;
      if (r.status !== 0) throw new Error(r.stderr || r.stdout || `exit ${r.status}`);
      const answer = JSON.parse(r.stdout);
      if (typeof answer?.result?.match !== "boolean" || !Array.isArray(answer.result.domains)) throw new Error("an answer without a result");
      return answer;
    } catch (e) {
      why = (e as Error).message.trim().split("\n")[0];
    }
  }
  return why;
};

if (import.meta.main) {
  const usage = (): never => {
    console.error('Usage: bun scripts/find-domain.ts "<words>" <found.json>\n       bun scripts/find-domain.ts --extract <DOMAIN> <found.json> <result.json> [--only "<Feature,Feature>"] [--with "<Entity,Entity>"]');
    process.exit(2);
  };
  const argv = process.argv.slice(2);
  const option = (name: string): string[] | undefined => {
    const at = argv.indexOf(name);
    if (at < 0) return undefined;
    const names = (argv.splice(at, 2)[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    return names.length ? names : usage();
  };
  const readFound = (path: string): Found => {
    try {
      const found = JSON.parse(readFileSync(path, "utf8"));
      if (!Array.isArray(found?.asked) || typeof found.domains !== "object") throw new Error("it was not written by this script");
      return found;
    } catch (e) {
      console.error(`Cannot read ${path}: ${(e as Error).message}. Delete it and look up again.`);
      process.exit(1);
    }
  };
  const write = (path: string, value: unknown) => {
    if (!existsSync(dirname(path))) mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
  };
  if (argv[0] === "--extract") {
    const options = { only: option("--only"), with: option("--with") };
    const [, id, foundPath, outPath, ...more] = argv;
    if (!id || !foundPath || !outPath || more.length) usage();
    try {
      const { result, coreLeftOut, notesLeftOut } = toResult(readFound(foundPath), id, options);
      write(outPath, result);
      const count = (level: Level) => result.features.filter((f) => f.level === level).length;
      console.log(
        `extracted: ${id}, ${result.features.length} features (${count("core")} core, ${count("common")} common, ${count("also_available")} also available, ${count("cut")} on request), ` +
          `${result.entities.length} entities, ${result.lists.length} lists, ${result.notes.length} notes; written to ${outPath}`,
      );
      if (options.only && coreLeftOut.length) console.log(`core entities left out: ${coreLeftOut.join(", ")}. Add what the job needs with --with.`);
      if (notesLeftOut) console.log(`notes left out, not about this job: ${notesLeftOut}`);
    } catch (e) {
      console.error((e as Error).message);
      process.exit(1);
    }
  } else {
    const [words, foundPath, ...more] = argv;
    if (!words?.trim() || words.startsWith("--") || !foundPath || more.length) usage();
    // Read before asking: an answer that cannot be added is lost.
    const found: Found = existsSync(foundPath) ? readFound(foundPath) : { asked: [], domains: {} };
    const answer = ask(words.trim());
    if (typeof answer === "string") console.log(`not available (${answer}): research it`);
    else {
      const lines = add(found, words.trim(), answer);
      write(foundPath, found);
      console.log(lines.join("\n"));
    }
  }
}
