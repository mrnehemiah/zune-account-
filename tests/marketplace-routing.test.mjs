import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const files = ["login.html", "account.html", "settings.html"];
const expected = "https://mrnehemiah.github.io/";

for (const file of files) {
  const source = readFileSync(new URL(file, root), "utf8");
  assert.ok(source.includes(expected), `${file} must link to the Marketplace site root`);
  assert.ok(!source.includes(expected + "ZUNE/"), `${file} must not use the obsolete /ZUNE/ path`);
}

const login = readFileSync(new URL("login.html", root), "utf8");
const account = readFileSync(new URL("account.html", root), "utf8");
const settings = readFileSync(new URL("settings.html", root), "utf8");

assert.match(login, /const MARKETPLACE_URL\s*=\s*"https:\/\/mrnehemiah\.github\.io\/";/);
assert.match(account, /location\.href='https:\/\/mrnehemiah\.github\.io\/'/);
assert.match(settings, /href="https:\/\/mrnehemiah\.github\.io\//);

console.log("ZUNE Account Marketplace routing checks passed.");
