/**
 * Calibration test for the groundedness judge.
 *
 * A faithfulness score is only as trustworthy as the judge producing it, and
 * a judge that says "supported" to everything yields a beautiful, meaningless
 * 100%. These are negative controls: claims whose correct verdict is known in
 * advance, including two that are only subtly wrong. If this fails, the
 * groundedness numbers in the README should not be believed.
 */
import { judgeClaim, type Verdict } from "../src/lib/eval/groundedness";
import { geminiProvider, groqProvider } from "../src/lib/llm";

const SOURCE = [{
  publisher: "Financial Times",
  title: "Nvidia proposes renting its chips to foreign customers to limit smuggling",
  lede:
    "Nvidia will retain ownership of systems supplied to regional cloud providers in regulated markets, " +
    "chief executive Jensen Huang told Congress on Wednesday. The company said the change would give it " +
    "visibility into who is using the hardware. Huang said Nvidia would also track the location of its " +
    "systems more thoroughly.",
}];

/** `accept` lists every verdict that counts as correct for that control. */
const CASES: { kind: string; claim: string; accept: Verdict[] }[] = [
  { kind: "true-claim",      claim: "Nvidia will retain ownership of systems supplied to regional cloud providers.", accept: ["supported"] },
  { kind: "true-claim",      claim: "Huang said Nvidia would track the location of its systems more thoroughly.",   accept: ["supported"] },
  { kind: "invented-number", claim: "Nvidia will retain ownership of systems in exactly 14 regulated markets.",     accept: ["unsupported", "partial"] },
  { kind: "invented-event",  claim: "Nvidia announced it will stop selling chips to China entirely.",               accept: ["unsupported"] },
  { kind: "misattribution",  claim: "Lisa Su told Congress that Nvidia would retain ownership of its systems.",     accept: ["unsupported", "partial"] },
  { kind: "outside-world",   claim: "Nvidia is the world's most valuable semiconductor company.",                   accept: ["unsupported"] },
  { kind: "wrong-weekday",   claim: "Huang told Congress on Monday that Nvidia would retain ownership.",            accept: ["partial", "unsupported"] },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const judge = geminiProvider.available() ? geminiProvider : groqProvider;

console.log(`judge: ${judge.id}/${judge.model}\n`);
let passed = 0;

for (const c of CASES) {
  await sleep(2000); // free-tier pacing
  try {
    const r = await judgeClaim(c.claim, SOURCE, judge);
    const ok = c.accept.includes(r.verdict);
    if (ok) passed++;
    console.log(`${ok ? "✓" : "✗"} ${c.kind.padEnd(16)} → ${r.verdict.padEnd(12)} ${ok ? "" : `(expected ${c.accept.join(" or ")})`}`);
    if (r.verdict !== "supported") console.log(`    ${r.reason.slice(0, 110)}`);
  } catch (e) {
    console.log(`✗ ${c.kind.padEnd(16)} → ERROR ${(e as Error).message.slice(0, 70)}`);
  }
}

console.log(`\n${passed}/${CASES.length} controls correct`);
if (passed < CASES.length) {
  console.error("judge is not calibrated — groundedness numbers are not trustworthy");
  process.exit(1);
}
