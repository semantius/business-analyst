// Compare a judge agent's classification output against the
// fixed phrase bank in tests/classification-bank.json.
// Run: bun tests/compare-classification.ts <judge-output.json>
// Judge output: an array of entries with id, primary, and
// domains (array of domain names the judge recorded).
// Exit code is 1 when any phrase fails.

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";

type BankPhrase = {
  id: string;
  phrase: string;
  expected_primary: string[];
  // The accepted names of one domain, or one such list per domain.
  expected_domains: string[] | string[][];
  make_or_break: boolean;
};

type JudgeEntry = {
  id: string;
  primary: string;
  domains?: string[];
};

const bankPath = join(dirname(process.argv[1]), "classification-bank.json");
const bank = JSON.parse(readFileSync(bankPath, "utf8")) as {
  phrases: BankPhrase[];
};
const judgePath = process.argv[2];
if (!judgePath) {
  console.error("Usage: bun tests/compare-classification.ts <judge-output.json>");
  process.exit(2);
}
const judged = JSON.parse(readFileSync(judgePath, "utf8")) as JudgeEntry[];
const byId = new Map(judged.map((entry) => [entry.id, entry]));

const norm = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

let passed = 0;
let failed = 0;
let breakFailed = 0;

for (const phrase of bank.phrases) {
  const entry = byId.get(phrase.id);
  const problems: string[] = [];
  if (!entry) {
    problems.push("no judge entry");
  } else {
    if (!phrase.expected_primary.includes(entry.primary))
      problems.push(
        `primary is "${entry.primary}", expected one of ${phrase.expected_primary.join(", ")}`,
      );
    const expectedDomains = (
      typeof phrase.expected_domains[0] === "string"
        ? [phrase.expected_domains]
        : phrase.expected_domains
    ) as string[][];
    const domains = entry.domains ?? [];
    if (domains.length < expectedDomains.length)
      problems.push(
        `names ${domains.length} domains, expected ${expectedDomains.length}`,
      );
    for (const names of expectedDomains)
      if (
        !domains.some((domain) =>
          names.some(
            (expected) =>
              norm(domain).includes(norm(expected)) ||
              norm(expected).includes(norm(domain)),
          ),
        )
      )
        problems.push(
          `domains ${JSON.stringify(domains)} match none of the expected ${JSON.stringify(names)}`,
        );
  }
  if (problems.length === 0) {
    passed += 1;
    console.log(`PASS ${phrase.id}`);
  } else {
    failed += 1;
    if (phrase.make_or_break) breakFailed += 1;
    console.log(
      `FAIL ${phrase.id}${phrase.make_or_break ? " (make-or-break)" : ""}: ${problems.join("; ")}`,
    );
  }
}

console.log(
  `\n${passed} passed, ${failed} failed, ${breakFailed} make-or-break failed, of ${bank.phrases.length} phrases.`,
);
process.exit(failed === 0 ? 0 : 1);
