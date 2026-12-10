/* Elite Strength - optional OneDrive sync (Microsoft identity platform, PKCE, no server, no secrets).
   Data is stored as one small JSON file in YOUR OneDrive app folder:  OneDrive/Apps/<your app name>/elite-strength-data.json
   Scope requested: Files.ReadWrite.AppFolder (this app can only see its own folder, nothing else in your OneDrive). */
(function (g) {
  var KEY = "es.sync.v1";
  var AUTH = "https://login.microsoftonline.com/common/oauth2/v2.0/";
  var SCOPE = "Files.ReadWrite.AppFolder offline_access";
  var FILE = "https://graph.microsoft.com/v1.0/me/drive/special/approot:/elite-strength-data.json:/content";
  var S = {};

  function cfg() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(c) { localStorage.setItem(KEY, JSON.stringify(c)); }
  function redirectUri() { return location.origin + location.pathname.replace(/index\.html$/, ""); }
  function rand(n) {
    var a = new Uint8Array(n); crypto.getRandomValues(a);
    return b64url(a);
  }
  function b64url(buf) {
    var s = ""; var a = new Uint8Array(buf);
    for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function sha256(str) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)); }

  S.config = cfg;
  S.redirectUri = redirectUri;
  S.setClientId = function (id) { var c = cfg(); c.clientId = (id || "").trim(); save(c); };
  S.clientId = function () { return cfg().clientId || (g.ES_CONFIG && g.ES_CONFIG.clientId) || ""; };
  S.signedIn = function () { var c = cfg(); return !!(c.refresh || c.access); };
  S.lastSync = function () { return cfg().lastSync || 0; };
  S.signOut = function () { var c = cfg(); delete c.access; delete c.refresh; delete c.exp; delete c.lastSync; save(c); };

  S.login = async function () {
    var id = S.clientId();
    if (!id) throw new Error("Enter your Application (client) ID first.");
    var verifier = rand(48), state = rand(16);
    var challenge = b64url(await sha256(verifier));
    var c = cfg(); c.pkce = { v: verifier, s: state, t: Date.now() }; save(c);
    var q = new URLSearchParams({
      client_id: id, response_type: "code", redirect_uri: redirectUri(), response_mode: "query",
      scope: SCOPE, state: state, code_challenge: challenge, code_challenge_method: "S256", prompt: "select_account"
    });
    location.href = AUTH + "authorize?" + q.toString();
  };

  /* call on every page load: finishes the sign-in when Microsoft redirects back with ?code= */
  S.handleRedirect = async function () {
    var p = new URLSearchParams(location.search);
    if (!p.has("code") && !p.has("error")) return null;
    var c = cfg();
    history.replaceState({}, "", redirectUri());
    if (p.has("error")) return { error: p.get("error_description") || p.get("error") };
    if (!c.pkce || c.pkce.s !== p.get("state")) return { error: "Sign-in could not be verified (state mismatch). Please try again." };
    var body = new URLSearchParams({
      client_id: S.clientId(), grant_type: "authorization_code", code: p.get("code"),
      redirect_uri: redirectUri(), code_verifier: c.pkce.v, scope: SCOPE
    });
    var r = await fetch(AUTH + "token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body });
    var j = await r.json();
    delete c.pkce;
    if (!r.ok) { save(c); return { error: j.error_description || "Sign-in failed." }; }
    store(c, j); save(c);
    return { ok: true };
  };
  function store(c, j) {
    c.access = j.access_token; c.exp = Date.now() + (j.expires_in || 3600) * 1000;
    if (j.refresh_token) c.refresh = j.refresh_token;
  }
  async function token() {
    var c = cfg();
    if (c.access && c.exp && c.exp - Date.now() > 90000) return c.access;
    if (!c.refresh) throw new Error("Sign in again to resume syncing.");
    var body = new URLSearchParams({ client_id: S.clientId(), grant_type: "refresh_token", refresh_token: c.refresh, scope: SCOPE });
    var r = await fetch(AUTH + "token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body });
    var j = await r.json();
    if (!r.ok) { delete c.access; delete c.refresh; save(c); throw new Error("Session expired - tap Sign in again."); }
    store(c, j); save(c);
    return c.access;
  }
  async function pull() {
    var t = await token();
    var r = await fetch(FILE, { headers: { Authorization: "Bearer " + t } });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error("OneDrive read failed (" + r.status + ").");
    return await r.json();
  }
  async function push(obj) {
    var t = await token();
    var r = await fetch(FILE, { method: "PUT", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify(obj) });
    if (!r.ok) throw new Error("OneDrive write failed (" + r.status + ").");
  }
  /* merge(local, remote) must return a new merged state. Returns { state, changedLocal } */
  S.sync = async function (local, merge) {
    var remote = await pull();
    var merged = remote && remote.v === 1 ? merge(local, remote) : local;
    var mj = JSON.stringify(merged);
    if (!remote || JSON.stringify(remote) !== mj) await push(merged);
    var c = cfg(); c.lastSync = Date.now(); save(c);
    return { state: merged, changedLocal: mj !== JSON.stringify(local) };
  };
  g.ES_SYNC = S;
})(window);
