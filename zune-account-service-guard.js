(() => {
  "use strict";

  const SUPABASE_URL = "https://rpkogiieegqgxqbzwxwo.supabase.co";
  const SUPABASE_KEY = "sb_publishable_2TEqZv-NBM9n5knU46ngqA_wqO3V1uf";
  const STORAGE_KEY = "sb-rpkogiieegqgxqbzwxwo-auth-token";
  const MODULE_KEY = "accounts"; // Controlled by the ZUNE Admin Danger Zone module flag.
  let lastToken = "";
  let lastResult = null;

  function readSession() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); }
    catch (_) { return null; }
  }

  async function refreshSession(session) {
    if (!session?.refresh_token) return null;
    const response = await fetch(SUPABASE_URL + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
      cache: "no-store"
    });
    if (!response.ok) return null;
    const refreshed = await response.json();
    if (!refreshed?.access_token || !refreshed?.refresh_token) return null;
    const next = {
      ...session,
      ...refreshed,
      expires_at: refreshed.expires_at ||
        (refreshed.expires_in ? Math.floor(Date.now() / 1000) + refreshed.expires_in : session.expires_at)
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  async function rpc(name, token) {
    const headers = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    return fetch(SUPABASE_URL + "/rest/v1/rpc/" + encodeURIComponent(name), {
      method: "POST", headers, body: "{}", cache: "no-store"
    });
  }

  function showScreen(title, message, failure = false) {
    document.documentElement.innerHTML = `<head>
      <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <meta name="theme-color" content="#073f32"><title>Huduma za Akaunti · ZUNE</title>
      <style>
        *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:22px;background:radial-gradient(ellipse at 50% 0%,#e7f4ec,#f6f8f6 68%);color:#18382d;font-family:Inter,system-ui,sans-serif}
        .card{width:min(100%,470px);padding:30px 24px;text-align:center;border:1px solid #dce9e0;border-radius:26px;background:linear-gradient(145deg,#fff,#f9fcfa);box-shadow:0 24px 70px #123d2414}
        .logo{width:58px;height:58px;margin:0 auto 16px;display:grid;place-items:center;border-radius:18px;background:linear-gradient(145deg,#0c7654,#064331);color:#fff;font-size:26px;font-weight:1000}
        .tag{display:inline-flex;padding:8px 12px;border:1px solid #d5e8dc;border-radius:30px;background:#eff8f2;color:#176447;font-size:10px;font-weight:900;letter-spacing:1.2px}
        h1{font-size:clamp(24px,6vw,31px);line-height:1.2;margin:18px 0 10px}.desc{font-size:14px;line-height:1.8;color:#617269;margin:0 auto 20px}
        button{min-height:49px;padding:0 22px;border:0;border-radius:13px;background:linear-gradient(135deg,#0b7955,#07513f);color:#fff;font-size:12px;font-weight:900;cursor:pointer}
        a{display:inline-block;margin:16px 12px 0;color:#557065;text-decoration:none;font-size:12px;font-weight:800}
      </style></head><body><main class="card"><div class="logo">Z</div>
        <span class="tag">${failure ? "HUDUMA HAIJATHIBITISHWA" : "HUDUMA IMESITISHWA"}</span>
        <h1>${title}</h1><p class="desc">${message}</p>
        <p class="desc">${failure ? "Hakikisha intaneti ipo kisha ujaribu tena." : "Taarifa za akaunti hazijafutwa. Huduma itarejea baada ya Admin kuifungua."}</p>
        <button type="button" onclick="location.reload()">↻ Jaribu tena</button>
        <a href="https://mrnehemiah.github.io/admin/">Admin Control Center</a>
      </main></body>`;
    document.documentElement.style.visibility = "visible";
  }

  async function ensureAccess(session) {
    const originalToken = session?.access_token || "";
    if (!originalToken) return true;
    if (lastToken === originalToken && lastResult !== null) return lastResult;

    document.documentElement.style.visibility = "hidden";
    let current = session;
    let token = originalToken;
    const expiresAt = Number(current.expires_at || 0);
    if (expiresAt && expiresAt <= Math.floor(Date.now() / 1000) + 30) {
      current = await refreshSession(current).catch(() => null);
      if (current?.access_token) token = current.access_token;
    }

    let isAdmin = false;
    try {
      let adminResponse = await rpc("zune_is_admin", token);
      if (adminResponse.status === 401 && current?.refresh_token) {
        const next = await refreshSession(current).catch(() => null);
        if (next?.access_token) {
          current = next;
          token = next.access_token;
          adminResponse = await rpc("zune_is_admin", token);
        }
      }
      if (adminResponse.ok) isAdmin = (await adminResponse.json()) === true;
    } catch (_) { /* service status still has a public read-only path */ }

    let statusResponse = await rpc("zune_system_access_status", token).catch(() => null);
    if (statusResponse && (statusResponse.status === 401 || statusResponse.status === 403)) {
      statusResponse = await rpc("zune_system_access_status", null).catch(() => null);
    }
    if (!statusResponse?.ok) {
      showScreen("Hatuwezi kuthibitisha hali ya huduma", "Ufikiaji umezuiwa kwa usalama hadi hali ya huduma ithibitishwe.", true);
      lastToken = originalToken; lastResult = false;
      return false;
    }

    const state = await statusResponse.json();
    if (typeof state?.[MODULE_KEY] !== "boolean") {
      showScreen("Hali ya huduma haijakamilika", "Supabase haijarudisha hali sahihi ya huduma za Akaunti.", true);
      lastToken = originalToken; lastResult = false;
      return false;
    }

    if (!state[MODULE_KEY] && !isAdmin) {
      showScreen("Huduma za Akaunti zimesitishwa", "Admin amesitisha huduma za Akaunti kwa muda. Hutaweza kufungua taarifa za akaunti hadi huduma itakaporejeshwa.");
      lastToken = originalToken; lastResult = false;
      return false;
    }

    document.documentElement.style.visibility = "visible";
    lastToken = originalToken; lastResult = true;
    return true;
  }

  window.ZUNE_ACCOUNT_SERVICE_ACCESS = ensureAccess;
  const session = readSession();
  if (session?.access_token) ensureAccess(session).catch(() => {
    showScreen("Hatuwezi kuthibitisha hali ya huduma", "Ufikiaji umezuiwa kwa usalama hadi hali ya huduma ithibitishwe.", true);
  });
  else document.documentElement.style.visibility = "visible";
})();