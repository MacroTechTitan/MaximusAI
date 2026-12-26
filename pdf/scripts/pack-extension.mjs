// Copies the extension shell into dist-extension/ and zips it for the
// Chrome Web Store: release/maximus-pdf-chrome-<version>.zip
import { cpSync, mkdirSync, readFileSync, rmSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const out = "dist-extension";
const manifest = JSON.parse(readFileSync("extension/manifest.json", "utf8"));
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
if (manifest.version !== pkg.version) {
  console.error(`version mismatch: manifest ${manifest.version} vs package ${pkg.version}`);
  process.exit(1);
}
cpSync("extension/manifest.json", `${out}/manifest.json`);
cpSync("extension/background.js", `${out}/background.js`);
// The web app's service worker and manifest don't belong in the extension.
for (const f of ["sw.js", "manifest.webmanifest"]) if (existsSync(`${out}/${f}`)) rmSync(`${out}/${f}`);
mkdirSync("release", { recursive: true });
const zip = `release/maximus-pdf-chrome-${manifest.version}.zip`;
rmSync(zip, { force: true });
execFileSync("zip", ["-qr", `../${zip}`, "."], { cwd: out, stdio: "inherit" });
console.log(`packed ${zip}`);
