import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=process.cwd();
const pages=['index.html','login.html','account.html','account-centre.html','identity.html','security.html','verification.html','connected-services.html','privacy.html','addresses.html','trusted-contacts.html','support.html','rewards.html','data-center.html','accessibility.html','account-preferences.html','settings.html','personal-info.html','communication-preferences.html','forgot-password.html'];
for(const file of pages){
 const full=path.join(root,file);assert.ok(fs.existsSync(full),`Missing account page: ${file}`);
 const html=fs.readFileSync(full,'utf8');
 assert.ok(html.includes('zune-premium.css'),`${file} missing premium stylesheet`);
 assert.ok(html.includes('zune-premium-icons.js'),`${file} missing premium icon loader`);
}
const login=fs.readFileSync(path.join(root,'login.html'),'utf8');
assert.match(login,/type=["']email["']/i,'Login must use email');
assert.match(login,/type=["']password["']/i,'Login must use password');
assert.ok(!/href=["'][^"']*(register|signup|sign-up)\.html/i.test(login),'Account repository must not expose registration links');
assert.ok(login.includes('forgot-password.html'),'Login must retain password recovery');
const css=fs.readFileSync(path.join(root,'zune-premium.css'),'utf8');
assert.ok(css.includes('--za-green')&&css.includes('--za-gold'),'Premium design tokens missing');
const icons=fs.readFileSync(path.join(root,'zune-premium-icons.js'),'utf8');
assert.ok(icons.includes('lucide.createIcons'),'Lucide icon renderer missing');
assert.ok(icons.includes('shopping-bag')&&icons.includes('shield-check'),'Core Lucide icons missing');
assert.match(css,/body\\.login-page \\.container/,'Premium glass login panel styling missing');
assert.match(css,/body\\.login-page \\.top-icon\\{display:none/,'Decorative login header icon should be hidden');
assert.doesNotMatch(login,/\\b(?:2fa|two[- ]factor|otp)\\b/i,'Login must not require 2FA while it is disabled');
console.log(`ZUNE Account UI checks passed for ${pages.length} pages.`);
