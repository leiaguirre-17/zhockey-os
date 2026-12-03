// Verify the entire published bundle against a reviewed allowlist. No dependencies.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, lstatSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const assets = ["app.js", "index.html", "style.css"];
const config = [".gitignore", ".github/workflows/privacy.yml", "tools/check-public.mjs", "tools/public-assets.sha256", "PRIVACY.md"];
const files = execFileSync("git", ["ls-files", "-z"], {encoding:"utf8"}).split("\0").filter(Boolean);
const unexpected = files.filter(file => !assets.includes(file) && !config.includes(file));
if (unexpected.length) throw new Error("Unexpected tracked files. Do not commit data or backups.");
const lines = readFileSync("tools/public-assets.sha256", "utf8").trim().split(/\r?\n/);
if (lines.length !== assets.length) throw new Error("Invalid public asset manifest.");
const output = new Map();
for (let i=0; i<assets.length; i++) {
  const asset=assets[i];
  if (!files.includes(asset) || !lstatSync(asset).isFile()) throw new Error("Missing or invalid public asset.");
  const bytes=readFileSync(asset);
  const hash=createHash("sha256").update(bytes).digest("hex");
  if (lines[i] !== hash+"  "+asset) throw new Error("Changed public asset: "+asset+". Review for private data before updating the manifest.");
  output.set(asset,bytes);
}
if (process.argv.includes("--build")) {
  if (existsSync("dist")) throw new Error("Build requires a clean output directory.");
  mkdirSync("dist");
  for (const [asset,bytes] of output) writeFileSync("dist/"+asset,bytes);
}
console.log("Public bundle verified.");
