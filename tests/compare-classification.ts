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
  expected_domains: string[];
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
    if (phrase.expected_primary[0] === "cross_domain") {
      if (!entry.domains || entry.domains.length < 2)
        problems.push("cross_domain must name at least two domains");
      else if (
        phrase.expected_domains.length > 0 &&
        !entry.domains.some((domain) =>
          phrase.expected_domains.some(
            (expected) =>
              norm(domain).includes(norm(expected)) ||
              norm(expected).includes(norm(domain)),
          ),
        )
      )
        problems.push(
          `named domains ${JSON.stringify(entry.domains)} share none of the expected ${JSON.stringify(phrase.expected_domains)}`,
        );
    } else if (phrase.expected_domains.length > 0) {
      const domains = entry.domains ?? [];
      if (
        !domains.some((domain) =>
          phrase.expected_domains.some(
            (expected) =>
              norm(domain).includes(norm(expected)) ||
              norm(expected).includes(norm(domain)),
          ),
        )
      )
        problems.push(
          `domains ${JSON.stringify(domains)} match none of the expected ${JSON.stringify(phrase.expected_domains)}`,
        );
    }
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
