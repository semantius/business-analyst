// The level of every feature by its score (references/filter.md): core,
// common, also available or cut. scripts/filter.ts checks the filter's
// decisions with it, and a merge of several runs finds the ties with it.

export const CORE_SHARE = 75; // or more: built for everyone, without a limit
// About half, as ratings are in steps of 10: can be common.
export const COMMON_SHARE = 45;
// Two lists are offered beside the core: the common features, and those
// also available. Each ends after at most MAX_LIST.
export const MAX_LIST = 8;
export const MIN_LIST = 4;

// share: the rounded score. order: in a merge, the place among features
// with this score, those more runs found first; without it, or with the
// same place, they are equal. runs: how many runs found it.
export type Scored = { name: string; share: number; order?: number | null; runs?: number };
export type Level = "core" | "common" | "also_available" | "cut";

// A feature from existing research (references/existing-research.md) has
// its level and no score. Beside features with a score it ranks at the
// top of its level, so at the same level the existing research wins.
const TOP: Record<Level, number> = { core: 100, common: CORE_SHARE - 0.5, also_available: COMMON_SHARE - 0.5, cut: 0 };
export const LEVELS = Object.keys(TOP) as Level[];
export const weightOf = (f: { used?: number | null; level?: Level }): number => (f.level ? TOP[f.level] : (f.used ?? 0));

const equal = (a: Scored, b: Scored): boolean =>
  a.share === b.share && (a.order == null || b.order == null || a.order === b.order);
const sorted = (features: Scored[]): Scored[] =>
  [...features].sort((a, b) => b.share - a.share || (a.order ?? Infinity) - (b.order ?? Infinity) || 0);

// How many of the features, the most used first, a list holds. Equal
// features always get the same level: when the last one in and the first
// one out are equal, the border moves up to where the tie begins. Only
// when that would leave fewer than MIN_LIST does the whole tie come in.
const listEnd = (features: Scored[]): number => {
  if (features.length <= MAX_LIST || !equal(features[MAX_LIST - 1], features[MAX_LIST])) return Math.min(features.length, MAX_LIST);
  const tie = features.map((f) => equal(f, features[MAX_LIST]));
  return tie.indexOf(true) >= MIN_LIST ? tie.indexOf(true) : tie.lastIndexOf(true) + 1;
};

// In a merge of several runs, what only one run found is in neither list,
// however high that run rated it.
const lists = (features: Scored[], runs: number, end: (list: Scored[]) => number) => {
  const all = sorted(features);
  const core = all.filter((f) => f.share >= CORE_SHARE);
  const rest = all.slice(core.length);
  const offered = rest.filter((f) => runs < 2 || (f.runs ?? 1) >= 2);
  const common = offered.filter((f) => f.share >= COMMON_SHARE);
  const commonEnd = end(common);
  const others = offered.slice(commonEnd);
  return { core, common, commonEnd, others, othersEnd: end(others) };
};

export const levelsOf = (features: Scored[], runs: number): Map<string, Level> => {
  const { core, common, commonEnd, others, othersEnd } = lists(features, runs, listEnd);
  const levels = new Map<string, Level>(features.map((f) => [f.name, "cut"]));
  for (const f of core) levels.set(f.name, "core");
  for (const f of common.slice(0, commonEnd)) levels.set(f.name, "common");
  for (const f of others.slice(0, othersEnd)) levels.set(f.name, "also_available");
  return levels;
};

// The groups of equal features the end of a list falls into: their order
// decides which of them are still in.
export const tiesOf = (features: Scored[], runs: number): string[][] => {
  const { common, others } = lists(features, runs, (list) => Math.min(list.length, MAX_LIST));
  const groups = new Map<number, string[]>();
  for (const list of [common, others]) {
    const next = list[MAX_LIST];
    if (next && equal(list[MAX_LIST - 1], next) && !groups.has(next.share))
      groups.set(next.share, list.filter((f) => f.share === next.share).map((f) => f.name));
  }
  return [...groups.values()];
};
