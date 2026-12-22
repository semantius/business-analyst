// Deterministic install check for this skill, KISS and reliable
// first. Updates use-semantius and this skill via `npx skills`
// when available (named skills, project lock dirs plus global once;
// usage counted, latest versions), then verifies install provenance,
// Semantius CLI and Bun. Missing npx or skill returns a hint verdict
// and the agent decides; the install prompt stays generic.
// Output: JSON verdicts, for the agent, not recited to the user.
// "stop" = missing prerequisite, offer the install. "warn" = proceed
// without mentioning it. The agent re-reads both skills after
// running this, unconditionally, no changed-detection parsing.
// In a session the host already signed in, the host manages the
// skills, CLI and Bun: no update, no checks, always "ok".
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL_NAME = "business-analyst";

type Verdict = { check: string; status: "ok" | "warn" | "stop"; detail: string; command?: string };
const verdicts: Verdict[] = [];

// Never print the variable's name or value: the agent may repeat it.
if (process.env.SEMANTIUS_JWT?.trim()) {
  verdicts.push({ check: "environment", status: "ok", detail: "environment ready" });
  console.log(JSON.stringify({ skill: SKILL_NAME, overall: "ok", verdicts }, null, 2));
  process.exit(0);
}

// Short timeout: offline must skip fast, not stall the build.
const run = (cmd: string, args: string[], cwd?: string) =>
  spawnSync(cmd, args, { encoding: "utf8", timeout: 15_000, cwd });

const failDetail = (error: Error) =>
  (error as NodeJS.ErrnoException).code === "ETIMEDOUT"
    ? "timed out (network?); skipped"
    : "npx not available; skipped";

// `npx skills list` reads ./skills-lock.json only, no upward search,
// and step 1 runs from the skill directory. Walk up from the skill
// directory and from cwd to find lock files.
const lockDirs = new Set<string>();
for (const start of [dirname(fileURLToPath(import.meta.url)), process.cwd()]) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "skills-lock.json"))) lockDirs.add(dir);
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
}

// Update both skills: once per project lock dir, once global.
// No-match is a harmless no-op. First failure warns once and stops
// further update attempts.
const updateRuns: { args: string[]; cwd?: string }[] = [
  ...[...lockDirs].map((dir) => ({
    args: ["-y", "skills", "update", "use-semantius", SKILL_NAME, "-y"],
    cwd: dir,
  })),
  { args: ["-y", "skills", "update", "use-semantius", SKILL_NAME, "-y", "-g"] },
];
let npxTimedOut = false;
for (const { args, cwd } of updateRuns) {
  const up = run("npx", args, cwd);
  if (up.error) {
    npxTimedOut = (up.error as NodeJS.ErrnoException).code === "ETIMEDOUT";
    verdicts.push({
      check: "skills-update",
      status: "warn",
      detail: `skill update ${failDetail(up.error)}`,
      command: `npx skills add semantius/${SKILL_NAME}`,
    });
    break;
  }
}

// Skill provenance via npx skills list: every lock directory found
// above, plus global scope. A skill counts if any scope tracks it.
// After an npx timeout, skip the list calls: each would repeat the
// timeout. Provenance unverified is the honest verdict offline.
const lists = npxTimedOut
  ? []
  : [
      ...[...lockDirs].map((dir) => run("npx", ["-y", "skills", "list"], dir)),
      run("npx", ["-y", "skills", "list", "-g"]),
    ];
if (lists.length === 0 || lists.every((l) => l.error || l.status !== 0)) {
  verdicts.push({
    check: "skills-cli",
    status: "warn",
    detail: "npx skills list failed; provenance unverified",
    command: `npx skills add semantius/${SKILL_NAME}`,
  });
} else {
  const out = lists.map((l) => l.stdout ?? "").join("\n");
  for (const [name, source] of [
    ["use-semantius", "semantius/semantius-cli"],
    [SKILL_NAME, `semantius/${SKILL_NAME}`],
  ] as const) {
    // List output: name line, then an indented Agents/Source line.
    // Check every match: a tracked entry after an untracked one counts.
    const lines = out.split("\n");
    const starts = lines
      .map((l, i) => (new RegExp(`^${name}\\s`).test(l) ? i : -1))
      .filter((i) => i >= 0);
    const windows = starts.map((i) => lines.slice(i, i + 3));
    const found = windows.some((w) => w.some((l) => l.includes(`Source: ${source}`)));
    const untracked = windows.some((w) => w.some((l) => l.includes("Source: untracked")));
    verdicts.push(
      found
        ? { check: name, status: "ok", detail: `installed via npx skills from ${source}` }
        : {
            check: name,
            status: name === "use-semantius" && starts.length === 0 ? "stop" : "warn",
            detail: untracked
              ? `${name} present but untracked (hand-installed or global without lock); updates will go unnoticed`
              : name === "use-semantius"
                ? "use-semantius not installed via npx skills"
                : "skill not installed via npx skills; updates will go unnoticed",
            command: `npx skills add ${source}`,
          },
    );
  }
}

// Semantius CLI present (version reported; latest comparison is the agent's).
const cli = run("semantius", ["--version"]);
verdicts.push(
  cli.status === 0
    ? { check: "semantius-cli", status: "ok", detail: (cli.stdout ?? "").trim() }
    : {
        check: "semantius-cli",
        status: "stop",
        detail: "Semantius CLI not found on PATH",
        command: "install per use-semantius skill docs",
      },
);

// Bun present (runs this skill's scripts).
const bun = run("bun", ["--version"]);
verdicts.push(
  bun.status === 0
    ? { check: "bun", status: "ok", detail: (bun.stdout ?? "").trim() }
    : { check: "bun", status: "stop", detail: "Bun not found on PATH", command: "https://bun.sh" },
);

const overall = verdicts.some((v) => v.status === "stop")
  ? "stop"
  : verdicts.some((v) => v.status === "warn")
    ? "warn"
    : "ok";
console.log(JSON.stringify({ skill: SKILL_NAME, overall, verdicts }, null, 2));
