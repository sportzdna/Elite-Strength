/* Elite Strength - programme engine (pure logic, no DOM). Mirrors the rules of the original workbook. */
(function (g) {
  var D = g.ES_DATA || (typeof require !== "undefined" ? require("./data.js") : null);
  var E = {};

  /* ---------- library ---------- */
  var LIB = {};
  D.libRows.forEach(function (r) {
    var o = {};
    D.libKeys.forEach(function (k, i) { o[k] = r[i]; });
    o.ladder = o.cls === "LADDER";
    LIB[o.code] = o;
  });
  E.LIB = LIB;
  var LADDERS = {};
  D.ladders.forEach(function (l) { LADDERS[l[0]] = { slot: l[0], name: l[1], start: l[2], max: l[3], focus: l[4], rungs: [] }; });
  D.rungs.forEach(function (r) {
    LADDERS[r[0]].rungs[r[1]] = { slot: r[0], rung: r[1], name: r[2], sets: r[3], target: r[4], min: r[5], max: r[6], unit: r[7], vid: r[8], grad: r[9] };
  });
  E.LADDERS = LADDERS;

  var ORDER = ["A", "B", "D", "C"];
  /* push press / push jerk and power clean / clean & jerk share one progression chain per slot */
  var SLOT = { B1J: "B1P", C1C: "C1P" };
  var RATIO = { B1J: 0.95, C1C: 0.95 };
  var TOTAL_WEEKS = D.totalWeeks, TOTAL_SESSIONS = TOTAL_WEEKS * 4;
  E.TOTAL_WEEKS = TOTAL_WEEKS; E.TOTAL_SESSIONS = TOTAL_SESSIONS;

  /* ---------- calendar ---------- */
  function parseDate(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  E.parseDate = parseDate;
  E.weekOf = function (s) { return Math.ceil(s / 4); };
  E.letterOf = function (s) { return ORDER[(s - 1) % 4]; };
  E.blockNo = function (week) { return Math.ceil(week / 4); };
  E.blockType = function (week) { return D.blockTypes[Math.ceil(week / 4) - 1]; };
  E.isFinal = function (week) { return week > TOTAL_WEEKS - 4; };
  E.isDeload = function (week) { return week % 4 === 0 && !E.isFinal(week); };
  E.weekStart = function (week, startStr) {
    var d = parseDate(startStr || D.start); d.setDate(d.getDate() + 7 * (week - 1)); return d;
  };
  E.blockName = function (blockNo) {
    if (blockNo >= 79) return "FINAL \u00b7 Benchmark & Graduation";
    var year = Math.ceil(blockNo / 13), t = D.blockTypes[blockNo - 1];
    var same = [], i;
    for (i = (year - 1) * 13 + 1; i <= year * 13; i++) if (D.blockTypes[i - 1] === t) same.push(i);
    var nm = "Y" + year + " \u00b7 " + D.types[t][0];
    if (same.length > 1) {
      var n = same.indexOf(blockNo) + 1;
      nm += " " + ["", "I", "II", "III", "IV", "V"][n];
    }
    return nm;
  };

  /* ---------- session composition ---------- */
  E.sessionInfo = function (s) {
    var week = Math.ceil(s / 4), L = ORDER[(s - 1) % 4];
    var idx = +D.weekVar[week - 1][(s - 1) % 4];
    var codes = D.variants[L][idx];
    var gkey = L === "C" ? (codes.length === 7 ? "C7" : "C6") : L;
    var groups = D.groups[gkey];
    return { session: s, week: week, letter: L, codes: codes, groups: groups, deload: E.isDeload(week), final: E.isFinal(week), block: E.blockNo(week), type: E.blockType(week), title: D.titles[L] };
  };

  /* ---------- state ---------- */
  E.newState = function () {
    return { v: 1, ts: 0, logs: {}, settings: { ts: 0, startDate: D.start, lib: {}, ladderStart: {} } };
  };
  function libParam(st, code, key) {
    var o = st.settings.lib && st.settings.lib[code];
    if (o && o[key] !== undefined && o[key] !== null && o[key] !== "") return +o[key];
    return LIB[code][key];
  }
  E.libParam = libParam;
  function ladderStart(st, slot) {
    var v = st.settings.ladderStart && st.settings.ladderStart[slot];
    return v ? +v : LADDERS[slot].start;
  }
  E.ladderStart = ladderStart;
  function isDone(st, s) { var l = st.logs[s]; return !!(l && l.done && !l.deleted); }
  E.isDone = isDone;
  E.nextSession = function (st) {
    for (var s = 1; s <= TOTAL_SESSIONS; s++) if (!isDone(st, s)) return s;
    return TOTAL_SESSIONS + 1;
  };
  E.doneCount = function (st) { var n = 0; for (var s = 1; s <= TOTAL_SESSIONS; s++) if (isDone(st, s)) n++; return n; };

  function nums(a) { var o = []; (a || []).forEach(function (v) { if (typeof v === "number" && !isNaN(v)) o.push(v); }); return o; }
  function roundStep(x, step) { return step > 0 ? Math.round(x / step) * step : x; }

  /* ---------- plan builder ---------- */
  /* Builds every session row (planned loads/rungs) from the logs. travelSession = session number to be shown in travel mode. */
  E.buildPlan = function (st, travelSession) {
    var last = {};       /* code -> state of the last non-deload occurrence */
    var plan = new Array(TOTAL_SESSIONS + 1);
    for (var s = 1; s <= TOTAL_SESSIONS; s++) {
      var info = E.sessionInfo(s);
      var log = isDone(st, s) || (st.logs[s] && !st.logs[s].deleted) ? st.logs[s] : null;
      var counted = isDone(st, s);
      var travel = log ? !!log.travel : (s === travelSession);
      var rows = [];
      info.codes.forEach(function (code, i) {
        var d = LIB[code];
        var row = { session: s, code: code, pos: i, group: info.groups[i], name: d.name, cls: d.cls, ladder: d.ladder, travel: travel, deload: info.deload, rest: d.rest, upTo: d.upTo, focus: d.focus, cues: d.cues, equip: d.equip };
        var slot = SLOT[code] || code;
        var prev = last[slot];
        var lg = log && log.ex && log.ex[code] ? log.ex[code] : null;
        if (d.ladder) {
          var lad = LADDERS[code];
          var rung;
          if (!prev) rung = ladderStart(st, code);
          else if (info.deload) rung = prev.rung;
          else rung = prog_rung(prev, lad);
          if (lg && lg.rung && counted && lad.rungs[lg.rung]) rung = lg.rung;
          var rd = lad.rungs[rung];
          row.rung = rung; row.topRung = lad.max; row.unit = rd.unit;
          row.name = rd.name; row.vid = rd.vid; row.grad = rd.grad;
          var sets = rd.sets;
          if (info.deload) sets = Math.max(2, sets - 1);
          row.sets = sets; row.target = rd.target; row.min = rd.min; row.max = rd.max;
          if (travel) { row.sets = d.bwSets; row.target = d.bwReps; row.min = d.bwMin; row.max = d.bwMax; row.name = d.bwName; row.vid = d.bwVid; row.unit = /seconds|second/i.test(d.bwName) ? "sec" : rd.unit; }
          row.load = null;
        } else {
          var cfg = D.cfg[d.cls][info.type];
          var step = libParam(st, code, "step"), cap = libParam(st, code, "cap");
          var load;
          if (!prev) load = libParam(st, code, "start");
          else if (info.deload) load = Math.max(0, roundStep(prev.load * D.deloadFactor, step));
          else {
            load = prog_load(prev, step, cap);
            var f0 = D.cfg[prev.cls][prev.type][3] * prev.q, f1 = cfg[3] * (RATIO[code] || 1);
            if (f0 !== f1) load = Math.max(0, Math.min(cap, roundStep(load * f1 / f0, step)));
          }
          var sets2 = cfg[0];
          if (info.deload) sets2 = Math.max(2, sets2 - 1);
          row.sets = sets2; row.target = cfg[1] === cfg[2] ? "" + cfg[1] : cfg[1] + "-" + cfg[2]; row.min = cfg[1]; row.max = cfg[2];
          row.step = step; row.cap = cap; row.trig = libParam(st, code, "trig");
          row.vid = d.vid; row.unit = (d.cls === "CARRY") ? "sec" : "reps";
          if (travel) { row.sets = d.bwSets; row.target = d.bwReps; row.min = d.bwMin; row.max = d.bwMax; row.name = d.bwName; row.vid = d.bwVid; row.unit = /second/i.test(d.bwName) ? "sec" : "reps"; }
          row.load = load;
          row.autoLoad = load;
        }
        /* logged data */
        row.setsDone = lg ? (lg.sets || []).slice(0, row.sets) : [];
        while (row.setsDone.length < row.sets) row.setsDone.push(null);
        if (lg && !row.ladder && typeof lg.load === "number" && !travel) row.load = lg.load;
        row.logged = nums(row.setsDone);
        row.totalReps = row.logged.reduce(function (a, b) { return a + b; }, 0);
        row.volume = (row.ladder || row.travel || row.load === null) ? 0 : row.load * row.totalReps;
        row.last = prev ? { load: prev.load, sets: nums(prev.setsDone), rung: prev.rung, session: prev.session } : null;
        row.next = nextAction(row);
        rows.push(row);
        if (!info.deload) {
          last[slot] = {
            session: s, load: row.load, rung: row.rung, type: info.type, cls: d.cls, q: RATIO[code] || 1, travel: travel,
            nSets: row.sets, min: row.min, max: row.max, step: row.step, cap: row.cap,
            setsDone: counted ? row.setsDone : [], counted: counted
          };
        }
      });
      plan[s] = { info: info, rows: rows, log: log, done: counted, travel: travel };
    }
    return plan;
  };

  function prog_load(prev, step, cap) {
    if (prev.travel) return prev.load;
    var v = nums(prev.setsDone), mn = v.length ? Math.min.apply(null, v) : 0;
    if (v.length === prev.nSets && mn >= prev.max) return Math.min(cap, prev.load + step);
    if (v.length > 0 && mn < prev.min) return Math.max(0, prev.load - step);
    return prev.load;
  }
  function prog_rung(prev, lad) {
    if (prev.travel) return prev.rung;
    var v = nums(prev.setsDone), mn = v.length ? Math.min.apply(null, v) : 0;
    if (v.length === prev.nSets && mn >= prev.max) return Math.min(lad.max, prev.rung + 1);
    return prev.rung;
  }

  function nextAction(row) {
    if (row.travel) return "Travel - bodyweight alternative";
    var v = row.logged;
    if (!v.length) return "Planned";
    var mn = Math.min.apply(null, v), all = v.length === row.sets;
    if (row.ladder) {
      if (all && mn >= row.max) {
        if (row.rung >= row.topRung) return "Top rung reached";
        var nx = LADDERS[row.code].rungs[row.rung + 1];
        return "\u2b06 UPGRADE next time \u2192 " + nx.name;
      }
      return "= Hold rung - build reps/time";
    }
    if (all && mn >= row.max) {
      if (row.load + row.step > row.cap) return "\u2b06 UPGRADE \u2192 " + row.upTo;
      if (row.load >= row.trig) return "\u25b2 +" + row.step + " lb next \u00b7 \u2b06 consider: " + row.upTo;
      return "\u25b2 +" + row.step + " lb next";
    }
    if (mn < row.min) return "\u25bc -" + row.step + " lb next (below min reps)";
    return "= Hold load - add reps";
  }
  E.nextAction = nextAction;

  /* ---------- aggregates ---------- */
  E.stats = function (st, plan) {
    var done = 0, vol = 0, upgrades = 0, weekVol = {}, weekDone = {};
    var perCode = {};
    for (var s = 1; s <= TOTAL_SESSIONS; s++) {
      var p = plan[s];
      if (!p.done) continue;
      done++;
      var wk = p.info.week, sv = 0;
      p.rows.forEach(function (r) {
        sv += r.volume;
        var c = perCode[r.code] || (perCode[r.code] = { code: r.code, sessions: 0, reps: 0, tonnage: 0, peak: 0, hist: [] });
        if (r.logged.length) {
          c.sessions++; c.reps += r.totalReps; c.tonnage += r.volume;
          if (r.load !== null && !r.travel && r.load > c.peak) c.peak = r.load;
          c.hist.push({ session: s, week: wk, load: r.load, rung: r.rung, reps: r.totalReps, best: Math.max.apply(null, r.logged), travel: r.travel });
        }
      });
      vol += sv; weekVol[wk] = (weekVol[wk] || 0) + sv; weekDone[wk] = (weekDone[wk] || 0) + 1;
    }
    var next = E.nextSession(st);
    /* upgrades earned = rung advances across all ladders */
    Object.keys(LADDERS).forEach(function (slot) {
      var cur = currentRung(st, plan, slot); upgrades += Math.max(0, cur - ladderStart(st, slot));
    });
    return { done: done, volume: vol, upgrades: upgrades, weekVol: weekVol, weekDone: weekDone, perCode: perCode, next: next };
  };
  function currentRung(st, plan, slot) {
    var next = E.nextSession(st);
    for (var s = Math.min(next, TOTAL_SESSIONS); s <= TOTAL_SESSIONS; s++) {
      var rows = plan[s].rows;
      for (var i = 0; i < rows.length; i++) if (rows[i].code === slot) return rows[i].rung;
    }
    return ladderStart(st, slot);
  }
  E.currentRung = currentRung;
  /* next planned load for a code (from the next not-yet-done session containing it) */
  E.currentLoad = function (st, plan, code) {
    var next = E.nextSession(st);
    for (var s = Math.min(next, TOTAL_SESSIONS); s <= TOTAL_SESSIONS; s++) {
      var rows = plan[s].rows;
      for (var i = 0; i < rows.length; i++) if (rows[i].code === code && !plan[s].deload) return rows[i].load;
    }
    return null;
  };

  /* ---------- merge two states (for cloud sync) ---------- */
  E.merge = function (a, b) {
    var out = E.newState();
    out.ts = Math.max(a.ts || 0, b.ts || 0);
    var keys = {};
    Object.keys(a.logs || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(b.logs || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      var x = (a.logs || {})[k], y = (b.logs || {})[k];
      out.logs[k] = !x ? y : !y ? x : ((y.ts || 0) > (x.ts || 0) ? y : x);
    });
    var sa = a.settings || {}, sb = b.settings || {};
    out.settings = (sb.ts || 0) > (sa.ts || 0) ? sb : sa;
    if (!out.settings.lib) out.settings.lib = {};
    if (!out.settings.ladderStart) out.settings.ladderStart = {};
    return out;
  };

  /* ---------- helpers ---------- */
  E.restSeconds = function (code) {
    var t = LIB[code].rest || "";
    var m = /rest\s+(\d+)\s*s/i.exec(t);
    return m ? +m[1] : 0;
  };
  E.estMinutes = function (rows) {
    var n = 0; rows.forEach(function (r) { n += r.sets; });
    return Math.round(n * 1.5);
  };
  E.fmtLoad = function (r) {
    if (r.travel) return "BW";
    if (r.ladder) return "Rung " + r.rung;
    return r.load + " lb";
  };
  E.ytUrl = function (v) {
    if (!v) return "";
    return /^https?:/.test(v) ? v : "https://www.youtube.com/watch?v=" + v;
  };
  E.searchUrl = function (name) { return "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " proper form"); };

  g.ES_ENGINE = E;
  if (typeof module !== "undefined" && module.exports) module.exports = E;
})(typeof window !== "undefined" ? window : globalThis);
