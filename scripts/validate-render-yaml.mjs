/**
 * Validate render.yaml against Render's published JSON Schema.
 * A blueprint that fails on import costs minutes you do not have at deploy
 * time, so this is checkable before pushing: node scripts/validate-render-yaml.mjs
 */
import { readFileSync } from "node:fs";

const schema = await (await fetch("https://render.com/schema/render.yaml.json")).json();
const yamlText = readFileSync("render.yaml", "utf8");

// Minimal YAML subset is not worth hand-rolling; defer to python if present.
const { execFileSync } = await import("node:child_process");
const script = `
import json,sys,yaml,jsonschema
schema=json.load(open(sys.argv[1])); doc=yaml.safe_load(open(sys.argv[2]))
errs=sorted(jsonschema.Draft202012Validator(schema).iter_errors(doc), key=lambda e: list(e.path))
print("OK" if not errs else "\\n".join(f"{list(e.path)}: {e.message[:160]}" for e in errs[:10]))
`;
const { writeFileSync, mkdtempSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const { join } = await import("node:path");
const dir = mkdtempSync(join(tmpdir(), "rv-"));
writeFileSync(join(dir, "s.json"), JSON.stringify(schema));
writeFileSync(join(dir, "r.yaml"), yamlText);
writeFileSync(join(dir, "v.py"), script);
const out = execFileSync("python3", [join(dir, "v.py"), join(dir, "s.json"), join(dir, "r.yaml")], { encoding: "utf8" }).trim();
console.log(out === "OK" ? "✓ render.yaml validates against Render's schema" : `✗ ${out}`);
process.exit(out === "OK" ? 0 : 1);
