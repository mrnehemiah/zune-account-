import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const guard = readFileSync(new URL("../zune-account-service-guard.js", import.meta.url), "utf8");
const login = readFileSync(new URL("../login.html", import.meta.url), "utf8");
const protectedPages = [
  "account-centre.html","account.html","addresses.html","account-preferences.html",
  "communication-preferences.html","connected-services.html","data-center.html",
  "identity-verify.html","identity.html","personal-info.html","rewards.html",
  "security.html","settings.html","trusted-contacts.html","verification.html"
];

test("Account service guard checks the live Accounts flag and fails closed", () => {
  assert.match(guard, /MODULE_KEY = "accounts"/);
  assert.match(guard, /zune_system_access_status/);
  assert.match(guard, /!state\[MODULE_KEY\] && !isAdmin/);
  assert.ok(guard.includes('failure ? "HUDUMA '));
});

test("Admin retains access while Accounts service is paused", () => {
  assert.match(guard, /zune_is_admin/);
  assert.match(guard, /if \(!state\[MODULE_KEY\] && !isAdmin\)/);
});

test("Account login checks service status for both restored and new sessions", () => {
  assert.match(login, /zune-account-service-guard\.js/);
  assert.equal((login.match(/ZUNE_ACCOUNT_SERVICE_ACCESS\(data\.session\)/g) || []).length, 2);
});

test("Every protected Account page loads the shared service guard", () => {
  for (const path of protectedPages) {
    const html = readFileSync(new URL("../" + path, import.meta.url), "utf8");
    assert.match(html, /zune-account-service-guard\.js/, path + " is missing the service guard");
  }
});

test("Account maintenance check runs before profile lookup on login", () => {
  const checkIndex = login.indexOf("ZUNE_ACCOUNT_SERVICE_ACCESS(data.session)");
  const profileIndex = login.indexOf("verifyAccountStatus(", login.indexOf("async function checkExistingSession"));
  assert.ok(checkIndex >= 0 && profileIndex > checkIndex);
  const submitStart = login.indexOf('loginForm.addEventListener("submit"');
  const submitCheck = login.indexOf("ZUNE_ACCOUNT_SERVICE_ACCESS(data.session)", submitStart);
  const submitProfile = login.indexOf("verifyAccountStatus(", submitStart);
  assert.ok(submitCheck >= submitStart && submitProfile > submitCheck);
});
