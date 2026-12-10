/* Elite Strength - UI */
(function () {
  "use strict";
  var E = window.ES_ENGINE, D = window.ES_DATA, SY = window.ES_SYNC;
  var LS = "es.state.v1", LD = "es.dev.v1";
  var S, DEV, PLAN, STATS, MODAL = null, syncing = false, syncTimer = null, syncMsg = "";
  var timer = { end: 0, total: 0, iv: null, hide: 0 };
  var actx = null;

  /* ---------- utils ---------- */
  function $(s) { return document.querySelector(s); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(d) { return d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); }
  function fmtShort(d) { return d.getDate() + " " + MON[d.getMonth()] + " " + String(d.getFullYear()).slice(2); }
  function todayStr() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function num(n) { return Math.round(n).toLocaleString("en-US"); }
  function compact(n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(Math.round(n)); }
  function ago(ts) {
    if (!ts) return "never";
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return "just now"; if (m < 60) return m + " min ago";
    var h = Math.round(m / 60); if (h < 48) return h + " h ago";
    return Math.round(h / 24) + " d ago";
  }
  function now() { return Date.now(); }
  function startDate() { return (S.settings && S.settings.startDate) || D.start; }

  /* ---------- storage ---------- */
  function loadState() {
    try { var s = JSON.parse(localStorage.getItem(LS)); if (s && s.v === 1 && s.logs) { if (!s.settings) s.settings = E.newState().settings; return s; } } catch (e) { }
    return E.newState();
  }
  function loadDev() {
    try { var d = JSON.parse(localStorage.getItem(LD)); if (d) return d; } catch (e) { }
    return { mode: "home", tab: "home", sub: "", view: null };
  }
  function persist() {
    try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { toast("Storage is full - export a backup in More > Settings."); }
  }
  function persistDev() { try { localStorage.setItem(LD, JSON.stringify(DEV)); } catch (e) { } }
  function touch() { S.ts = now(); persist(); scheduleSync(); }
  function touchSettings() { S.settings.ts = now(); touch(); }

  /* ---------- computed ---------- */
  function viewSession() {
    var n = E.nextSession(S);
    if (DEV.view && DEV.view >= 1 && DEV.view <= E.TOTAL_SESSIONS) return DEV.view;
    return Math.min(n, E.TOTAL_SESSIONS);
  }
  function recompute() {
    PLAN = E.buildPlan(S, DEV.mode === "travel" ? viewSession() : 0);
    STATS = E.stats(S, PLAN);
  }
  function getLog(s, create) {
    var l = S.logs[s];
    if (!l || l.deleted) {
      if (!create) return null;
      l = S.logs[s] = { ts: now(), date: todayStr(), travel: false, done: false, ex: {} };
    }
    return l;
  }

  /* ---------- toast / timer ---------- */
  var toastT = null;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function beep() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.25);
    } catch (e) { }
  }
  function startTimer(sec) {
    if (!sec) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.resume) actx.resume(); } catch (e) { }
    timer.end = now() + sec * 1000; timer.total = sec; timer.hide = 0;
    if (!timer.iv) timer.iv = setInterval(tick, 250);
    tick();
  }
  function stopTimer() { timer.end = 0; timer.hide = 0; if (timer.iv) { clearInterval(timer.iv); timer.iv = null; } $("#timer").hidden = true; }
  function tick() {
    var el = $("#timer"); if (!timer.end) return;
    var left = Math.ceil((timer.end - now()) / 1000);
    el.hidden = false;
    if (left > 0) {
      el.className = "timer";
      el.innerHTML = "<span class='sub'>REST</span><b>" + Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2) + "</b><button data-act='tadd'>+15s</button><button data-act='tstop'>Skip</button>";
    } else {
      if (!timer.hide) { timer.hide = now() + 5000; beep(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
      el.className = "timer zero";
      el.innerHTML = "<b>GO!</b><button data-act='tstop'>Dismiss</button>";
      if (now() > timer.hide) stopTimer();
    }
  }

  /* ---------- svg charts ---------- */
  function barChart(items, color) {
    var W = 340, H = 150, pl = 6, pb = 18, pt = 14, n = items.length;
    var max = Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1]));
    var bw = (W - pl * 2) / n, o = [];
    items.forEach(function (it, i) {
      var h = (H - pb - pt) * it.v / max, x = pl + i * bw + bw * 0.14, w = bw * 0.72, y = H - pb - h;
      o.push("<rect x='" + x.toFixed(1) + "' y='" + y.toFixed(1) + "' width='" + w.toFixed(1) + "' height='" + Math.max(h, 1).toFixed(1) + "' rx='3' fill='" + (it.hi ? "#ffcf5a" : color) + "'/>");
      if (n <= 14 || i % 2 === 0) o.push("<text x='" + (x + w / 2).toFixed(1) + "' y='" + (H - 5) + "' text-anchor='middle'>" + esc(it.l) + "</text>");
      if (it.v > 0 && n <= 12) o.push("<text x='" + (x + w / 2).toFixed(1) + "' y='" + (y - 3).toFixed(1) + "' text-anchor='middle'>" + compact(it.v) + "</text>");
    });
    return "<svg class='chart' viewBox='0 0 " + W + " " + H + "' role='img'>" + o.join("") + "</svg>";
  }
  function lineChart(pts, unit) {
    var W = 340, H = 160, pl = 34, pr = 10, pt = 12, pb = 20;
    if (!pts.length) return "";
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if (y1 === y0) { y1 += 1; y0 = Math.max(0, y0 - 1); }
    if (x1 === x0) x1 = x0 + 1;
    function X(x) { return pl + (W - pl - pr) * (x - x0) / (x1 - x0); }
    function Y(y) { return H - pb - (H - pb - pt) * (y - y0) / (y1 - y0); }
    var path = pts.map(function (p, i) { return (i ? "L" : "M") + X(p.x).toFixed(1) + " " + Y(p.y).toFixed(1); }).join(" ");
    var o = ["<path d='" + path + "' fill='none' stroke='#3d8bff' stroke-width='2.5' stroke-linejoin='round'/>"];
    pts.forEach(function (p) { o.push("<circle cx='" + X(p.x).toFixed(1) + "' cy='" + Y(p.y).toFixed(1) + "' r='3.2' fill='#6ea8ff'/>"); });
    o.push("<text x='2' y='" + (pt + 4) + "'>" + Math.round(y1) + unit + "</text><text x='2' y='" + (H - pb) + "'>" + Math.round(y0) + unit + "</text>");
    o.push("<text x='" + pl + "' y='" + (H - 4) + "'>wk " + x0 + "</text><text x='" + (W - pr) + "' y='" + (H - 4) + "' text-anchor='end'>wk " + x1 + "</text>");
    return "<svg class='chart' viewBox='0 0 " + W + " " + H + "' role='img'>" + o.join("") + "</svg>";
  }

  /* ---------- icons ---------- */
  var IC = {
    home: "<path d='M3 11l9-8 9 8'/><path d='M5 10v10h14V10'/>",
    workout: "<path d='M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11'/>",
    progress: "<path d='M4 20V10M10 20V4M16 20v-7M22 20H2'/>",
    library: "<path d='M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z'/>",
    more: "<circle cx='5' cy='12' r='1.5'/><circle cx='12' cy='12' r='1.5'/><circle cx='19' cy='12' r='1.5'/>"
  };

  /* ---------- views ---------- */
  function topbar() {
    var st = "";
    if (!SY.clientId() && !SY.signedIn()) st = "<button class='pill' data-act='goSync'>\u2601 Set up sync</button>";
    else if (!SY.signedIn()) st = "<button class='pill warn' data-act='goSync'>\u2601 Sign in to sync</button>";
    else if (syncing) st = "<span class='pill'>\u2601 Syncing\u2026</span>";
    else if (syncMsg) st = "<button class='pill warn' data-act='syncnow'>\u2601 " + esc(syncMsg) + "</button>";
    else st = "<button class='pill ok' data-act='syncnow'>\u2601 Synced " + ago(SY.lastSync()) + "</button>";
    return "<div class='topbar'><div class='brand'>ELITE <b>STRENGTH</b></div>" + st + "</div>";
  }
  function modeSwitch() {
    var t = DEV.mode === "travel", s = viewSession(), done = PLAN[s] && PLAN[s].done;
    return "<div class='mode" + (t ? " travel" : "") + "'><button data-act='mode' data-m='home' class='" + (!t ? "on" : "") + "'>Home gym</button><button data-act='mode' data-m='travel' class='" + (t ? "on" : "") + "'>Travel</button></div>" +
      (done ? "<div class='note' style='margin-top:6px'>This workout is already logged - the mode applies to your next workouts.</div>" : "");
  }
  function viewHome() {
    var n = E.nextSession(S), o = [topbar()];
    var sd = E.parseDate(startDate()), today = new Date(); today.setHours(0, 0, 0, 0);
    var dd = Math.round((sd - today) / 86400000);
    var line = dd > 0 ? "Programme starts " + fmtDate(sd) + " \u00b7 " + dd + " day" + (dd === 1 ? "" : "s") + " to go" : "Programme started " + fmtDate(sd) + " \u00b7 " + (E.weekOf(Math.min(n, E.TOTAL_SESSIONS))) + " of " + E.TOTAL_WEEKS + " weeks";
    o.push("<div class='sub' style='margin:0 2px 4px'>" + line + "</div>");
    if (n > E.TOTAL_SESSIONS) {
      o.push("<div class='hero'><div class='eyebrow'>PROGRAMME COMPLETE</div><h2>You graduated. All 1,264 workouts logged.</h2><p class='sub'>Six years of work. Review your Progress tab.</p></div>");
    } else {
      var p = PLAN[n], i = p.info, rows = p.rows;
      var blk = E.blockName(i.block);
      o.push("<div class='hero'><div class='eyebrow'>UP NEXT \u00b7 SESSION " + n + " OF " + E.TOTAL_SESSIONS + "</div>" +
        "<h2>Workout " + i.letter + " \u00b7 " + esc(i.title) + "</h2><div class='chips'><span class='chip'>Week " + i.week + " of " + E.TOTAL_WEEKS + "</span><span class='chip'>" + rows.length + " exercises</span><span class='chip'>~" + E.estMinutes(rows) + " min</span><span class='chip'>" + esc(blk) + "</span>" +
        (i.deload ? "<span class='chip deload'>Deload week</span>" : "") + (i.final ? "<span class='chip deload'>Benchmark week</span>" : "") + "</div>" +
        "<div style='margin:14px 0 4px'>" + modeSwitch() + "</div></div>");
      o.push("<div class='sect'>Your lifts</div><div class='card'>" + rows.map(function (r) {
        return "<div class='liftrow'><div class='n'>" + esc(r.name) + "</div><div class='t'>" + r.sets + " \u00d7 " + esc(r.target) + "<br>" + esc(E.fmtLoad(r)) + "</div></div>";
      }).join("") + "</div>");
      o.push("<button class='btn' data-act='start'>START WORKOUT \u25b8</button>");
      /* this week */
      var w = i.week, base = (w - 1) * 4;
      o.push("<div class='sect'>Week " + w + " \u00b7 4 sessions, any days</div><div class='week'>" + [1, 2, 3, 4].map(function (k) {
        var s = base + k, q = PLAN[s], dn = q.done;
        return "<button class='wk" + (dn ? " done" : "") + (s === n ? " cur" : "") + "' data-act='open' data-s='" + s + "'><b>" + q.info.letter + "</b><small>" + (dn ? "\u2714 done" : s === n ? "up next" : "not yet") + "</small></button>";
      }).join("") + "</div>");
    }
    var pct = STATS.done / E.TOTAL_SESSIONS * 100;
    o.push("<div class='sect'>Your progress</div><div class='kpis'>" +
      kpi(STATS.done + " / " + num(E.TOTAL_SESSIONS), "Workouts done") + kpi(pct.toFixed(1) + "%", "Program complete") + kpi(compact(STATS.volume), "Total volume (lb)") + kpi(STATS.upgrades, "Upgrades earned") + "</div>");
    o.push("<div class='card' style='padding:6px 16px'>" + ladderList() + "</div>");
    o.push("<p class='note' style='text-align:center;margin-top:18px'>4 sessions a week (3 strength + 1 athletic), rotation A \u2192 B \u2192 D \u2192 C. Week 4 of every block is a deload; the final 4 weeks are benchmark weeks.</p>");
    return o.join("");
  }
  function kpi(v, l) { return "<div class='kpi'><div class='v'>" + v + "</div><div class='l'>" + l + "</div></div>"; }
  function ladderList() {
    return D.ladders.map(function (l) {
      var slot = l[0], lad = E.LADDERS[slot], cur = E.currentRung(S, PLAN, slot), st = E.ladderStart(S, slot);
      var segs = ""; for (var r = 1; r <= lad.max; r++) segs += "<i class='" + (r === cur ? "cur" : r < cur ? "on" : "") + "'></i>";
      return "<div class='ladder'><div class='grow'><div style='font-weight:700'>" + esc(lad.name) + "</div><div class='sub'>" + esc(lad.rungs[cur].name) + "</div><div class='segs'>" + segs + "</div></div><div class='sub' style='text-align:right'>Rung<br><b style='color:var(--text);font-size:16px'>" + cur + "</b>/" + lad.max + "</div></div>";
    }).join("");
  }

  /* --- workout --- */
  function viewWorkout() {
    var s = viewSession(), p = PLAN[s], i = p.info, o = [topbar()], n = E.nextSession(S);
    var rows = p.rows, log = p.log;
    var wkStart = E.weekStart(i.week, startDate());
    o.push("<div class='sessnav'><button class='nv' data-act='navs' data-d='-1' aria-label='Previous workout'>\u25c0</button><div class='t'><div class='sub'>SESSION " + s + " OF " + E.TOTAL_SESSIONS + (s === n ? " \u00b7 UP NEXT" : p.done ? " \u00b7 LOGGED" : "") + "</div><h1 style='font-size:21px;line-height:1.2'>Workout " + i.letter + " \u00b7 " + esc(i.title) + "</h1></div><button class='nv' data-act='navs' data-d='1' aria-label='Next workout'>\u25b6</button></div>");
    o.push("<div class='chips' style='margin:2px 0 8px'><span class='chip'>Week " + i.week + " \u00b7 " + fmtShort(wkStart) + "</span><span class='chip'>" + esc(E.blockName(i.block)) + "</span><span class='chip'>~" + E.estMinutes(rows) + " min</span>" + (i.deload ? "<span class='chip deload'>Deload \u00b7 lighter</span>" : "") + (i.final ? "<span class='chip deload'>Benchmark week</span>" : "") + (p.travel ? "<span class='chip deload'>Travel</span>" : "") + "</div>");
    if (s !== n) o.push("<div class='note' style='margin-bottom:6px'><button class='linkbtn' data-act='tonext'>\u21a9 Back to your next workout (session " + n + ")</button></div>");
    o.push(modeSwitch());
    if (p.done) o.push("<div class='card' style='border-color:#1d5a42'><b class='pos'>\u2714 Logged</b> on " + esc(log.date || "") + " \u00b7 " + (log.travel ? "Travel" : "Home gym") + ". You can still edit sets below.</div>");
    o.push("<div class='card flat note'>WARM-UP (not tracked): 24 Suryanamaskar, then 1-2 light ramp-up sets of the first lift. Moves marked SUPERSET are done back-to-back. Tap a set circle to log it.</div>");
    var allDone = true;
    rows.forEach(function (r) {
      var nextIdx = -1; for (var k = 0; k < r.setsDone.length; k++) if (r.setsDone[k] == null) { nextIdx = k; break; }
      var isAll = nextIdx === -1;
      var ss = /SUPERSET/i.test(r.rest);
      var videoUrl = E.ytUrl(r.vid) || E.searchUrl(r.name);
      var h = "<div class='ex" + (isAll ? " done" : "") + (ss ? " ss" : "") + "'><div class='exh'><div class='badge'>" + esc(r.group) + "</div><div class='grow'><div class='nm'>" + esc(r.name) + "</div><div class='mt'>" + r.sets + " \u00d7 " + esc(r.target) + " " + (r.unit === "sec" ? "sec" : "reps") + " \u00b7 " + esc(r.rest.replace(/^SUPERSET - /i, "Superset \u00b7 ")) + "</div></div><a class='watch' target='_blank' rel='noopener noreferrer' href='" + esc(videoUrl) + "'>\u25b6 Watch</a></div>";
      h += "<div class='loadrow'>";
      if (r.travel) h += "<span class='tag'>Bodyweight</span>";
      else if (r.ladder) h += "<span class='tag gold'>Rung " + r.rung + " of " + r.topRung + "</span>";
      else h += "<div class='stepper'><button data-act='load' data-s='" + s + "' data-c='" + r.code + "' data-d='-1' aria-label='Lighter'>\u2212</button><span>" + r.load + " lb</span><button data-act='load' data-s='" + s + "' data-c='" + r.code + "' data-d='1' aria-label='Heavier'>+</button></div><span class='sub'>\u00b1" + r.step + " lb</span>";
      h += "</div><div class='sets'>";
      r.setsDone.forEach(function (v, k) {
        var cls = "set";
        if (v != null) cls += " done" + (v >= r.max ? " hit" : v < r.min ? " low" : "");
        else if (k === nextIdx) cls += " next";
        h += "<button class='" + cls + "' data-act='set' data-s='" + s + "' data-c='" + r.code + "' data-i='" + k + "' aria-label='Set " + (k + 1) + "'>" + (v != null ? v : "\u2013") + "<small>SET " + (k + 1) + "</small></button>";
      });
      h += "</div><div class='foot'>";
      if (r.last) h += "<span>Last: " + (r.ladder ? "Rung " + r.last.rung : r.last.load + " lb") + (r.last.sets.length ? " \u00b7 " + r.last.sets.join("/") : "") + "</span>"; else h += "<span>First time</span>";
      var na = r.next, cls2 = /UPGRADE|consider/.test(na) ? "up2" : /^\u25b2/.test(na) ? "up" : /^\u25bc/.test(na) ? "dn" : "";
      h += "<span class='na " + cls2 + "'>" + esc(na) + "</span><button class='linkbtn' data-act='fill' data-s='" + s + "' data-c='" + r.code + "'>Hit all sets (" + r.max + ")</button></div>";
      h += "<details style='margin-top:8px'><summary class='sub' style='cursor:pointer'>Form cues &amp; transfer</summary><p class='note'>" + esc(r.cues) + "</p>" + (r.ladder ? "<p class='note'><b>Graduate when:</b> " + esc(r.grad || "") + "</p>" : "") + "</details></div>";
      o.push(h);
      if (!isAll) allDone = false;
    });
    var any = rows.some(function (r) { return r.logged.length; });
    o.push("<button class='btn " + (p.done ? "sec" : "good") + "' data-act='finish'" + (any ? "" : " disabled") + ">" + (p.done ? "SAVE CHANGES" : "FINISH & SAVE WORKOUT") + "</button>");
    if (!any) o.push("<p class='note' style='text-align:center'>Log at least one set to save.</p>");
    if (log && !log.deleted && (any || p.done)) o.push("<div style='text-align:center;margin-top:10px'><button class='linkbtn' data-act='clearsess'>Clear this workout's log</button></div>");
    return o.join("");
  }

  /* --- progress --- */
  function viewProgress() {
    var o = [topbar(), "<h1 class='screen-title'>Progress</h1><div class='sub' style='margin:0 2px 8px'>Everything here updates from your logged workouts.</div>"];
    var st = STATS, pct = st.done / E.TOTAL_SESSIONS * 100;
    var curWeek = E.weekOf(Math.min(E.nextSession(S), E.TOTAL_SESSIONS));
    o.push("<div class='kpis'>" + kpi(st.done + " / " + num(E.TOTAL_SESSIONS), "Workouts done") + kpi(pct.toFixed(1) + "%", "Program complete") + kpi(compact(st.volume), "Total volume (lb\u00b7reps)") + kpi(curWeek, "Current week") + "</div>");
    var weeks = Object.keys(st.weekVol).map(Number).sort(function (a, b) { return a - b; });
    o.push("<div class='sect'>Weekly volume (lb \u00d7 reps)</div><div class='card'>");
    if (!weeks.length) o.push("<div class='empty'>Finish your first workout to see your charts.</div>");
    else {
      var show = weeks.slice(-16);
      o.push(barChart(show.map(function (w) { return { l: "" + w, v: st.weekVol[w], hi: w === curWeek }; }), "#3d8bff"));
      o.push("<div class='note'>Week number along the bottom \u00b7 gold = current week.</div>");
    }
    o.push("</div>");
    /* load table */
    var codes = D.libRows.filter(function (r) { return r[4] !== "LADDER"; }).map(function (r) { return r[0]; });
    var sel = DEV.pcode && codes.indexOf(DEV.pcode) >= 0 ? DEV.pcode : null;
    o.push("<div class='sect'>Load progress</div><div class='card'><div class='scroll-x'><table class='tbl'><tr><th>Exercise</th><th class='r'>Start</th><th class='r'>Now</th><th class='r'>Peak</th><th class='r'>Gain</th><th class='r'>Reps</th></tr>");
    codes.forEach(function (c) {
      var d = E.LIB[c], pc = st.perCode[c], start = E.libParam(S, c, "start"), cur = E.currentLoad(S, PLAN, c);
      var peak = pc && pc.peak ? pc.peak : start, gain = (cur == null ? start : cur) - start;
      o.push("<tr data-act='pcode' data-c='" + c + "' style='cursor:pointer" + (sel === c ? ";background:var(--card2)" : "") + "'><td>" + esc(d.name) + "<div class='sub'>" + (pc ? pc.sessions : 0) + " sessions</div></td><td class='r'>" + start + "</td><td class='r'>" + (cur == null ? "-" : cur) + "</td><td class='r'>" + peak + "</td><td class='r " + (gain > 0 ? "pos" : gain < 0 ? "neg" : "") + "'>" + (gain > 0 ? "+" : "") + gain + "</td><td class='r'>" + (pc ? num(pc.reps) : 0) + "</td></tr>");
    });
    o.push("</table></div><div class='note'>Tap an exercise to chart it. Loads are in lb. Now = next planned load \u00b7 Peak = heaviest load you have logged.</div></div>");
    if (sel) {
      var pc2 = st.perCode[sel], pts = pc2 ? pc2.hist.filter(function (h) { return h.load != null && !h.travel; }).map(function (h) { return { x: h.week, y: h.load }; }) : [];
      o.push("<div class='card'><b>" + esc(E.LIB[sel].name) + "</b> \u00b7 load by week" + (pts.length ? lineChart(pts, " lb") : "<div class='empty'>No logged sessions yet.</div>") + "</div>");
    }
    o.push("<div class='sect'>Upgrade ladders</div><div class='card' style='padding:6px 16px'>");
    o.push("<div class='scroll-x'><table class='tbl'><tr><th>Ladder</th><th class='r'>Start</th><th class='r'>Now</th><th class='r'>Max</th><th class='r'>Done</th></tr>");
    D.ladders.forEach(function (l) {
      var slot = l[0], lad = E.LADDERS[slot], cur = E.currentRung(S, PLAN, slot), s0 = E.ladderStart(S, slot);
      var pc = lad.max > s0 ? Math.round((cur - s0) / (lad.max - s0) * 100) : 100;
      o.push("<tr><td>" + esc(lad.name) + "<div class='sub'>" + esc(lad.rungs[cur].name) + "</div></td><td class='r'>" + s0 + "</td><td class='r'>" + cur + "</td><td class='r'>" + lad.max + "</td><td class='r'>" + pc + "%</td></tr>");
    });
    o.push("</table></div></div>");
    return o.join("");
  }

  /* --- library --- */
  function viewLibrary() {
    var o = [topbar(), "<h1 class='screen-title'>Library</h1><div class='sub' style='margin:0 2px'>Form cues, load rules and the bodyweight travel alternative for every exercise.</div>"];
    var day = DEV.libday || "All";
    o.push("<input class='search' id='libq' placeholder='Search exercises\u2026' value='" + esc(DEV.libq || "") + "' data-inp='libq'>");
    o.push("<div class='seg'>" + ["All", "A", "B", "C", "D"].map(function (d) { return "<button class='" + (d === day ? "on" : "") + "' data-act='libday' data-d='" + d + "'>" + (d === "All" ? "All" : "Workout " + d) + "</button>"; }).join("") + "</div>");
    var list = filteredLib();
    o.push("<div id='liblist'>" + libList(list) + "</div>");
    return o.join("");
  }
  function libList(list) {
    var o = [];
    if (!list.length) o.push("<div class='empty'>No exercises match.</div>");
    list.forEach(function (d) {
      var open = DEV.libopen === d.code;
      var h = "<div class='card acc'><button class='h' data-act='libopen' data-c='" + d.code + "'><div class='badge'>" + esc(d.code) + "</div><div class='grow'><div style='font-weight:700'>" + esc(d.name.replace(" (auto-upgrades)", "")) + "</div><div class='sub'>" + esc(d.focus) + "</div></div><span class='sub'>" + (open ? "\u25b2" : "\u25bc") + "</span></button>";
      if (open) {
        h += "<div class='b'><dl class='kv'><dt>Workout</dt><dd>" + esc(d.day) + " \u00b7 " + esc(d.cls === "LADDER" ? "Upgrade ladder" : d.cls) + "</dd><dt>Equipment</dt><dd>" + esc(d.equip) + "</dd><dt>Sport transfer</dt><dd>" + esc(d.transfer) + "</dd><dt>Strict form</dt><dd>" + esc(d.cues) + "</dd><dt>Rest</dt><dd>" + esc(d.rest) + "</dd>";
        if (d.ladder) h += "<dt>Progression</dt><dd>Auto-upgrades through the rungs on the Upgrades screen.</dd>";
        else {
          var o2 = (S.settings.lib && S.settings.lib[d.code]) || {};
          h += "<dt>Load rules (lb)</dt><dd><div class='row' style='flex-wrap:wrap'>" +
            lf(d.code, "start", "Start", o2.start != null ? o2.start : d.start) + lf(d.code, "step", "Step", o2.step != null ? o2.step : d.step) + lf(d.code, "cap", "Hard cap", o2.cap != null ? o2.cap : d.cap) + lf(d.code, "trig", "Upgrade at", o2.trig != null ? o2.trig : d.trig) + "</div><div class='note'>Start load applies the first time this lift appears; step, cap and upgrade-at apply to all future progressions.</div></dd><dt>Upgrade path</dt><dd>" + esc(d.upTo) + "</dd>";
        }
        h += "<dt>Travel swap</dt><dd><b>" + esc(d.bwName) + "</b><br>" + d.bwSets + " sets \u00b7 " + esc(d.bwReps) + "<br><span class='note'>" + esc(d.bwHarder) + "</span></dd></dl><div class='two' style='margin-top:12px'><a class='btn sec sm' style='text-align:center' target='_blank' rel='noopener noreferrer' href='" + esc(E.ytUrl(d.vid)) + "'>\u25b6 Form video</a><a class='btn sec sm' style='text-align:center' target='_blank' rel='noopener noreferrer' href='" + esc(E.ytUrl(d.bwVid) || E.searchUrl(d.bwName)) + "'>\u25b6 Travel video</a></div></div>";
      }
      o.push(h + "</div>");
    });
    return o.join("");
  }
  function filteredLib() {
    var day = DEV.libday || "All", q = (DEV.libq || "").toLowerCase();
    return D.libRows.map(function (r) { return E.LIB[r[0]]; }).filter(function (d) {
      if (day !== "All" && d.day.charAt(0) !== day) return false;
      if (q && (d.name + " " + d.focus + " " + d.equip + " " + d.code).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) { return a.day.charAt(0) === b.day.charAt(0) ? a.order - b.order : a.day.charAt(0) < b.day.charAt(0) ? -1 : 1; });
  }
  function lf(code, key, label, val) {
    return "<label class='sub'>" + label + "<br><input type='number' inputmode='decimal' min='0' step='2.5' value='" + esc(val) + "' data-chg='lib' data-c='" + code + "' data-k='" + key + "'></label>";
  }

  /* --- more hub --- */
  function viewMore() {
    var sub = DEV.sub;
    if (sub === "upgrades") return viewUpgrades();
    if (sub === "plan") return viewPlan();
    if (sub === "settings") return viewSettings();
    if (sub === "help") return viewHelp();
    var o = [topbar(), "<h1 class='screen-title'>More</h1>"];
    [["upgrades", "\u2b06 Upgrades", "Your 10 progression ladders - pull-ups, handstands, jumps, core and more"], ["plan", "\ud83d\udcc5 Plan", "All 79 blocks across 6 years with dates and focus"], ["settings", "\u2699 Settings & Sync", "OneDrive sync, backup, start date, reset"], ["help", "? How it works", "Rotation, progression rules, install on your phone"]].forEach(function (x) {
      o.push("<button class='card acc' style='display:block;width:100%;text-align:left' data-act='sub' data-sub='" + x[0] + "'><div style='padding:16px'><div style='font-weight:700;font-size:16px'>" + x[1] + "</div><div class='sub'>" + x[2] + "</div></div></button>");
    });
    return o.join("");
  }
  function back(title) { return topbar() + "<div class='row' style='margin:2px 0 6px'><button class='btn sec sm' data-act='sub' data-sub=''>\u25c0 More</button></div><h1 class='screen-title'>" + title + "</h1>"; }

  function viewUpgrades() {
    var o = [back("Upgrades"), "<div class='sub' style='margin:0 2px 8px'>Hit the top target on every set and the next session moves you up one rung.</div>"];
    D.ladders.forEach(function (l) {
      var slot = l[0], lad = E.LADDERS[slot], cur = E.currentRung(S, PLAN, slot), st = E.ladderStart(S, slot), open = DEV.upopen === slot;
      var segs = ""; for (var r = 1; r <= lad.max; r++) segs += "<i class='" + (r === cur ? "cur" : r < cur ? "on" : "") + "'></i>";
      var h = "<div class='card acc'><button class='h' data-act='upopen' data-c='" + slot + "'><div class='grow'><div style='font-weight:700'>" + esc(lad.name) + "</div><div class='sub'>Now: " + esc(lad.rungs[cur].name) + "</div><div class='segs'>" + segs + "</div></div><span class='sub'>" + cur + "/" + lad.max + "</span></button>";
      if (open) {
        h += "<div class='b'><p class='note'>" + esc(lad.focus) + "</p>";
        for (var r2 = 1; r2 <= lad.max; r2++) {
          var rd = lad.rungs[r2];
          h += "<div class='liftrow'><div><b style='color:" + (r2 === cur ? "var(--gold)" : r2 < cur ? "var(--good)" : "var(--mute)") + "'>" + (r2 < cur ? "\u2714" : r2 === cur ? "\u25cf" : r2) + "</b> " + esc(rd.name) + "<div class='sub'>" + rd.sets + " \u00d7 " + esc(rd.target) + " " + rd.unit + " \u00b7 " + esc(rd.grad) + "</div></div><a class='watch' target='_blank' rel='noopener noreferrer' href='" + esc(E.ytUrl(rd.vid)) + "'>\u25b6</a></div>";
        }
        h += "<div class='row' style='margin-top:12px'><span class='sub grow'>Starting rung</span><select class='sm' data-chg='ladderstart' data-c='" + slot + "'>";
        for (var r3 = 1; r3 <= lad.max; r3++) h += "<option value='" + r3 + "'" + (r3 === st ? " selected" : "") + ">" + r3 + " - " + esc(lad.rungs[r3].name) + "</option>";
        h += "</select></div></div>";
      }
      o.push(h + "</div>");
    });
    return o.join("");
  }

  function viewPlan() {
    var o = [back("Plan"), "<div class='sub' style='margin:0 2px 8px'>78 four-week blocks (3 build weeks + 1 deload) across six years, plus a final 4-week benchmark block.</div>"];
    var curWeek = E.weekOf(Math.min(E.nextSession(S), E.TOTAL_SESSIONS)), curBlock = E.blockNo(curWeek), curYear = Math.min(6, Math.ceil(curBlock / 13));
    var open = DEV.planyear || curYear;
    for (var y = 1; y <= 6; y++) {
      var b0 = (y - 1) * 13 + 1, b1 = y === 6 ? 79 : y * 13;
      var isOpen = open === y;
      var h = "<div class='card acc'><button class='h' data-act='planyear' data-y='" + y + "'><div class='grow'><div style='font-weight:700'>Year " + y + "</div><div class='sub'>Blocks " + b0 + "-" + b1 + " \u00b7 weeks " + ((b0 - 1) * 4 + 1) + "-" + b1 * 4 + " \u00b7 " + fmtShort(E.weekStart((b0 - 1) * 4 + 1, startDate())) + " \u2192 " + fmtShort(E.weekStart(b1 * 4, startDate())) + "</div></div><span class='sub'>" + (isOpen ? "\u25b2" : "\u25bc") + "</span></button>";
      if (isOpen) {
        h += "<div class='b' style='padding-top:6px'>";
        for (var b = b0; b <= b1; b++) {
          var t = D.blockTypes[b - 1], ty = D.types[t], w0 = (b - 1) * 4 + 1;
          var end = E.weekStart(w0 + 3, startDate()); end.setDate(end.getDate() + 6);
          h += "<div class='blk" + (b === curBlock ? " cur" : "") + "'><div class='c'>B" + ("0" + b).slice(-2) + "<br><span class='sub'>" + t + "</span></div><div><b>" + esc(E.blockName(b)) + "</b>" + (b === curBlock ? " <span class='chip' style='color:var(--accent2)'>\u25c0 you are here</span>" : "") +
            "<div class='sub'>Weeks " + w0 + "-" + (w0 + 3) + " \u00b7 " + fmtShort(E.weekStart(w0, startDate())) + " - " + fmtShort(end) + "</div><div class='note'>" + esc(b === 79 ? "Retest your lifts and ladders, review six years, graduate." : ty[1]) + "</div><div class='note'>" + esc(ty[2]) + " \u00b7 " + esc(ty[3]) + "</div></div></div>";
        }
        h += "</div>";
      }
      o.push(h + "</div>");
    }
    return o.join("");
  }

  function viewSettings() {
    var o = [back("Settings & Sync")];
    /* sync */
    var cid = SY.clientId(), signed = SY.signedIn(), cfg = SY.config();
    o.push("<div class='sect'>OneDrive sync</div><div class='card'>");
    if (!cid) {
      o.push("<p class='note'>Sync keeps your workout log identical on every device, stored as one small file in <b>your own OneDrive</b> (app folder only). It is free and needs a one-time 3-minute setup (see README, step \"Turn on sync\").</p><p class='note'>Your redirect URL (register this exact value):<br><b style='word-break:break-all;color:var(--text)'>" + esc(SY.redirectUri()) + "</b></p>" +
        "<input id='cid' placeholder='Application (client) ID' style='width:100%;margin:6px 0' autocomplete='off'><button class='btn sec' data-act='savecid'>Save client ID</button>");
    } else if (!signed) {
      o.push("<p class='note'>Client ID saved. Sign in with your Microsoft account to start syncing.</p><button class='btn' data-act='login'>Sign in with Microsoft</button><div style='margin-top:10px'><button class='linkbtn' data-act='clearcid'>Change client ID</button></div>");
    } else {
      o.push("<div class='row'><div class='grow'><b class='pos'>Connected</b><div class='sub'>Last sync " + ago(cfg.lastSync) + (syncMsg ? " \u00b7 " + esc(syncMsg) : "") + "</div></div><button class='btn sm' data-act='syncnow'>Sync now</button></div><div style='margin-top:12px'><button class='linkbtn' data-act='logout'>Sign out of sync</button></div>");
    }
    o.push("</div>");
    o.push("<div class='sect'>Programme</div><div class='card'><div class='row'><div class='grow'><b>Start date</b><div class='sub'>Week 1 begins on this date (changes plan dates only)</div></div><input type='date' value='" + esc(startDate()) + "' data-chg='startdate'></div></div>");
    o.push("<div class='sect'>Backup</div><div class='card'><p class='note'>Your log lives on this device and (if enabled) in your OneDrive. Export a file anytime as an extra copy.</p><div class='two'><button class='btn sec' data-act='export'>Export backup</button><button class='btn sec' data-act='import'>Import backup</button></div><input type='file' id='impfile' accept='application/json,.json' hidden></div>");
    o.push("<div class='sect'>Danger zone</div><div class='card'><button class='btn danger' data-act='reset'>Erase all logged workouts</button></div>");
    o.push("<p class='note' style='text-align:center'>Elite Strength web app \u00b7 data stored locally and in your OneDrive only</p>");
    return o.join("");
  }

  function viewHelp() {
    return back("How it works") + "<div class='card note' style='font-size:14px'>" +
      "<p><b>1. Rotation.</b> Home shows your next workout. Do 4 sessions a week on any days: strength A, B, C plus one athletic day D (jumps, lateral bounds, isometrics, cardio). Order A \u2192 B \u2192 D \u2192 C.</p>" +
      "<p><b>2. Log.</b> Tap START WORKOUT, tap a set circle and enter reps (or seconds), then FINISH &amp; SAVE. Next session's loads are set for you.</p>" +
      "<p><b>3. Progression.</b> All sets at the top of the rep range \u2192 +5 lb next time. Any set under the minimum \u2192 -5 lb. Otherwise hold the load and add reps.</p>" +
      "<p><b>4. Upgrade ladders</b> (pull-ups, hangs, handstand push-ups, plyo push-ups, core, vertical jump) move to a harder exercise when every set hits the top target.</p>" +
      "<p><b>5. Deload.</b> Week 4 of every block is a deload (90% load, one fewer set). The final four weeks are benchmark weeks.</p>" +
      "<p><b>6. Travel.</b> Switch to Travel on Home or Workout and every exercise swaps to its bodyweight alternative; loads hold and the mode stays until you switch back.</p>" +
      "<p><b>7. Calibration.</b> Week 1 is calibration. If a start weight is clearly wrong, change it in Library (Load rules) or use the \u2212 / + on the lift.</p>" +
      "<p><b>Install on your phone.</b> iPhone/iPad: open the link in Safari \u2192 Share \u2192 Add to Home Screen. Android: Chrome menu \u2192 Install app. It then opens full-screen and works offline.</p>" +
      "<p>Every session is planned under 40 minutes. Warm-up: 24 Suryanamaskar (not tracked).</p></div>";
  }

  /* ---------- modal ---------- */
  function modalHtml() {
    if (!MODAL) return "";
    if (MODAL.type === "set") {
      var r = rowOf(MODAL.s, MODAL.c);
      var unit = r.unit === "sec" ? "seconds" : "reps", stepv = r.unit === "sec" ? 5 : 1;
      var qs = []; var span = r.max - r.min;
      if (span <= 10) for (var v = r.min; v <= r.max; v++) qs.push(v); else for (var v2 = r.min; v2 <= r.max; v2 += 5) qs.push(v2);
      if (qs.indexOf(MODAL.val) < 0 && qs.length > 0 && false) qs.push(MODAL.val);
      return "<div class='scrim' data-act='mclose'><div class='sheet' data-stop='1'><h3>" + esc(r.name) + "</h3><div class='sub'>Set " + (MODAL.i + 1) + " of " + r.sets + " \u00b7 target " + esc(r.target) + " " + unit + (r.load != null && !r.ladder && !r.travel ? " \u00b7 " + r.load + " lb" : "") + "</div>" +
        "<div class='bigval'><button data-act='mdec' data-st='" + stepv + "'>\u2212</button><div>" + MODAL.val + "</div><button data-act='minc' data-st='" + stepv + "'>+</button></div>" +
        "<div class='quick'>" + qs.map(function (q) { return "<button class='" + (q === MODAL.val ? "on" : "") + "' data-act='mval' data-v='" + q + "'>" + q + "</button>"; }).join("") + "</div>" +
        "<button class='btn' data-act='mlog'>LOG SET</button><div class='two' style='margin-top:10px'><button class='btn sec' data-act='mclear'>Clear set</button><button class='btn sec' data-act='mclose'>Cancel</button></div></div></div>";
    }
    if (MODAL.type === "done") {
      return "<div class='scrim' data-act='mclose'><div class='sheet' data-stop='1'><h3 class='pos'>\u2714 Workout saved</h3><div class='sub'>" + esc(MODAL.title) + "</div>" +
        "<div class='kpis' style='margin:14px 0'>" + kpi(num(MODAL.vol), "Volume (lb\u00b7reps)") + kpi(MODAL.sets, "Sets logged") + "</div>" +
        (MODAL.notes.length ? "<div class='card' style='margin:0 0 12px'><div class='sub' style='margin-bottom:6px'>NEXT TIME</div>" + MODAL.notes.map(function (n) { return "<div class='liftrow'><div class='n' style='font-size:13.5px'>" + esc(n[0]) + "</div><div class='t na " + n[2] + "'>" + esc(n[1]) + "</div></div>"; }).join("") + "</div>" : "") +
        "<button class='btn' data-act='mhome'>Done</button></div></div>";
    }
    return "";
  }
  function rowOf(s, code) { var rows = PLAN[s].rows; for (var i = 0; i < rows.length; i++) if (rows[i].code === code) return rows[i]; return null; }

  /* ---------- render ---------- */
  function render(keepScroll) {
    var y = window.scrollY;
    var tab = DEV.tab, html;
    if (tab === "workout") html = viewWorkout();
    else if (tab === "progress") html = viewProgress();
    else if (tab === "library") html = viewLibrary();
    else if (tab === "more") html = viewMore();
    else html = viewHome();
    $("#view").innerHTML = html;
    $("#modal").innerHTML = modalHtml();
    var tabs = [["home", "Home"], ["workout", "Workout"], ["progress", "Progress"], ["library", "Library"], ["more", "More"]];
    $("#tabs").innerHTML = tabs.map(function (t) { return "<button class='tab" + (DEV.tab === t[0] ? " on" : "") + "' data-act='tab' data-t='" + t[0] + "'><svg viewBox='0 0 24 24'>" + IC[t[0]] + "</svg>" + t[1] + "</button>"; }).join("");
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  function go(tab, sub) { DEV.tab = tab; DEV.sub = sub || ""; persistDev(); render(); }

  /* ---------- actions ---------- */
  function ensureEx(log, row) {
    var ex = log.ex[row.code] || (log.ex[row.code] = { sets: [] });
    if (row.ladder) ex.rung = row.rung; else if (!row.travel && ex.load == null) ex.load = row.load;
    return ex;
  }
  function setReps(s, code, idx, val) {
    var row = rowOf(s, code), log = getLog(s, true);
    if (log.travel !== row.travel && Object.keys(log.ex).length && !log.done) { /* mode mismatch: restart draft */ log.ex = {}; }
    log.travel = row.travel; log.deleted = false;
    var ex = ensureEx(log, row);
    while (ex.sets.length < row.sets) ex.sets.push(null);
    ex.sets[idx] = val;
    log.ts = now(); if (!log.date) log.date = todayStr();
    touch();
  }
  function actions(a, el, ev) {
    var s, c, row, log;
    switch (a) {
      case "tab": DEV.libfocus = false; go(el.dataset.t, ""); break;
      case "sub": go("more", el.dataset.sub); break;
      case "goSync": go("more", "settings"); break;
      case "start": DEV.view = null; go("workout"); break;
      case "open": DEV.view = +el.dataset.s; go("workout"); break;
      case "tonext": DEV.view = null; persistDev(); recompute(); render(); break;
      case "navs": s = viewSession() + (+el.dataset.d); s = Math.max(1, Math.min(E.TOTAL_SESSIONS, s)); DEV.view = s; persistDev(); recompute(); render(); break;
      case "mode":
        if (DEV.mode === el.dataset.m) break;
        s = viewSession(); log = S.logs[s];
        if (log && !log.deleted && !log.done && Object.keys(log.ex).length && !confirm("Switching mode clears the sets you entered for this session. Continue?")) break;
        if (log && !log.deleted && !log.done) { S.logs[s] = { ts: now(), deleted: true }; touch(); }
        DEV.mode = el.dataset.m; persistDev(); recompute(); render(true); break;
      case "load":
        s = +el.dataset.s; c = el.dataset.c; row = rowOf(s, c); log = getLog(s, true);
        log.travel = row.travel; ensureEx(log, row).load = Math.max(0, row.load + (+el.dataset.d) * row.step); log.ts = now(); touch(); recompute(); render(true); break;
      case "set":
        s = +el.dataset.s; c = el.dataset.c; var i = +el.dataset.i; row = rowOf(s, c);
        var cur = row.setsDone[i], prevVal = i > 0 ? row.setsDone[i - 1] : null;
        MODAL = { type: "set", s: s, c: c, i: i, val: cur != null ? cur : prevVal != null ? prevVal : row.max };
        render(true); break;
      case "mdec": MODAL.val = Math.max(0, MODAL.val - (+el.dataset.st)); $("#modal").innerHTML = modalHtml(); break;
      case "minc": MODAL.val = MODAL.val + (+el.dataset.st); $("#modal").innerHTML = modalHtml(); break;
      case "mval": MODAL.val = +el.dataset.v; $("#modal").innerHTML = modalHtml(); break;
      case "mlog":
        var m = MODAL; row = rowOf(m.s, m.c); MODAL = null;
        setReps(m.s, m.c, m.i, m.val); recompute(); render(true);
        if (m.i < row.sets - 1) startTimer(E.restSeconds(m.c));
        break;
      case "mclear": var m2 = MODAL; MODAL = null; setReps(m2.s, m2.c, m2.i, null); recompute(); render(true); break;
      case "mhome": MODAL = null; DEV.view = null; go("home"); break;
      case "fill":
        s = +el.dataset.s; c = el.dataset.c; row = rowOf(s, c);
        for (var k = 0; k < row.sets; k++) setReps(s, c, k, row.max);
        recompute(); render(true); toast("All sets logged at " + row.max + (row.unit === "sec" ? " sec" : " reps")); break;
      case "finish":
        s = viewSession(); var p = PLAN[s]; log = getLog(s, false);
        if (!log) break;
        var vol = 0, setsN = 0, notes = [];
        p.rows.forEach(function (r) { if (r.logged.length) { var ex = ensureEx(log, r); void ex; } });
        log.done = true; log.date = log.date || todayStr(); if (!p.done) log.date = todayStr(); log.travel = p.travel; log.ts = now();
        touch(); recompute();
        PLAN[s].rows.forEach(function (r) {
          vol += r.volume; setsN += r.logged.length;
          if (r.logged.length) notes.push([r.name, r.next.replace(/^= /, ""), /UPGRADE|consider/.test(r.next) ? "up2" : /^\u25b2/.test(r.next) ? "up" : /^\u25bc/.test(r.next) ? "dn" : ""]);
        });
        MODAL = { type: "done", title: "Workout " + p.info.letter + " \u00b7 " + p.info.title + " (week " + p.info.week + ")", vol: vol, sets: setsN, notes: notes };
        stopTimer(); render(); doSync(false); break;
      case "clearsess":
        if (!confirm("Clear everything logged for this workout?")) break;
        s = viewSession(); S.logs[s] = { ts: now(), deleted: true }; touch(); recompute(); render(true); break;
      case "pcode": DEV.pcode = DEV.pcode === el.dataset.c ? null : el.dataset.c; persistDev(); render(true); break;
      case "libday": DEV.libday = el.dataset.d; persistDev(); render(); break;
      case "libopen": DEV.libopen = DEV.libopen === el.dataset.c ? null : el.dataset.c; persistDev(); render(true); break;
      case "upopen": DEV.upopen = DEV.upopen === el.dataset.c ? null : el.dataset.c; persistDev(); render(true); break;
      case "planyear": DEV.planyear = DEV.planyear === +el.dataset.y ? -1 : +el.dataset.y; persistDev(); render(true); break;
      case "tadd": timer.end += 15000; timer.total += 15; timer.hide = 0; tick(); break;
      case "tstop": stopTimer(); break;
      case "savecid": var v = ($("#cid").value || "").trim(); if (!/^[0-9a-fA-F-]{36}$/.test(v)) { toast("That doesn't look like a client ID (36 characters)."); break; } SY.setClientId(v); render(true); break;
      case "clearcid": SY.setClientId(""); render(true); break;
      case "login": SY.login().catch(function (e) { toast(e.message); }); break;
      case "logout": SY.signOut(); syncMsg = ""; render(true); break;
      case "syncnow": doSync(true); break;
      case "export": exportData(); break;
      case "import": $("#impfile").click(); break;
      case "reset":
        if (!confirm("Erase ALL logged workouts on this device (and in OneDrive if sync is on)? This cannot be undone.")) break;
        if (!confirm("Really erase everything?")) break;
        Object.keys(S.logs).forEach(function (k) { S.logs[k] = { ts: now(), deleted: true }; });
        touch(); recompute(); render(true); toast("All logs erased"); break;
    }
  }

  /* ---------- sync / backup ---------- */
  function scheduleSync() {
    if (!SY.signedIn()) return;
    clearTimeout(syncTimer); syncTimer = setTimeout(function () { doSync(false); }, 5000);
  }
  function doSync(manual) {
    if (!SY.signedIn()) { if (manual) toast("Sign in first (More > Settings)."); return Promise.resolve(); }
    if (!navigator.onLine) { syncMsg = "Offline"; softRefresh(); return Promise.resolve(); }
    if (syncing) return Promise.resolve();
    syncing = true; syncMsg = ""; softRefresh();
    return SY.sync(S, E.merge).then(function (r) {
      if (r.changedLocal) { S = r.state; persist(); recompute(); }
      syncing = false; syncMsg = ""; if (manual) toast("Synced with OneDrive");
      softRefresh(true);
    }).catch(function (e) {
      syncing = false; syncMsg = "Sync issue"; if (manual) toast(e.message || "Sync failed");
      softRefresh();
    });
  }
  function softRefresh(full) { if (MODAL) return; if (full) render(true); else { var t = document.querySelector(".topbar"); if (t) { var d = document.createElement("div"); d.innerHTML = topbar(); t.replaceWith(d.firstChild); } } }
  function exportData() {
    var blob = new Blob([JSON.stringify(S)], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "elite-strength-backup-" + todayStr() + ".json";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function importData(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var j = JSON.parse(fr.result);
        if (!j || j.v !== 1 || !j.logs) throw new Error("bad");
        S = E.merge(S, j); S.ts = now(); persist(); recompute(); render(true); scheduleSync(); toast("Backup imported and merged");
      } catch (e) { toast("That file isn't a valid Elite Strength backup."); }
    };
    fr.readAsText(file);
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-act]");
    if (!el) return;
    var a = el.dataset.act;
    if (a === "mclose") { if (ev.target !== el && el.classList.contains("scrim")) return; MODAL = null; $("#modal").innerHTML = ""; return; }
    actions(a, el, ev);
  });
  document.addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.id === "impfile" && el.files && el.files[0]) { importData(el.files[0]); el.value = ""; return; }
    var t = el.dataset && el.dataset.chg; if (!t) return;
    if (t === "lib") {
      var code = el.dataset.c, k = el.dataset.k, v = el.value === "" ? null : +el.value;
      S.settings.lib = S.settings.lib || {}; S.settings.lib[code] = S.settings.lib[code] || {};
      if (v == null || isNaN(v)) delete S.settings.lib[code][k]; else S.settings.lib[code][k] = v;
      touchSettings(); recompute(); render(true);
    } else if (t === "ladderstart") {
      S.settings.ladderStart = S.settings.ladderStart || {}; S.settings.ladderStart[el.dataset.c] = +el.value;
      touchSettings(); recompute(); render(true);
    } else if (t === "startdate") {
      if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { S.settings.startDate = el.value; touchSettings(); render(true); toast("Start date updated"); }
    }
  });
  document.addEventListener("input", function (ev) {
    var el = ev.target;
    if (el.dataset && el.dataset.inp === "libq") { DEV.libq = el.value; persistDev(); $("#liblist").innerHTML = libList(filteredLib()); }
  });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { doSync(false); } });
  window.addEventListener("online", function () { doSync(false); });

  /* ---------- boot ---------- */
  S = loadState(); DEV = loadDev(); DEV.libfocus = false;
  recompute(); render();
  SY.handleRedirect().then(function (r) {
    if (!r) { doSync(false); return; }
    if (r.error) { toast("Sign-in: " + r.error); return; }
    DEV.tab = "more"; DEV.sub = "settings"; persistDev(); render(); toast("Signed in - syncing\u2026"); doSync(true);
  }).catch(function (e) { toast(e.message || "Sign-in failed"); });
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(function () { });
  }
  if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () { }); }
})();
