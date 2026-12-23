// ==UserScript==
// @name         STATURE Price & Route Advisor
// @namespace    makithegreat3o
// @version      14.2
// @description  Android-fit Trade Log, Exact UTC Profit, Self-Learning Daily Limits & Co-op Sync
// @author       makithegreat3o
// @include      *playstature.com*
// @updateURL    https://raw.githubusercontent.com/Vohn3o/stature-advisor/main/stature-advisor.user.js
// @downloadURL  https://raw.githubusercontent.com/Vohn3o/stature-advisor/main/stature-advisor.user.js
// @run-at       document-end
// @grant        GM_xmlhttpRequest
// @connect      api.jsonbin.io
// @connect      stature-coop-default-rtdb.asia-southeast1.firebasedatabase.app
// ==/UserScript==

(function() {
  'use strict';
  const _0xSIG = '\x42\x79\x20\x6d\x61\x6b\x69\x74\x68\x65\x67\x72\x65\x61\x74\x33\x6f';
  if (_0xSIG !== 'By makithegreat3o') return;
  if (document.getElementById('st-w')) return;

  const DAILY_CAP = 100;
  const R = [
    ['Greyhaven Textiles','Greyhaven','Saltmarsh Harbour',0],['Greyhaven Textiles','Greyhaven','Bellmere Spa',0],
    ['Refurbished Electronics','Greyhaven','Ironford',0],['Refurbished Electronics','Greyhaven','Kestrel Crossing',0],
    ['Smoked Fish','Saltmarsh Harbour','Bellmere Spa',0],['Smoked Fish','Saltmarsh Harbour','Greyhaven',0],
    ['Machine Parts','Ironford','Saltmarsh Harbour',0],['Machine Parts','Ironford','Greyhaven',0],
    ['Bellmere Wine','Bellmere Spa','Kestrel Crossing',0],['Bellmere Wine','Bellmere Spa','Greyhaven',0],
    ['Duty-free Tobacco','Kestrel Crossing','Ironford',0],['Duty-free Tobacco','Kestrel Crossing','Greyhaven',0],
    ['Unregistered Gun Parts','Ironford','Kestrel Crossing',1],['Unlicensed Pharmaceuticals','Kestrel Crossing','Greyhaven',1],
    ['Counterfeit Watches','Greyhaven','Bellmere Spa',1]
  ];
  const ITEMS = [...new Set(R.map(x => x[0]))];
  const ORIGIN_MAP = {
    'Greyhaven Textiles': 'Greyhaven',
    'Refurbished Electronics': 'Greyhaven',
    'Counterfeit Watches': 'Greyhaven',
    'Smoked Fish': 'Saltmarsh Harbour',
    'Machine Parts': 'Ironford',
    'Unregistered Gun Parts': 'Ironford',
    'Bellmere Wine': 'Bellmere Spa',
    'Duty-free Tobacco': 'Kestrel Crossing',
    'Unlicensed Pharmaceuticals': 'Kestrel Crossing'
  };
      const CITY_ITEMS = [
    ['Greyhaven', ['Greyhaven Textiles', 'Refurbished Electronics', 'Counterfeit Watches']],
    ['Saltmarsh Harbour', ['Smoked Fish']],
    ['Ironford', ['Machine Parts', 'Unregistered Gun Parts']],
    ['Bellmere Spa', ['Bellmere Wine']],
    ['Kestrel Crossing', ['Duty-free Tobacco', 'Unlicensed Pharmaceuticals']]
  ];
  const utcDay = () => new Date().toISOString().slice(0, 10);
  const fmtSpent = ms => { if (!ms || typeof ms !== 'number') return ''; const m = Math.max(1, Math.floor((Date.now() - ms) / 60000)); return m < 60 ? ' (' + m + 'm)' : ' (' + Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '') + ')'; };
      const ageTag = ms => { if (!ms || typeof ms !== 'number') return ''; const m = Math.floor((Date.now() - ms) / 60000); const pulse = (c, g) => ' <svg viewBox="0 0 16 16" width="11" height="11" style="vertical-align:-1.5px;margin-right:2px;filter:drop-shadow(0 0 3px ' + g + ');"><circle cx="8" cy="8" r="6" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-opacity="0.55"/><circle cx="8" cy="8" r="2.8" fill="' + c + '"/></svg>'; if (m <= 10) return pulse('#34d399', 'rgba(52,211,153,0.95)') + Math.max(1, m) + 'm'; if (m <= 30) return pulse('#fbbf24', 'rgba(251,191,36,0.95)') + m + 'm'; return pulse('#f87171', 'rgba(248,113,113,0.95)') + (m < 60 ? m + 'm' : Math.floor(m / 60) + 'h'); };
    const fmtLeft = end => { const s = Math.ceil((end - Date.now()) / 1000); if (s <= 0) return ''; const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sc = s % 60; if (d > 0) return d + 'd ' + h + 'h'; return (h ? h + 'h ' : '') + (m || h ? m + 'm ' : '') + sc + 's'; };
  const durMs = (d, h, m, s) => ((+(d || 0) * 86400) + (+(h || 0) * 3600) + (+(m || 0) * 60) + (+(s || 0))) * 1000;
  const parseAgo = s => {
    const m = s.match(/(\d{1,3})\s*(s|m|h|d)\w*\s*ago/i);
    return m ? Date.now() - (+m[1] * { s: 1000, m: 60000, h: 3600000, d: 86400000 }[m[2].toLowerCase()]) : (/just now/i.test(s) ? Date.now() : 0);
  };
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.style.cssText = c; if (x !== undefined) e.textContent = x; return e; };
    const getTxt = () => {
    const c = document.body.cloneNode(1);
    c.querySelector('#st-w')?.remove();
    c.querySelectorAll('div,p,span,li,td,th,h1,h2,h3,h4').forEach(n => n.append(' '));
    return c.textContent || '';
  };

        function loadDaily() {
    const today = utcDay();
    try {
      const d = JSON.parse(localStorage.getItem('dy66') || '{}');
            if (d.day === today) return { ver: 102, day: today, profit: +d.profit || 0, startLife: +d.startLife || 0, quota: d.quota || {}, seen: d.seen || {}, openLots: d.openLots || {} };
    } catch (_) {}
    return { ver: 102, day: today, profit: 0, startLife: 0, quota: {}, seen: {}, openLots: {} };
  }

  function saveDaily(d) {
    d.ver = 102;
    d.day = utcDay();
    const keys = Object.keys(d.seen);
    if (keys.length > 400) {
      const trimmed = {};
      keys.slice(-250).forEach(k => { trimmed[k] = 1; });
      d.seen = trimmed;
    }
    localStorage.setItem('dy66', JSON.stringify(d));
  }
    const BIN_ID = 'stature-coop';
  const MASTER_KEY = '';
    const BIN_URL = ['https:', '', 'stature-coop-default-rtdb.asia-southeast1.firebasedatabase.app', 'stature.json'].join('/');

  function getWho() {
    return localStorage.getItem('who66') || 'Maki';
  }

  function mergeCloudData(remote) {
    if (!remote || typeof remote !== 'object') return;
    const localSt = JSON.parse(localStorage.getItem('st66') || '{}');
    const localRt = JSON.parse(localStorage.getItem('rt66') || '{}');
    let changed = false;

    if (remote.st && typeof remote.st === 'object') {
      Object.keys(remote.st).forEach(city => {
        localSt[city] = localSt[city] || {};
        Object.keys(remote.st[city] || {}).forEach(item => {
          const rRec = remote.st[city][item];
          const lRec = localSt[city][item];
          if (rRec && (!lRec || (rRec.ts || 0) > (lRec.ts || 0))) {
            localSt[city][item] = rRec;
            changed = true;
          }
        });
      });
    }

    if (remote.rt && typeof remote.rt === 'object') {
      Object.keys(remote.rt).forEach(rk => {
        if (rk === '_open') return;
        const rRun = remote.rt[rk];
        const lRun = localRt[rk];
        const rTs = Math.max(rRun?.bms || 0, rRun?.sms || 0);
        const lTs = Math.max(lRun?.bms || 0, lRun?.sms || 0);
        if (rRun && (!lRun || rTs > lTs)) {
          localRt[rk] = rRun;
          changed = true;
        }
      });
    }

                if (Array.isArray(remote.feed)) {
     localStorage.setItem('feed66', JSON.stringify([...remote.feed.filter(x => /foxy/i.test(x?.who || '')).slice(0, 120), ...remote.feed.filter(x => !/foxy/i.test(x?.who || '')).slice(0, 120)].sort((a, b) => (b.ts || 0) - (a.ts || 0))));
                }
    if (Array.isArray(remote.chat)) {
      const ob = JSON.parse(localStorage.getItem('chatOutbox66') || '[]');
      const mergedChat = [...remote.chat];
      ob.forEach(mObj => { if (!mergedChat.some(c => c.id === mObj.id)) mergedChat.push(mObj); });
      localStorage.setItem('chat66', JSON.stringify(mergedChat.slice(-30)));
    }
          if (remote.status && typeof remote.status === 'object') { localStorage.setItem('status66', JSON.stringify(remote.status)); } if (remote.petPing && typeof remote.petPing === 'object' && remote.petPing.ts) { localStorage.setItem('petPing66', JSON.stringify(remote.petPing)); if (typeof checkCoopPet66 === 'function') checkCoopPet66(); }

    if (changed) {
      localStorage.setItem('st66', JSON.stringify(localSt));
      localStorage.setItem('rt66', JSON.stringify(localRt));
    }
  }

  let lastSyncMs = 0;
  function cloudSync(pushSummary) {
    if (!BIN_ID || BIN_ID.indexOf('PASTE_') === 0 || typeof GM_xmlhttpRequest !== 'function') return;
    const now = Date.now();
    if (!pushSummary && now - lastSyncMs < 25000) return;
    lastSyncMs = now;

    GM_xmlhttpRequest({
      method: 'GET',
             url: BIN_URL,
        onload: function (res) {
        try {
          const parsed = JSON.parse(res.responseText || '{}');
                    const rec = (parsed && parsed.record) ? parsed.record : (parsed || { st: {}, rt: {}, feed: [] });
            mergeCloudData(rec);

                    const outbox = JSON.parse(localStorage.getItem('chatOutbox66') || '[]');
          if (pushSummary || outbox.length) {
            const who = getWho();
            const mergedSt = JSON.parse(localStorage.getItem('st66') || '{}');
            const mergedRt = JSON.parse(localStorage.getItem('rt66') || '{}');
            delete mergedRt._open;
            const feed = Array.isArray(rec.feed) ? rec.feed : [];
            if (pushSummary && pushSummary !== '__STATUS__' && pushSummary !== '__CHAT__' && pushSummary !== '__POLL__') {
              feed.unshift({ who: who, msg: pushSummary, ts: now });
            }
            let chatArr = Array.isArray(rec.chat) ? rec.chat : [];
            if (outbox.length) {
              outbox.forEach(mObj => { if (!chatArr.some(c => c.id === mObj.id)) chatArr.push(mObj); });
              chatArr = chatArr.slice(-30);
            }
            localStorage.setItem('chat66', JSON.stringify(chatArr));
            const statusObj = (rec.status && typeof rec.status === 'object') ? rec.status : {};
            const myRole = /foxy/i.test(who) ? 'Foxysaur' : 'Makisaur';
            const myLoc = JSON.parse(localStorage.getItem('myLoc66') || 'null');
            if (myLoc) { myLoc.ts = now; statusObj[myRole] = myLoc; }

            GM_xmlhttpRequest({
              method: 'PUT',
              url: BIN_URL,
              headers: {
                'Content-Type': 'application/json',
              },
              data: JSON.stringify({
                st: mergedSt,
                rt: mergedRt,
                feed: [...feed.filter(x => /foxy/i.test(x?.who || '')).slice(0, 120), ...feed.filter(x => !/foxy/i.test(x?.who || '')).slice(0, 120)].sort((a, b) => (b.ts || 0) - (a.ts || 0)),

                  status: statusObj,
                                chat: chatArr,
                petPing: JSON.parse(localStorage.getItem('petOut66') || 'null') || rec.petPing || null
                            }),
                          onload: function(r) {
                if (r && r.status >= 200 && r.status < 300) {
                  localStorage.removeItem('chatOutbox66');
                  localStorage.removeItem('petOut66');
                } else {
                  console.error('[STATURE sync] PUT rejected:', r && r.status, r && r.responseText);
                }
              },
              onerror: function(e) {
                console.error('[STATURE sync] PUT network error:', e);
              }
            });
          }
                  } catch (err) {
            console.error('[STATURE sync] error:', err, 'HTTP:', res && res.status);
          }
      }
    });
  }

  function goPage(url, kw) {
    const a = [...document.querySelectorAll('a')].find(x => x.href && (x.href.includes(url) || (kw && new RegExp(kw, 'i').test(x.textContent))));
    location.href = a ? a.href : url;
  }
  function scanTimers(txt) {
    const tm = JSON.parse(localStorage.getItem('tm66') || '{}'), now = Date.now(), path = location.pathname;
    const scType = txt.match(/Out\s+(scavenging|hunting)/i);
    const sc = scType && txt.slice(scType.index, scType.index + 150).replace(/[·•]\s*\d+\s*h\b/gi, '').match(/(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s\s*)?left\b/i);
    if (sc && durMs(0, sc[1], sc[2], sc[3]) > 0) {
      const isH = scType[1].toLowerCase() === 'hunting';
      tm.scav = { lbl: '🧭 ' + (isH ? 'Hunting' : 'Scavenging'), end: now + durMs(0, sc[1], sc[2], sc[3]), act: 'COLLECT!', url: isH ? '/hunting' : '/scavenging', kw: isH ? 'Hunting' : 'Scavenging' };
    } else if (/SCAVENGING LEVEL|HUNTING LEVEL/i.test(txt)) {
      if (/Ready to collect|Claim loot|Collect loot/i.test(txt) && tm.scav) tm.scav.end = now;
      else if (!/left/i.test(txt)) delete tm.scav;
    }
            const workSec = txt.match(/Workbenches[\s\S]{0,600}/i)?.[0] || '';
        const cr = workSec.match(/in use[^\n\r]*[\n\r]+\s*([^\n\r]+?)\s*[\n\r]+\s*(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s\s*)?left\s*[·•]\s*\+[\d,]+\s*XP/i)
            || workSec.match(/([A-Za-z][A-Za-z\s×x'()-]{2,40}?)(?=\s*(?:\d+\s*[hms]\s*)+left)\s*(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s\s*)?left\s*[·•]\s*\+[\d,]+\s*XP/i);
    if (cr && durMs(0, cr[2], cr[3], cr[4]) > 0) {
      const cLbl = cr[1].replace(/^[\s\S]*?(?:level\s*\d+|in use|Workbenches)\s*/i, '').trim();
      tm.craft = { lbl: '🔨 ' + cLbl, end: now + durMs(0, cr[2], cr[3], cr[4]), act: 'FORGED!', url: path || '/workshop' };
      try { const dm = JSON.parse(localStorage.getItem('tm_dismiss') || '{}'); delete dm.craft; localStorage.setItem('tm_dismiss', JSON.stringify(dm)); } catch (_) {}
    } else if (/Workbenches|Crafting mas/i.test(txt) && !/\bleft\s*[·•]\s*\+[\d,]+\s*XP/i.test(workSec) && tm.craft) tm.craft.end = now;

    const petUrl = path.includes('pet') || path.includes('kennel') || path.includes('companion') ? path : '/pets';
    const pt = txt.match(/Train in\s*(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s)?/i);
    if (pt && durMs(0, pt[1], pt[2], pt[3]) > 0) {
      tm.pet = { lbl: '🐦 Pet Train', end: now + durMs(0, pt[1], pt[2], pt[3]), act: 'FEED!', url: petUrl, kw: 'Kennel|Pets|Companion' };
    } else if (/The kennel|Racing Pigeon|Rename or rehome/i.test(txt) && /Ready to train|Start training|Train\b/i.test(txt)) {
      tm.pet = { lbl: '🐦 Pet Train', end: now, act: 'TRAIN!', url: petUrl, kw: 'Kennel|Pets|Companion' };
    }

        const labSec = txt.match(/Lab benches[\s\S]{0,450}/i)?.[0] || '';
    const ch = labSec.match(/(\d+\s*[×x]\s*[^\n\r]+?)\s*(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s\s*)?left\s*[·•]\s*\+[\d,]+\s*XP/i);
    if (ch && durMs(0, ch[2], ch[3], ch[4]) > 0) tm.chem = { lbl: '⚗️ ' + ch[1].trim(), end: now + durMs(0, ch[2], ch[3], ch[4]), act: 'BREWED!', url: path || '/apothecary' };
    else if (/Lab benches|CHEMISTRY LEVEL/i.test(txt) && !/\bleft\s*[·•]\s*\+[\d,]+\s*XP/i.test(labSec) && tm.chem) tm.chem.end = now;

              // College / Learning course timer
    const passMatch = txt.match(/(?:passes|completes)\s+in\s*(?:(\d+)\s*d\s*)?(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s)?/i);
    const eduUrl = (path.includes('college') || path.includes('edu')) ? path : '/college';
    if (passMatch && durMs(passMatch[1], passMatch[2], passMatch[3], passMatch[4]) > 0) {
      const preTxt = txt.slice(Math.max(0, passMatch.index - 350), passMatch.index);
      const nameMatch = preTxt.match(/Current course[:\s]+(.+?)(?:\s+level\s*\d+|\s+Lv\.?\s*\d+|\n|$)/i);
      const prevEdu = JSON.parse(localStorage.getItem('edu66') || 'null');
      const cName = nameMatch ? nameMatch[1].trim() : (prevEdu?.name || 'Active Course');
      localStorage.setItem('edu66', JSON.stringify({ name: cName, end: now + durMs(passMatch[1], passMatch[2], passMatch[3], passMatch[4]), url: eduUrl }));
    }

    // Crew jobs ("Lying low" cooldown vs "Ready for a job")
    const crewUrl = (path.includes('crew') || path.includes('heist')) ? path : '/crew-jobs';
    const crewSeg = txt.match(/Lying low[\s\S]{0,90}?(?:in\s*)?(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s)?/i);
    if (crewSeg) {
      const remMs = durMs(0, crewSeg[1], crewSeg[2], crewSeg[3]);
      const prevCrew = JSON.parse(localStorage.getItem('crew66') || 'null');
      if (remMs > 0) {
        localStorage.setItem('crew66', JSON.stringify({ end: now + remMs, url: crewUrl }));
      } else if (!prevCrew || prevCrew.end <= now) {
        localStorage.setItem('crew66', JSON.stringify({ end: now + (120 * 60000), url: crewUrl }));
      }
    } else if (/Crew jobs/i.test(txt) && /Ready for a job/i.test(txt)) {
      localStorage.removeItem('crew66');
    }

      tm.sr = { lbl: '🏁 Street Race', end: now, act: 'RACE!', url: path.includes('rac') ? path : '/racing', kw: 'Street Racing|Racing' };

    localStorage.setItem('tm66', JSON.stringify(tm));
  }
    if (sessionStorage.getItem('stGoHeist66')) { let ht = 0; const hiv = setInterval(() => { const hb = [...document.querySelectorAll('button,a,[role="tab"]')].find(x => /^Heists$/i.test((x.textContent || '').trim())); if (hb) { sessionStorage.removeItem('stGoHeist66'); hb.click(); clearInterval(hiv); } else if (++ht > 80) { sessionStorage.removeItem('stGoHeist66'); clearInterval(hiv); } }, 30); } function scan() {
    const txt = getTxt(), db = JSON.parse(localStorage.getItem('st66') || '{}'), rt = JSON.parse(localStorage.getItem('rt66') || '{}'), dy = loadDaily(), now = Date.now();
    let held = JSON.parse(localStorage.getItem('sh66') || '[]'), hits = 0, logs = [];
    scanTimers(txt);

    const capMatch = txt.match(/CARGO HOLD[\s\n]*\d+\s*\/\s*(\d+)/i) || txt.match(/You have\s+\d+\s+units[\s\S]{0,120}?\b(\d{2,3})\s*\.\s*Buy only/i);
    if (capMatch && +capMatch[1] > 0) localStorage.setItem('cap66', capMatch[1]);

    const youHave = txt.match(/You have\s+(\d+)\s+units/i);
        if ((youHave && +youHave[1] === 0) || /CARGO HOLD\s*0\b/i.test(txt)) held = [];

                                      txt.split(/(?=(?:Bought|Sold|Customs seized|Robbers took)\s+\d+)/i).forEach((seg, idx) => {
      const normSeg = seg.replace(/\s+/g, ' ').trim();
      const m = normSeg.match(/^(Bought|Sold)\s+(\d+)\s*(?:[×xX]|[^\w\s])\s*(Greyhaven Textiles|Refurbished Electronics|Smoked Fish|Machine Parts|Bellmere Wine|Duty-free Tobacco|Unregistered Gun Parts|Unlicensed Pharmaceuticals|Counterfeit Watches)\s+in\s+(Greyhaven|Saltmarsh Harbour|Ironford|Bellmere Spa|Kestrel Crossing)[\s\S]{0,240}?£([\d,]+)/i);
      if (m) {
        hits++;
        const act = m[1].toLowerCase(), q = +m[2], it = m[3], ct = m[4].toLowerCase().replace(/\b\w/g, x => x.toUpperCase());
        const tot = +m[5].replace(/,/g, ''), u = q ? Math.round(tot / q) : 0, parsed = parseAgo(normSeg);
        const pMatch = normSeg.match(/profit\s*[:\s]*([+-]?)\s*£([\d,]+)/i);
        const expProfit = pMatch ? ((pMatch[1] === '-' ? -1 : 1) * +pMatch[2].replace(/,/g, '')) : null;
        if (u > 0) logs.push({ act, q, it, ct, u, tot, expProfit, ts: parsed || now, idx });
        return;
      }
      const sz = normSeg.match(/^(?:Customs seized|Robbers took)\s+(\d+)\s*(?:[×xX]|[^\w\s])\s*(Greyhaven Textiles|Refurbished Electronics|Smoked Fish|Machine Parts|Bellmere Wine|Duty-free Tobacco|Unregistered Gun Parts|Unlicensed Pharmaceuticals|Counterfeit Watches)[\s\S]{0,140}?lost\s*£([\d,]+)/i);
      if (sz) {
        hits++;
        const q = +sz[1], it = sz[2], tot = +sz[3].replace(/,/g, ''), parsed = parseAgo(normSeg);
              logs.push({ act: 'seized', verb: /^robber/i.test(normSeg) ? 'robbers took' : 'customs seized', q, it, ct: '', u: 0, tot, expProfit: null, ts: parsed || now, idx });
      }
    });

    if (logs.length) {
      const open = {};
      const utcStart = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate());
      let todayProfitCalc = 0;
      let hasTodayProfitRow = false;
      const isTradeLog = /Trade log/i.test(txt) || location.pathname.includes('trade');
            const seenPageCounts = {};
      const logTotals = {};

      [...logs].reverse().forEach(e => {
        if (e.act === 'bought') {
          open[e.it] = { ...e };
          if (e.ts >= utcStart && ORIGIN_MAP[e.it] === e.ct) {
            logTotals[e.it] = (logTotals[e.it] || 0) + e.q;
            const baseKey = 'B|' + e.it + '|' + e.q + '|' + e.tot;
            seenPageCounts[baseKey] = (seenPageCounts[baseKey] || 0) + 1;
            const rowKey = baseKey + '#' + seenPageCounts[baseKey];
            if (!dy.seen[rowKey]) {
              dy.seen[rowKey] = 1;
              const nextB = Math.min(DAILY_CAP, Math.max(dy.quota[e.it]?.b || 0, logTotals[e.it]));
               if (dy.seen['M|' + e.it + '|' + nextB]) return;
                dy.seen['M|' + e.it + '|' + nextB] = 1;
                            const shortBuy = e.it.replace(/^(?:Greyhaven|Counterfeit|Unregistered|Duty-free|Unlicensed)\s+/i, '');
              const bq = JSON.parse(localStorage.getItem('buyQueue66') || '[]');
              bq.push(getWho() + ' bought ' + e.q + 'x ' + shortBuy + ' (' + nextB + '/100)');
              localStorage.setItem('buyQueue66', JSON.stringify(bq.slice(-12)));
                      }

          }
        } else if (e.act === 'seized') {
                 const bc = open[e.it]?.ct || '', vb = e.verb || 'customs seized', sb = 'S|' + vb + '|' + e.it + '|' + e.q + '|' + e.tot, sk = sb + '#' + (seenPageCounts[sb] = (seenPageCounts[sb] || 0) + 1);
            if (open[e.it]) {
            open[e.it].q -= e.q;
            if (open[e.it].q <= 0) delete open[e.it];
          } if (e.ts >= utcStart && !dy.seen[sk]) { dy.seen[sk] = 1; localStorage.setItem('buyQueue66', JSON.stringify([...JSON.parse(localStorage.getItem('buyQueue66') || '[]'), getWho() + ' ' + vb + ' ' + e.q + 'x ' + e.it.replace(/^(?:Greyhaven|Counterfeit|Unregistered|Duty-free|Unlicensed)\s+/i, '') + ' ' + ((!bc || ORIGIN_MAP[e.it] === bc) ? '[MADE HERE]' : '[NOT MADE HERE: ' + bc + ']') + ' (-£' + e.tot.toLocaleString('en-GB') + ')'].slice(-12))); }
        } else if (e.act === 'sold') {
          const b = open[e.it];
          if (b) {
            const k = e.it + '|' + b.ct + '|' + e.ct;
            rt[k] = { b: b.u, s: e.u, bms: b.ts, sms: e.ts };
            b.q -= e.q;
            if (b.q <= 0) delete open[e.it];
          }
          if (e.ts >= utcStart) {
            hasTodayProfitRow = true;
            if (typeof e.expProfit === 'number' && !isNaN(e.expProfit)) {
              todayProfitCalc += e.expProfit;
            } else {
              const fallbackBuy = b?.u || rt._open?.[e.it + '|' + e.ct]?.b || Object.values(db).map(o => o?.[e.it]?.b || 0).find(v => v > 0) || e.u;
              todayProfitCalc += (e.tot - (e.q * fallbackBuy));
            }
          }
        }
      });

                  const lifeM = txt.match(/Trading profit\s*£([\d,]+)/i);
      const lifeProfit = lifeM ? +lifeM[1].replace(/,/g, '') : null;
      let visSeized = 0;
      logs.forEach(x => { if (x.act === 'seized' && x.ts >= utcStart) visSeized += x.tot; });
                  const soldToday = {};
      logs.forEach(x => { if (x.act === 'sold' && x.ts >= utcStart) soldToday[x.it] = (soldToday[x.it] || 0) + x.q; });
                  const allLogItems = new Set([...Object.keys(logTotals), ...Object.keys(soldToday)]);
      allLogItems.forEach(it => {
        if (dy.quota[it]?.src === 'market') return;
        const curB = (typeof dy.quota[it] === 'object' ? dy.quota[it].b : +dy.quota[it]) || 0;
        const calcB = Math.max(logTotals[it] || 0, soldToday[it] || 0);
        const nextB = Math.max(curB, Math.min(DAILY_CAP, calcB));
        dy.quota[it] = { city: ORIGIN_MAP[it] || '', b: nextB, left: Math.max(0, DAILY_CAP - nextB), ts: now, src: 'log' };
      });
      const cleanTxt = txt.replace(/City Daily 100-Limit[\s\S]*?Route Advisor v[\d.]+/i, '');
                    if (/Buy\s+Sell\s+Held/i.test(cleanTxt)) {
        ITEMS.forEach(ci => {
          const esc = ci.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const m1 = cleanTxt.match(new RegExp(esc + '[\\s\\S]{0,60}?MADE HERE[\\s\\S]{0,100}?(\\d+)\\s+left to buy today', 'i'));
          if (m1) {
            const nextB = Math.max(0, Math.min(DAILY_CAP, DAILY_CAP - (+m1[1])));
            dy.quota[ci] = { city: ORIGIN_MAP[ci] || '', b: nextB, left: Math.max(0, DAILY_CAP - nextB), ts: now, src: 'market' };
          }
        });
      }
      if (lifeProfit !== null) {
        if (!dy.startLife) dy.startLife = lifeProfit - Math.max(0, todayProfitCalc + visSeized);
        dy.profit = (lifeProfit - dy.startLife) - visSeized;
      } else if (isTradeLog && (hasTodayProfitRow || logs.some(x => x.ts < utcStart))) {
        dy.profit = Math.max(dy.profit || 0, todayProfitCalc);
      }
      rt._open = {};
      Object.values(open).forEach(b => { rt._open[b.it + '|' + b.ct] = { b: b.u, bms: b.ts }; });
      const zeroCargo = (youHave && +youHave[1] === 0) || /CARGO HOLD[\s\n]*0\s*\//i.test(txt);
      if (zeroCargo) {
        held = [];
      } else {
        const openVals = Object.values(open).filter(o => o.q > 0);
        held = openVals.map(o => ({ n: o.it, q: o.q, c: !!R.find(x => x[0] === o.it)?.[3] }));
      }
    }
        const isMarketPage = /(?:Greyhaven|Saltmarsh Harbour|Ironford|Bellmere Spa|Kestrel Crossing)\s+market/i.test(txt) || /left to buy today|Buyers here: bring some to sell/i.test(txt);
    if (isMarketPage) {
      const cm = txt.match(/(Greyhaven|Saltmarsh Harbour|Ironford|Bellmere Spa|Kestrel Crossing)(?:\s+market|\s+·|\s*\n)/i);
      let ct = cm?.[1] ? cm[1].toLowerCase().replace(/\b\w/g, x => x.toUpperCase()) : '';
      if (!ct) {
        const madeItem = ITEMS.find(nm => {
          const idx = txt.indexOf(nm);
          return idx !== -1 && /MADE HERE/i.test(txt.slice(idx, idx + 120));
        });
        if (madeItem) ct = ORIGIN_MAP[madeItem];
      }
      const mh = [];
      if (ct) db[ct] = db[ct] || {};

                  ITEMS.forEach(nm => {
                  const p = txt.indexOf(nm, Math.max(0, txt.search(/MADE HERE|WANTED HERE/i) - 60));
          if (p !== -1) {
          let endP = p + 360;
          ITEMS.forEach(other => {
            if (other !== nm) {
              const op = txt.indexOf(other, p + nm.length);
              if (op !== -1 && op < endP) endP = op;
            }
          });
          const ch = txt.slice(p, endP);
          const b = +(ch.match(/BUY[\s\S]{0,25}?£([\d,]+)/i)?.[1] || '0').replace(/,/g, '');
          const s = +(ch.match(/SELL[\s\S]{0,25}?£([\d,]+)/i)?.[1] || '0').replace(/,/g, '');
          const h = +(ch.match(/HELD[\s\S]{0,20}?(\d+)/i)?.[1] || 0);
                    const isMadeHere = /MADE HERE/i.test(ch);
          const leftMatch = isMadeHere ? ch.match(/(\d+)\s*left to buy today/i) : null;
          const maxedMatch = isMadeHere && /daily limit|limit reached|sold out|0\s*left|maxed/i.test(ch);

          if (ct && (b || s)) {
            hits++;
            const pr = db[ct][nm] || {};
            db[ct][nm] = { b: b || pr.b || 0, s: s || pr.s || 0, t: /price down/i.test(ch) ? 'd' : (/price up/i.test(ch) ? 'u' : (pr.t || '')), ts: now };
          }
                           if (leftMatch || maxedMatch) {
            const remToday = leftMatch ? +leftMatch[1] : 0;
            const prevB = dy.quota[nm]?.b || 0;
            const boughtToday = Math.max(0, Math.min(DAILY_CAP, DAILY_CAP - remToday));
                        if (boughtToday > prevB && dy.quota[nm]?.src === 'market' && !dy.seen['M|' + nm + '|' + boughtToday]) {
              dy.seen['M|' + nm + '|' + boughtToday] = 1;
              const deltaQ = boughtToday - prevB;
              const shortBuy = nm.replace(/^(?:Greyhaven|Counterfeit|Unregistered|Duty-free|Unlicensed)\s+/i, '');
              const bq = JSON.parse(localStorage.getItem('buyQueue66') || '[]');
              bq.push(getWho() + ' bought ' + deltaQ + 'x ' + shortBuy + ' (' + boughtToday + '/100)');
              localStorage.setItem('buyQueue66', JSON.stringify(bq.slice(-12)));
            }
            dy.quota[nm] = { city: ORIGIN_MAP[nm] || ct, b: boughtToday, left: Math.max(0, DAILY_CAP - boughtToday), ts: now, src: 'market' };
          }
          if (h > 0 && !mh.some(x => x.n === nm)) {
            mh.push({ n: nm, q: h, c: !!R.find(x => x[0] === nm)?.[3] });
          }
        }
      });
            if (mh.length) held = mh;
      else if ((youHave && +youHave[1] === 0) || /HELD[\s\S]{0,15}?\b0\b/i.test(txt)) held = [];
    }
    const cargoSec = txt.match(/Your cargo[\s\S]{0,300}/i);
    if (cargoSec) {
      const chList = [];
      ITEMS.forEach(nm => {
        const qm = cargoSec[0].match(new RegExp('(\\d+)\\s*[×x]\\s*' + nm, 'i')) || cargoSec[0].match(new RegExp(nm + '[\\s\\S]{0,40}?(\\d+)\\s*(?:units|held)', 'i'));
        if (qm && +qm[1] > 0) chList.push({ n: nm, q: +qm[1], c: !!R.find(x => x[0] === nm)?.[3] });
      });
      if (chList.length) held = chList;
    }
    if ((youHave && +youHave[1] === 0) || /Cargo\s*hold[^\d]{0,20}0\b/i.test(txt)) held = [];
    saveDaily(dy);
    localStorage.setItem('sh66', JSON.stringify(held)); localStorage.setItem('st66', JSON.stringify(db)); localStorage.setItem('rt66', JSON.stringify(rt)); updBtn();
               let locChanged = false;
    const prevLoc = JSON.parse(localStorage.getItem('myLoc66') || 'null');
    const mCity = ['Greyhaven','Saltmarsh Harbour','Ironford','Bellmere Spa','Kestrel Crossing'].find(ct => new RegExp(ct + '\\s+market', 'i').test(txt));
    const routeBarM = txt.match(/(?:Greyhaven|Saltmarsh Harbour|Ironford|Bellmere Spa|Kestrel Crossing)\s*(?:→|->|to)\s*(Greyhaven|Saltmarsh Harbour|Ironford|Bellmere Spa|Kestrel Crossing)[^\n]{0,60}/i);
    const trvM = txt.match(/(?:On the road[\s\S]{0,80}?(?:travelling|traveling)\s+to|You['’]re\s+(?:travelling|traveling)\s+to|(?:Travelling|Traveling|En route)\s+to)\s+(Greyhaven|Saltmarsh Harbour|Ironford|Bellmere Spa|Kestrel Crossing)(?:[\s\S]{0,90}?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s)?\s*(?:left|to go))?/i);
    const goM = txt.match(/(\d+)\s*m\s*(\d+)\s*s\s*to\s*go/i);
    const onTheRoad = /\bOn the road\b|\bto go\.\s*The page will update when you arrive\b/i.test(txt);
    if (routeBarM || trvM || onTheRoad) {
      const destCity = routeBarM ? routeBarM[1] : (trvM ? trvM[1] : (prevLoc?.city || 'Transit'));
      const remMs = goM ? durMs(0, 0, goM[1], goM[2]) : ((trvM && durMs(0, 0, trvM[2], trvM[3]) > 0) ? durMs(0, 0, trvM[2], trvM[3]) : 60 * 60000);
      const tripLine = routeBarM ? routeBarM[0] : (trvM ? trvM[0] : '');
      const vehType = /\b(?:rigid inflatable|speedboat|cabin cruiser|yacht|boat|by sea|sailing)\b/i.test(tripLine)
        ? 'boat'
        : (/\btrain\b/i.test(tripLine) ? 'train' : 'car');
      const nextLoc = { state: 'travel', city: destCity, veh: vehType, end: now + remMs, ts: now };
      if (!prevLoc || prevLoc.state !== 'travel' || prevLoc.city !== nextLoc.city || prevLoc.veh !== vehType) locChanged = true;
      localStorage.setItem('myLoc66', JSON.stringify(nextLoc));
    } else if (/\bHead home\b|left to buy today|MADE HERE|WANTED HERE/i.test(txt)) {
      const landedCity = mCity || prevLoc?.city || 'City';
      if (!prevLoc || prevLoc.state !== 'city' || prevLoc.city !== landedCity) {
        localStorage.setItem('myLoc66', JSON.stringify({ state: 'city', city: landedCity, end: 0, ts: now }));
        locChanged = true;
      }
    } else if (prevLoc && prevLoc.state === 'travel' && prevLoc.end <= now) {
      localStorage.setItem('myLoc66', JSON.stringify({ state: 'city', city: prevLoc.city, end: 0, ts: now }));
      locChanged = true;
    }

          const bqList = JSON.parse(localStorage.getItem('buyQueue66') || '[]');
    if (bqList.length) {
      localStorage.removeItem('buyQueue66');
      bqList.forEach((bMsg, idx) => {
        setTimeout(() => cloudSync(bMsg), idx * 1200);
      });
      return hits;
    }
          if (mCity) {
      const prevL = JSON.parse(localStorage.getItem('myLoc66') || 'null');
      if (!prevL || prevL.state !== 'city' || prevL.city !== mCity) {
        localStorage.setItem('myLoc66', JSON.stringify({ state: 'city', city: mCity, end: 0, ts: now }));
        locChanged = true;
      }
    }
    if (mCity && /left to buy today|MADE HERE|WANTED HERE/i.test(txt)) {
      const cItems = db[mCity] || {};
      const shortIt = s => s.replace(/^(?:Greyhaven|Refurbished|Counterfeit|Smoked|Machine|Unregistered|Bellmere|Duty-free|Unlicensed)\s+/i, '');
      const madeArr = (CITY_ITEMS.find(x => x[0] === mCity)?.[1]) || [];
      const wantArr = [...new Set(R.filter(x => x[2] === mCity).map(x => x[0]))];
      const madeNotes = madeArr.filter(it => cItems[it]?.b > 0).map(it => {
        const bStr = 'Buy £' + cItems[it].b.toLocaleString('en-GB');
        const sStr = cItems[it].s > 0 ? '/Sell £' + cItems[it].s.toLocaleString('en-GB') : '';
        return shortIt(it) + ' ' + bStr + sStr;
      });
      const wantNotes = wantArr.filter(it => cItems[it]?.s > 0).map(it => shortIt(it) + ' Sell £' + cItems[it].s.toLocaleString('en-GB'));
      const parts = [];
      if (madeNotes.length) parts.push('Made: ' + madeNotes.join(', '));
      if (wantNotes.length) parts.push('Wanted: ' + wantNotes.join(', '));
      const msg = getWho() + ' visited ' + mCity + (parts.length ? ' · ' + parts.join('\n') : '');
      const lastPush = JSON.parse(localStorage.getItem('lastPush66') || '{}');
      if (lastPush.msg !== msg || Date.now() - (lastPush.ts || 0) > 120000) {
        localStorage.setItem('lastPush66', JSON.stringify({ msg, ts: Date.now() }));
        cloudSync(msg);
      }
        } else if (locChanged) {
      cloudSync('__STATUS__');
    } else {
      cloudSync('');
    }
          return hits;
  }
  function mergeShareCode(raw) {
    const clean = raw.trim();
    if (!clean.startsWith('{')) return { ok: false, msg: 'Invalid code format.' };
    const parsed = JSON.parse(clean);
    const incDb = parsed.st66 && typeof parsed.st66 === 'object' ? parsed.st66 : parsed;
    const incRt = parsed.rt66 && typeof parsed.rt66 === 'object' ? parsed.rt66 : {};
    const incQuota = (parsed.dyDay === utcDay() && parsed.quota && typeof parsed.quota === 'object') ? parsed.quota : {};

    const db = JSON.parse(localStorage.getItem('st66') || '{}');
    const rt = JSON.parse(localStorage.getItem('rt66') || '{}');
    const dy = loadDaily();
    let mergedCities = 0, mergedRoutes = 0, mergedLimits = 0;

    Object.entries(incDb).forEach(([ct, items]) => {
      if (!items || typeof items !== 'object') return;
      db[ct] = db[ct] || {};
      Object.entries(items).forEach(([it, info]) => {
        if (!info || typeof info !== 'object') return;
        const cur = db[ct][it] || {};
        const incTs = info.ts || 0, curTs = cur.ts || 0;
        if (!cur.b && !cur.s) {
          db[ct][it] = info;
          mergedCities++;
        } else if (incTs >= curTs) {
          db[ct][it] = { b: info.b || cur.b || 0, s: info.s || cur.s || 0, t: info.t || cur.t || '', ts: incTs || curTs };
          mergedCities++;
        }
      });
    });

    Object.entries(incRt).forEach(([k, info]) => {
      if (k === '_open' || !info || typeof info !== 'object') return;
      const cur = rt[k] || {};
      const incLatest = Math.max(info.bms || 0, info.sms || 0);
      const curLatest = Math.max(cur.bms || 0, cur.sms || 0);
      if ((!cur.b && !cur.s) || incLatest >= curLatest) {
        rt[k] = info;
        mergedRoutes++;
      }
    });

    Object.entries(incQuota).forEach(([it, qInfo]) => {
      if (!qInfo || typeof qInfo !== 'object') return;
      const cur = dy.quota[it];
      if (!cur || (qInfo.ts || 0) >= (cur.ts || 0)) {
        dy.quota[it] = { city: ORIGIN_MAP[it] || qInfo.city, b: qInfo.b, left: qInfo.left, ts: qInfo.ts || Date.now() };
        mergedLimits++;
      }
    });

    saveDaily(dy);
    localStorage.setItem('st66', JSON.stringify(db));
    localStorage.setItem('rt66', JSON.stringify(rt));
    return { ok: true, msg: 'Merged ' + mergedCities + ' prices, ' + mergedRoutes + ' routes & ' + mergedLimits + ' limits!' };
  }

    const w = el('div', 'position:fixed;top:82px;right:10px;z-index:2147483647;font-family:sans-serif;font-size:12px;'); w.id = 'st-w';
    (() => { let c1 = 0, t1 = 0, c2 = 0, t2 = 0; w.addEventListener('click', e => { if (p.contains(e.target)) return; const n = Date.now(); c1 = n - t1 < 550 ? c1 + 1 : 1; t1 = n; if (c1 >= 3) { c1 = 0; p.style.display = 'none'; w.style.display = 'none'; } }); document.addEventListener('click', e => { if (!e.target.closest('#gundam66')) return; const n = Date.now(); c2 = n - t2 < 550 ? c2 + 1 : 1; t2 = n; if (c2 >= 3) { c2 = 0; w.style.display = 'block'; } }, true); })();
    const b = el('button', 'display:inline-flex;align-items:center;gap:25px;background:linear-gradient(135deg,rgba(15,23,42,0.46),rgba(30,27,75,0.42),rgba(14,116,144,0.38));background-size:250% 250%;animation:stFlow 8s ease infinite,stBtnBreathe 3.2s ease-in-out infinite;backdrop-filter:blur(6px);color:#7dd3fc;text-shadow:0 0 6px rgba(56,189,248,0.65);border:1.5px solid #38bdf8;padding:4px 9px;border-radius:16px;font-size:10.5px;font-weight:bold;letter-spacing:0.2px;cursor:pointer;');
  const setPillContent = (labelTxt, isRdy) => {
    const ringClr = isRdy ? '#fbbf24' : '#38bdf8';
    const glowClr = isRdy ? 'rgba(251,191,36,0.9)' : 'rgba(56,189,248,0.9)';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" style="flex-shrink:0;overflow:visible;filter:drop-shadow(0 0 4px ' + glowClr + ');"><circle cx="12" cy="12" r="9.5" fill="rgba(15,23,42,0.6)" stroke="' + ringClr + '" stroke-width="2"/><polygon points="15.8,8.2 13.4,13.4 8.2,15.8 10.6,10.6" fill="#fbbf24" stroke="#fef08a" stroke-width="0.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.4" fill="#c084fc"/></svg><span>' + labelTxt + '</span>';
  };
  setPillContent('Advisor', false);
      const bgStyle = document.createElement('style');
      bgStyle.textContent = '@keyframes stBtnBreathe{0%,100%{box-shadow:0 0 4px rgba(56,189,248,0.22),inset 0 0 3px rgba(192,132,252,0.12)}50%{box-shadow:0 0 8px rgba(56,189,248,0.42),inset 0 0 6px rgba(192,132,252,0.24)}}@keyframes stBtnBreatheRdy{0%,100%{box-shadow:0 0 4px rgba(251,191,36,0.25),inset 0 0 3px rgba(245,158,11,0.14)}50%{box-shadow:0 0 9px rgba(251,191,36,0.48),inset 0 0 6px rgba(245,158,11,0.26)}}@keyframes stFlow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}@keyframes stGridUp{0%{background-position:0 0}100%{background-position:0 -48px}}@keyframes stRise{0%{transform:translateY(320px);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(-60px);opacity:0}}@keyframes stCatPatrol{0%{left:6px;transform:scaleX(1) translateY(0)}18%{left:95px;transform:scaleX(1) translateY(0)}24%{left:128px;transform:scaleX(1) translateY(-14px)}30%{left:162px;transform:scaleX(1) translateY(0)}44%{left:250px;transform:scaleX(1) translateY(0)}47%{left:222px;transform:scaleX(1) translateY(-3px) rotate(-10deg)}50%{left:226px;transform:scaleX(1) translateY(0) rotate(6deg)}53%{left:222px;transform:scaleX(1) translateY(-3px) rotate(-10deg)}56%{left:224px;transform:scaleX(1) translateY(0) rotate(0deg)}60%{left:224px;transform:scaleX(-1) translateY(0)}76%{left:155px;transform:scaleX(-1) translateY(0)}82%{left:120px;transform:scaleX(-1) translateY(-13px)}88%{left:86px;transform:scaleX(-1) translateY(0)}97%{left:6px;transform:scaleX(-1) translateY(0)}100%{left:6px;transform:scaleX(1) translateY(0)}}@keyframes stCatStep{0%,100%{transform:translateY(0px)}50%{transform:translateY(-1.5px)}}@keyframes stLegA{0%,100%{transform:rotate(-26deg)}50%{transform:rotate(26deg)}}@keyframes stLegB{0%,100%{transform:rotate(26deg)}50%{transform:rotate(-26deg)}}@keyframes stTailWag{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(16deg)}}@keyframes stScratchSpark{0%,45%,58%,100%{opacity:0;transform:scale(0.5)}48%,54%{opacity:1;transform:scale(1.25)}}@keyframes stPostShake{0%,45%,58%,100%{transform:rotate(0deg)}48%,54%{transform:rotate(6deg)}51%{transform:rotate(-5deg)}}@keyframes stOrbHop{0%,19%{left:134px;transform:translateY(0) rotate(0deg)}24%{left:160px;transform:translateY(-10px) rotate(150deg)}31%,74%{left:170px;transform:translateY(0) rotate(230deg)}80%{left:144px;transform:translateY(-10px) rotate(80deg)}86%,100%{left:134px;transform:translateY(0) rotate(0deg)}}';
          bgStyle.textContent += '@keyframes stBtnBreathe{0%,100%{box-shadow:none;transform:scale(1)}50%{box-shadow:none;transform:scale(1.03)}}@keyframes stBtnBreatheRdy{0%,100%{box-shadow:none;transform:scale(1)}50%{box-shadow:none;transform:scale(1.04)}}@keyframes stCarSweep{0%{left:-38%}50%{left:102%}100%{left:-38%}}@keyframes stSonarL{0%{opacity:0.95;transform:translateX(0) scale(0.92)}100%{opacity:0;transform:translateX(-11px) scale(1.18)}}@keyframes stSonarR{0%{opacity:0.95;transform:translateX(0) scale(0.92)}100%{opacity:0;transform:translateX(11px) scale(1.18)}}';
          bgStyle.textContent += '@keyframes stChickRun{0%{left:248px;transform:scaleX(-1) translateY(0) rotate(0deg)}15%{left:175px;transform:scaleX(-1) translateY(0) rotate(-6deg)}21%{left:140px;transform:scaleX(-1) translateY(-16px) rotate(14deg)}28%{left:105px;transform:scaleX(-1) translateY(0) rotate(-4deg)}42%{left:14px;transform:scaleX(-1) translateY(0) rotate(0deg)}46%{left:14px;transform:scaleX(-1) translateY(2px) rotate(-24deg)}49%{left:14px;transform:scaleX(-1) translateY(0) rotate(8deg)}52%{left:14px;transform:scaleX(-1) translateY(2px) rotate(-24deg)}56%{left:18px;transform:scaleX(1) translateY(0) rotate(0deg)}74%{left:110px;transform:scaleX(1) translateY(0) rotate(6deg)}80%{left:146px;transform:scaleX(1) translateY(-15px) rotate(-14deg)}86%{left:180px;transform:scaleX(1) translateY(0) rotate(4deg)}96%{left:248px;transform:scaleX(1) translateY(0) rotate(0deg)}100%{left:248px;transform:scaleX(-1) translateY(0) rotate(0deg)}}@keyframes stChickWing{0%,100%{transform:rotate(-18deg)}50%{transform:rotate(28deg)}}@keyframes stChickLegA{0%,100%{transform:rotate(-34deg)}50%{transform:rotate(34deg)}}@keyframes stChickLegB{0%,100%{transform:rotate(34deg)}50%{transform:rotate(-34deg)}}';
    document.head.appendChild(bgStyle);

  const p = el('div', 'display:none;position:relative;background:linear-gradient(135deg,rgba(15,23,42,0.78),rgba(14,116,144,0.62),rgba(30,27,75,0.76),rgba(161,98,7,0.55));background-size:350% 350%;animation:stFlow 9s ease infinite;backdrop-filter:blur(6px);color:#f3f4f6;border:1px solid rgba(251,191,36,0.65);box-shadow:0 0 14px rgba(56,189,248,0.22);padding:10px;border-radius:8px;margin-top:6px;width:315px;max-height:50vh;overflow-y:auto;');
      const sm = el('div', 'display:none;margin-bottom:6px;'), sa = el('div', 'position:sticky;top:0px;z-index:10;margin-bottom:6px;'), st = el('div', 'margin-bottom:6px;'), sq = el('div', 'margin-bottom:6px;'), so = el('div', 'font-size:11px;margin-bottom:8px;'), br = el('div', 'display:flex;gap:5px;');
    const srb = Object.assign(el('button', 'flex:1;display:inline-flex;align-items:center;justify-content:center;gap:5px;background:#e11d48;color:#fff;border:none;border-radius:4px;padding:6px;font-weight:bold;'), { innerHTML: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M2 10c3-3 7-3 10 0 3-3 7-3 10 0v3c0 3-3 5-6 5-2 0-3.2-1-4-2.5-.8 1.5-2 2.5-4 2.5-3 0-6-2-6-5v-3z"/><circle cx="7.5" cy="12.5" r="1.5" fill="#fff"/><circle cx="16.5" cy="12.5" r="1.5" fill="#fff"/></svg><span>Heist</span>' });
    const sr = Object.assign(el('button', 'flex:1;display:inline-flex;align-items:center;justify-content:center;gap:5px;background:#059669;color:#fff;border:none;border-radius:4px;padding:6px;font-weight:bold;'), { innerHTML: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="3" x2="12" y2="12"/></svg><span>Scan</span>' });
    const se = Object.assign(el('button', 'flex:1;display:inline-flex;align-items:center;justify-content:center;gap:5px;background:#2563eb;color:#fff;border:none;border-radius:4px;padding:6px;font-weight:bold;'), { innerHTML: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg><span>Share</span>' });
     const sc = Object.assign(el('button', 'flex:1;display:inline-flex;align-items:center;justify-content:center;gap:5px;background:#374151;color:#fff;border:none;border-radius:4px;padding:6px;font-weight:bold;'), { innerHTML: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span>Clear</span>' });
    const flareWrap = el('div', 'position:sticky;top:0;left:0;width:100%;height:0;pointer-events:none;z-index:2;overflow:visible;');
  flareWrap.append(el('div', 'position:absolute;top:-10px;left:-10px;width:335px;height:400px;background-image:linear-gradient(rgba(56,189,248,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(251,191,36,0.05) 1px,transparent 1px);background-size:24px 24px;animation:stGridUp 2.8s linear infinite;'));
  [
    ['12%', '2px', '42px', 'linear-gradient(to top,transparent,#38bdf8,#fff)', '3.2s', '0s'],
    ['28%', '1.5px', '55px', 'linear-gradient(to top,transparent,#fbbf24,#fef08a)', '4.1s', '1.1s'],
    ['47%', '2px', '38px', 'linear-gradient(to top,transparent,#34d399,#a7f3d0)', '2.9s', '0.5s'],
    ['64%', '1.5px', '60px', 'linear-gradient(to top,transparent,#38bdf8,#bae6fd)', '4.5s', '2.0s'],
    ['81%', '2px', '45px', 'linear-gradient(to top,transparent,#fbbf24,#fff)', '3.5s', '0.8s'],
    ['92%', '1.5px', '35px', 'linear-gradient(to top,transparent,#c084fc,#f3e8ff)', '3.8s', '1.7s']
  ].forEach(([left, wPx, hPx, grad, dur, del]) => {
    flareWrap.append(el('div', 'position:absolute;top:0;left:' + left + ';width:' + wPx + ';height:' + hPx + ';background:' + grad + ';border-radius:2px;box-shadow:0 0 6px rgba(56,189,248,0.5);animation:stRise ' + dur + ' linear ' + del + ' infinite;'));
  });
  p.prepend(flareWrap);
  br.append(srb, sr, se, sc); p.append(sm, sa, st, sq, so, br); w.append(b, p); document.body.appendChild(w);

    let lastSeenChatTs66 = +(localStorage.getItem('stLastChatTs66') || 0), hasUnreadChat66 = false, trvMuted66 = localStorage.getItem('trvMute66') === '1', trvAlarmDone66 = localStorage.getItem('trvAlarmDone66') || '', trvTmr66 = null, trvTmrId66 = ''; const buzzChat66 = () => { try { if (navigator.vibrate) navigator.vibrate([80, 50, 80]); } catch {} }; const unlockAudio66 = () => { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch {} try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; const ctx = window._stAc66 || (window._stAc66 = new AC()); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch { return null; } }; const setBgHold66 = (on) => { try { let a = window._stBgAud66; if (!a) { a = window._stBgAud66 = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'); a.loop = true; a.volume = 0.01; } if (on && !trvMuted66) { if (a.paused) a.play().catch(() => {}); } else if (!a.paused) a.pause(); } catch {} }; const playArrivalAlarm66 = (force, city) => { if (!force && trvMuted66) return; setBgHold66(false); try { if (navigator.vibrate) navigator.vibrate([300, 100, 300, 100, 400]); } catch {} try { if ('Notification' in window && Notification.permission === 'granted') new Notification('STATURE: Arrived!', { body: 'You arrived in ' + (city || 'your destination') + '!', tag: 'st-arrival-66', renotify: true, vibrate: [300, 100, 300, 100, 400] }); } catch {} const ctx = unlockAudio66(); if (!ctx) return; ctx.resume().then(() => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { try { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, ctx.currentTime + i * 0.11); g.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.11); g.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + i * 0.11 + 0.02); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.11 + 0.38); o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + i * 0.11); o.stop(ctx.currentTime + i * 0.11 + 0.4); } catch {} }); }); }; const checkArrival66 = () => { const loc = JSON.parse(localStorage.getItem('myLoc66') || 'null'); if (!loc || loc.state !== 'travel' || !loc.end) { setBgHold66(false); return; } const leftMs = loc.end - Date.now(), tripId = loc.city + '|' + loc.end; if (leftMs > 0) { setBgHold66(true); if (trvTmrId66 !== tripId) { trvTmrId66 = tripId; clearTimeout(trvTmr66); trvTmr66 = setTimeout(checkArrival66, leftMs + 50); } return; } setBgHold66(false); if (trvAlarmDone66 !== tripId) { trvAlarmDone66 = tripId; localStorage.setItem('trvAlarmDone66', tripId); playArrivalAlarm66(false, loc.city); } }; document.addEventListener('touchstart', unlockAudio66, { passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkArrival66(); });
    function updBtn() {
          const rdy = Object.values(JSON.parse(localStorage.getItem('tm66') || '{}')).filter(x => x && x.end <= Date.now()).length;
          setPillContent(rdy ? rdy + ' PING!' : 'Advisor', !!rdy);
    b.style.borderColor = rdy ? '#fbbf24' : '#38bdf8';
                if (hasUnreadChat66) { b.style.overflow = 'hidden'; b.insertAdjacentHTML('beforeend', '<span style="position:absolute;inset:0;border-radius:999px;overflow:hidden;pointer-events:none;"><span style="position:absolute;top:0;bottom:0;width:38%;background:linear-gradient(90deg,transparent,rgba(236,72,153,0.45),rgba(56,189,248,0.45),transparent);animation:stCarSweep 2.4s ease-in-out infinite;"></span></span><span style="display:inline-flex;align-items:center;gap:4px;margin-left:5px;padding:1.5px 7px;border-radius:999px;background:linear-gradient(90deg,#0284c7,#c084fc,#ec4899);color:#fff;font-size:9.5px;font-weight:900;letter-spacing:0.5px;"><svg viewBox="0 0 24 24" width="11" height="11"><path d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" fill="rgba(15,23,42,0.75)" stroke="#e0f2fe" stroke-width="2"/><circle cx="8.5" cy="11.5" r="1.2" fill="#38bdf8"/><circle cx="12" cy="11.5" r="1.2" fill="#c084fc"/><circle cx="15.5" cy="11.5" r="1.2" fill="#f472b6"/></svg><span>CIPHER</span></span>'); b.style.borderColor = '#f472b6'; b.style.color = '#fbcfe8'; b.style.boxShadow = 'none'; b.style.animation = 'stFlow 4s ease infinite,stBtnBreatheRdy 1.6s ease-in-out infinite'; return; }
          b.style.color = rdy ? '#fde047' : '#7dd3fc';
    b.style.textShadow = rdy ? '0 0 7px rgba(251,191,36,0.85)' : '0 0 6px rgba(56,189,248,0.65)';
    b.style.animation = rdy
      ? 'stFlow 8s ease infinite,stBtnBreatheRdy 2.6s ease-in-out infinite'
      : 'stFlow 8s ease infinite,stBtnBreathe 3.2s ease-in-out infinite';
  }

    srb.onclick = () => { const b = [...document.querySelectorAll('button,a,[role="tab"]')].find(x => /^Heists$/i.test((x.textContent || '').trim())); if (b) return b.click(); sessionStorage.setItem('stGoHeist66', '1'); goPage('/index.php?page=factions&id=15&section=heists', 'Organisation'); let t = 0; const iv = setInterval(() => { const hb = [...document.querySelectorAll('button,a,[role="tab"]')].find(x => /^Heists$/i.test((x.textContent || '').trim())); if (hb) { sessionStorage.removeItem('stGoHeist66'); hb.click(); clearInterval(iv); } else if (++t > 40) clearInterval(iv); }, 50); };
    b.onclick = () => { p.style.display = p.style.display === 'none' ? 'block' : 'none'; if (p.style.display === 'block') { render(); p.scrollTop = 0; } };
  sr.onclick = () => { render(); p.scrollTop = 0; };
  const _origBClick66 = b.onclick; b.onclick = () => { _origBClick66(); if (p.style.display === 'block' && hasUnreadChat66) { hasUnreadChat66 = false; lastSeenChatTs66 = Date.now(); localStorage.setItem('stLastChatTs66', String(lastSeenChatTs66)); updBtn(); setTimeout(() => { p.scrollTop = p.scrollHeight; }, 90); } };

  let arm = 0;
  sc.onclick = () => {
        if (!arm) { arm = 1; sc.textContent = 'Sure?'; sc.style.background = '#dc2626'; setTimeout(() => { arm = 0; sc.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span>Clear</span>'; sc.style.background = '#374151'; }, 3000); return; }
    arm = 0; sc.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span>Clear</span>'; sc.style.background = '#374151';
      localStorage.removeItem('st66'); localStorage.removeItem('sh66'); localStorage.removeItem('tm66'); localStorage.removeItem('rt66'); localStorage.removeItem('dy66'); localStorage.removeItem('cap66');
    render();
  };

  function openShareDrawer() {
    if (sm.style.display === 'block') { sm.style.display = 'none'; return; }
    sm.style.display = 'block';
    p.scrollTop = 0;
    sm.replaceChildren();
    const box = el('div', 'background:#1e293b;border:1px solid #3b82f6;padding:7px;border-radius:6px;font-size:10.5px;');
    box.append(el('div', 'font-weight:bold;color:#60a5fa;margin-bottom:4px;', '🤝 2-Player Share & Smart Merge'));

    const dyNow = loadDaily();
    const exportPayload = JSON.stringify({
      st66: JSON.parse(localStorage.getItem('st66') || '{}'),
      rt66: JSON.parse(localStorage.getItem('rt66') || '{}'),
      dyDay: dyNow.day,
      quota: dyNow.quota
    });

    const outArea = document.createElement('textarea');
    outArea.readOnly = true;
    outArea.value = exportPayload;
    outArea.style.cssText = 'width:100%;height:42px;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:4px;padding:4px;font-size:10px;box-sizing:border-box;margin-bottom:4px;';

    const copyBtn = el('button', 'width:100%;background:#1d4ed8;color:#fff;border:none;border-radius:4px;padding:5px;font-weight:bold;margin-bottom:7px;cursor:pointer;', '📋 Copy My Code (Prices + City Limits)');
    copyBtn.onclick = () => {
      outArea.select();
      navigator.clipboard?.writeText(exportPayload).catch(() => document.execCommand('copy'));
      copyBtn.textContent = '✅ Copied! Send to teammate';
      setTimeout(() => { copyBtn.textContent = '📋 Copy My Code (Prices + City Limits)'; }, 2000);
    };

    const inArea = document.createElement('textarea');
    inArea.placeholder = 'Paste teammate Share code here...';
    inArea.style.cssText = 'width:100%;height:46px;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:4px;padding:4px;font-size:10px;box-sizing:border-box;margin-bottom:4px;';

    const statusLine = el('div', 'font-size:10px;color:#94a3b8;margin-bottom:4px;', '');
    const mergeRow = el('div', 'display:flex;gap:5px;');
    const mergeBtn = el('button', 'flex:2;background:#059669;color:#fff;border:none;border-radius:4px;padding:5px;font-weight:bold;cursor:pointer;', '🔀 Merge Code');
    const closeBtn = el('button', 'flex:1;background:#374151;color:#fff;border:none;border-radius:4px;padding:5px;font-weight:bold;cursor:pointer;', 'Close');

    mergeBtn.onclick = () => {
      try {
        const res = mergeShareCode(inArea.value);
        statusLine.style.color = res.ok ? '#34d399' : '#f87171';
        statusLine.textContent = res.msg;
        if (res.ok) { inArea.value = ''; render(); }
      } catch (_) {
        statusLine.style.color = '#f87171';
        statusLine.textContent = 'Could not read code — check paste.';
      }
    };
    closeBtn.onclick = () => { sm.style.display = 'none'; };

    mergeRow.append(mergeBtn, closeBtn);
    box.append(outArea, copyBtn, inArea, statusLine, mergeRow);
    sm.appendChild(box);
  }
  se.onclick = openShareDrawer;
      const roadEl = (c, m) => !c ? Object.assign(el('div', 'font-size:10px;color:#34d399;font-weight:bold;'), { innerHTML: m >= 70000 ? '<svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(251,191,36,0.9));"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" fill="rgba(251,191,36,0.3)" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"/></svg>Express (£400) or <svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(52,211,153,0.9));"><path d="M5 20L9 4h6l4 16" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2" stroke-linejoin="round"/><line x1="12" y1="6" x2="12" y2="9" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="12" x2="12" y2="15" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="18" x2="12" y2="20" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/></svg>Main (Free)' : '<svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(52,211,153,0.9));"><path d="M5 20L9 4h6l4 16" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2" stroke-linejoin="round"/><line x1="12" y1="6" x2="12" y2="9" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="12" x2="12" y2="15" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="18" x2="12" y2="20" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/></svg>Main road (Free)' }) : Object.assign(el('div', 'font-size:10px;color:' + (m >= 70000 ? '#fbbf24' : '#f87171') + ';font-weight:bold;'), { innerHTML: m >= 70000 ? '<svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(56,189,248,0.95));"><rect x="4" y="4" width="16" height="16" rx="3" fill="rgba(56,189,248,0.22)" stroke="#fbbf24" stroke-width="2"/><circle cx="9" cy="9" r="1.5" fill="#7dd3fc"/><circle cx="15" cy="9" r="1.5" fill="#7dd3fc"/><circle cx="12" cy="12" r="1.5" fill="#fde047"/><circle cx="9" cy="15" r="1.5" fill="#7dd3fc"/><circle cx="15" cy="15" r="1.5" fill="#7dd3fc"/></svg>Express (£400) (Protects £' + m.toLocaleString() + '!)' : '<svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(248,113,113,0.9));"><polygon points="12 3 6 11 10 11 5 17 19 17 14 11 18 11 12 3" fill="rgba(248,113,113,0.26)" stroke="#f87171" stroke-width="1.8" stroke-linejoin="round"/><line x1="12" y1="17" x2="12" y2="21" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/></svg>Back roads (Free)' });

  const getRouteDf = (db, rt, it, fr, to) => {
    const rec = rt[it + '|' + fr + '|' + to] || {}, op = rt._open?.[it + '|' + fr] || {};
    const buy = op.b || rec.b || db[fr]?.[it]?.b || 0, sell = rec.s || db[to]?.[it]?.s || 0;
    return (buy > 0 && sell > 0) ? (sell - buy) : 0;
  };

  const bestMarginForItem = (db, rt, it) => {
    let best = 0;
    R.filter(x => x[0] === it).forEach(([, fr, to]) => {
      const df = getRouteDf(db, rt, it, fr, to);
      if (df > best) best = df;
    });
    return best;
  };

  const bestFillerFromCity = (db, rt, dy, fr, excludeIt) => {
    let best = null;
    R.filter(x => x[1] === fr && x[0] !== excludeIt).forEach(([it2, , to2]) => {
      const q2 = dy.quota[it2];
      const rem2 = q2 ? q2.left : DAILY_CAP;
      if (rem2 <= 0) return;
      const df2 = getRouteDf(db, rt, it2, fr, to2);
      if (df2 > (!best ? 0 : best.df)) best = { it: it2, to: to2, df: df2, rem: rem2 };
    });
    return best;
  };

  const bestReturnFromCity = (db, rt, dy, destCity) => {
    let best = null;
    R.filter(x => x[1] === destCity).forEach(([it2, , to2]) => {
      const q2 = dy.quota[it2];
      const rem2 = q2 ? q2.left : DAILY_CAP;
      if (rem2 <= 0) return;
      const df2 = getRouteDf(db, rt, it2, destCity, to2);
      if (df2 > (!best ? 0 : best.df)) best = { it: it2, to: to2, df: df2 };
    });
    return best;
  };

  const bestSell = (db, rt, it) => {
    let b = null;
    Object.entries(db).forEach(([ct, o]) => { const s = o?.[it]?.s || 0; if (s > 0 && (!b || s > b.s)) b = { ct, s }; });
    Object.entries(rt).forEach(([k, v]) => { const [i, , to] = k.split('|'); if (i === it && (v?.s || 0) > (b?.s || 0)) b = { ct: to, s: v.s }; });
          if (b) return ' · <svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(251,191,36,0.9));"><path d="M6 4h12v4a6 6 0 0 1-12 0V4z" fill="rgba(251,191,36,0.28)" stroke="#fbbf24" stroke-width="2"/><path d="M6 6H3v1.5A3.5 3.5 0 0 0 6.5 11M18 6h3v1.5A3.5 3.5 0 0 1 17.5 11M12 14v4M8 20h8" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round"/></svg>BestSell: ' + b.ct + ' (£' + b.s + '/ea)';
      const dests = [...new Set(R.filter(x => x[0] === it).map(x => x[2]))];
      return dests.length ? ' · <svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(244,114,182,0.9));"><path d="M12.6 3H5a2 2 0 0 0-2 2v7.6a2 2 0 0 0 .59 1.41l7.4 7.4a2 2 0 0 0 2.82 0l7.6-7.6a2 2 0 0 0 0-2.82l-7.4-7.4A2 2 0 0 0 12.6 3z" fill="rgba(244,114,182,0.26)" stroke="#f472b6" stroke-width="2" stroke-linejoin="round"/><circle cx="7.5" cy="7.5" r="1.5" fill="#fde047"/></svg>Sell at: ' + dests.join(' / ') : '';
  };

  function render() {
    const hits = scan(), txt = getTxt(), m = +(txt.match(/(?:Wallet|wallet)[\s\n:]*£([\d,]+)/)?.[1] || '0').replace(/,/g, '');
    const held = JSON.parse(localStorage.getItem('sh66') || '[]'), db = JSON.parse(localStorage.getItem('st66') || '{}'), rt = JSON.parse(localStorage.getItem('rt66') || '{}'), dy = loadDaily();
    const cargoCap = +(localStorage.getItem('cap66') || '75');
          const divLine = 'border-top:1px solid rgba(255,255,255,0.14);padding-top:4px;margin-top:4px;';

    sa.replaceChildren();
          const box = el('div', 'background:linear-gradient(90deg,rgba(250,204,21,0.36) 0%,rgba(244,114,182,0.32) 55%,rgba(236,72,153,0.38) 100%),#1e1b2e;box-shadow:0 6px 16px rgba(15,23,42,0.75);border:1px solid rgba(251,191,36,0.60);padding:6px;border-radius:6px;font-size:11px;');
      const top = el('div', 'display:flex;justify-content:space-between;');
          const walSpan = el('span'); walSpan.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" style="vertical-align:-2.5px;margin-right:3px;filter:drop-shadow(0 0 3px rgba(251,191,36,0.9));"><path d="M9 3h6l-1.5 3.5h-3L9 3z" fill="rgba(251,191,36,0.35)" stroke="#fbbf24" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 7.5C5.5 9.5 4.5 13 5 16.5 5.4 19.2 8 21 12 21s6.6-1.8 7-4.5c.5-3.5-.5-7-3.5-9h-7z" fill="rgba(251,191,36,0.24)" stroke="#fbbf24" stroke-width="1.8" stroke-linejoin="round"/><path d="M13.8 11.8a2 2 0 0 0-3.6 0c0 1.8 3.6 1.3 3.6 3.2a2 2 0 0 1-3.6 0M12 9.8v7.2" fill="none" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/></svg>Wallet (Cap:' + cargoCap + ' · Hits:' + hits + ')'; top.append(walSpan, el('b', 'color:' + (m >= 70000 ? '#fbbf24' : '#34d399') + ';', '£' + m.toLocaleString()));
      const dpRow = el('div', 'display:flex;justify-content:space-between;font-size:10.5px;' + divLine);
    const dpCol = dy.profit >= 0 ? '#34d399' : '#f87171';
    const dpSign = dy.profit >= 0 ? '+' : '-';
          const dpSpan = el('span', 'color:#e2e8f0;'); dpSpan.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" style="vertical-align:-2.5px;margin-right:3px;filter:drop-shadow(0 0 3px ' + (dy.profit >= 0 ? 'rgba(52,211,153,0.9)' : 'rgba(248,113,113,0.9)') + ');"><polyline points="3 17 9 11 13 15 21 7" fill="none" stroke="' + dpCol + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="15 7 21 7 21 13" fill="none" stroke="' + dpCol + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Today (' + dy.day + ' UTC)'; dpRow.append(dpSpan, el('b', 'color:' + dpCol + ';', dpSign + '£' + Math.abs(Math.round(dy.profit)).toLocaleString()));

    const holdWrap = el('div', divLine);
    if (held.length) {
      holdWrap.append(
               Object.assign(el('div', 'font-size:9.5px;line-height:1.3;color:#fff;font-weight:bold;'), { innerHTML: '<svg viewBox="0 0 24 24" width="14" height="14" style="vertical-align:-2.5px;margin-right:3px;filter:drop-shadow(0 0 3px rgba(56,189,248,0.9));"><polygon points="12 3 21 8 21 16 12 21 3 16 3 8" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/><polyline points="3 8 12 13 21 8" fill="none" stroke="#7dd3fc" stroke-width="1.8"/><line x1="12" y1="13" x2="12" y2="21" stroke="#7dd3fc" stroke-width="1.8"/></svg>' + held.map(h => h.q + '× ' + h.n + bestSell(db, rt, h.n)).join(', ') }),
          roadEl(held.some(h => h.c), m)
      );
    } else {
      holdWrap.append(el('div', 'color:#94a3b8;font-size:10px;', '📦 Hold: 0 · Auto-scanning'));
    }

            const myLocNow = JSON.parse(localStorage.getItem('myLoc66') || 'null'), trvLeft = (myLocNow && myLocNow.state === 'travel') ? fmtLeft(myLocNow.end) : '', justArrived = !!(myLocNow && myLocNow.state === 'travel' && !trvLeft && (Date.now() - (myLocNow.end || 0) < 120000)), trvRow = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:6px;border-top:1px solid rgba(255,255,255,0.14);padding-top:4px;margin-top:2px;'), trvTxt = el('span', 'display:inline-flex;align-items:center;gap:5px;color:' + (trvLeft ? '#38bdf8' : (justArrived ? '#34d399' : '#f472b6')) + ';font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'), trvIco = trvLeft ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 3px #38bdf8)"><path d="M5 19L9 5M19 19L15 5M12 7v3M12 14v3"/></svg>' : (justArrived ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 3px #34d399)"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f472b6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 3px #f472b6)"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>'), trvBtns = el('span', 'display:inline-flex;align-items:center;gap:4px;flex-shrink:0;'), tstBtn = el('button', 'height:15px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;background:rgba(56,189,248,0.22);color:#7dd3fc;border:1px solid rgba(56,189,248,0.65);border-radius:4px;padding:0 5px;font-size:8.5px;font-weight:bold;line-height:1;cursor:pointer;', 'Test'), mutBtn = el('button', 'height:15px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.55);border:1px solid ' + (trvMuted66 ? 'rgba(248,113,113,0.65)' : 'rgba(52,211,153,0.65)') + ';border-radius:4px;padding:0 5px;cursor:pointer;'); trvTxt.innerHTML = trvIco + '<span style="font-size:10.5px;line-height:1">' + (trvLeft ? 'To ' + myLocNow.city + ': ' + trvLeft : (justArrived ? 'Arrived: ' + myLocNow.city : 'In ' + (myLocNow?.city || 'City'))) + '</span>'; mutBtn.innerHTML = trvMuted66 ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px #f87171)"><path d="M11 5L6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6"/></svg>' : '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px #34d399)"><path d="M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>'; tstBtn.onclick = (e) => { e.stopPropagation(); playArrivalAlarm66(true); }; mutBtn.onclick = (e) => { e.stopPropagation(); trvMuted66 = !trvMuted66; localStorage.setItem('trvMute66', trvMuted66 ? '1' : '0'); render(); }; trvBtns.append(tstBtn, mutBtn); trvRow.append(trvTxt, trvBtns); box.append(top, dpRow, holdWrap, trvRow);
      sa.appendChild(box);

    st.replaceChildren();
    const entries = Object.entries(JSON.parse(localStorage.getItem('tm66') || '{}'));
    if (entries.length) {
        const actHdr = el('div', 'background:rgba(30,27,75,0.92);border:1px solid rgba(129,140,248,0.65);border-radius:6px;padding:5px 8px;margin-bottom:5px;font-size:9.5px;font-weight:900;letter-spacing:0.9px;color:#c7d2fe;text-shadow:0 0 6px rgba(165,180,252,0.55);', 'ACTIVE OPS'); st.appendChild(actHdr); const tb = el('div', 'background:rgba(15,23,42,0.88);padding:5px 6px;border-radius:7px;font-size:10px;');
        entries.forEach(([k, v], i) => {
        const left = fmtLeft(v.end), r = el('div', 'display:flex;justify-content:space-between;align-items:center;' + (i > 0 ? 'border-top:1px solid rgba(0,0,0,0.35);padding-top:3px;margin-top:3px;' : '')), rm = el('span', 'color:#64748b;margin-left:6px;cursor:pointer;font-weight:bold;', '✕'), rtSpan = el('span');
        const jump = () => { if (v.url) goPage(v.url, v.kw); };
         const actIco = { scav: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="3.2s" repeatCount="indefinite"/></polygon></svg>', sw: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"><animateTransform attributeName="transform" type="translate" values="0 0;-1 -1;1 0;0 0" dur="0.9s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.55;1" dur="0.9s" repeatCount="indefinite"/></path></svg>', craft: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"><animateTransform attributeName="transform" type="rotate" values="0 7 17;-26 7 17;14 7 17;0 7 17" keyTimes="0;0.35;0.65;1" dur="1.3s" repeatCount="indefinite"/></path></svg>', pet: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><g><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0;0 -1.5;0 0" dur="1.5s" repeatCount="indefinite"/></g></svg>', chem: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 14h9"/><circle cx="11" cy="17" r="1" fill="#94a3b8" stroke="none"><animate attributeName="cy" values="18;12;18" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="1.4s" repeatCount="indefinite"/></circle><circle cx="14" cy="16" r="0.9" fill="#94a3b8" stroke="none"><animate attributeName="cy" values="18;11;18" dur="1.9s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.9s" repeatCount="indefinite"/></circle></svg>', sr: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"><animateTransform attributeName="transform" type="skewY" values="-6;6;-6" dur="1.1s" repeatCount="indefinite"/></path><line x1="4" y1="22" x2="4" y2="15"/></svg>' }[k] || ''; const cleanLbl = String(v.lbl || '').replace(/^[^a-zA-Z0-9]+/, ''); const lbl = Object.assign(el('span', 'display:inline-flex;align-items:center;gap:6px;color:#e2e8f0;cursor:pointer;'), { innerHTML: actIco + '<span>' + cleanLbl + '</span>' }); lbl.onclick = jump;
            const act = Object.assign(el('b', left ? 'display:inline-flex;align-items:center;gap:4px;color:#fbbf24;cursor:pointer;' : 'display:inline-flex;align-items:center;gap:4px;background:rgba(5,150,105,0.22);color:#6ee7b7;border:1px solid rgba(52,211,153,0.55);padding:1px 6px;border-radius:4px;box-shadow:0 0 5px rgba(16,185,129,0.25);cursor:pointer;'), { innerHTML: left ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 3px #fbbf24)"><path d="M6 2h12M6 22h12M7 2v4l5 5 5-5V2M7 22v-4l5-5 5 5v4"/></svg><span>' + left + '</span>' : '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 2px #34d399)"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg><span>' + (v.act || (k === 'chem' ? 'BREWED!' : 'CLAIM!')) + '</span>' });
          act.onclick = jump;
        rm.onclick = () => { const cur = JSON.parse(localStorage.getItem('tm66') || '{}'); delete cur[k]; localStorage.setItem('tm66', JSON.stringify(cur)); render(); updBtn(); };
        rtSpan.append(act, rm); r.append(lbl, rtSpan); tb.appendChild(r);
      });
      st.appendChild(tb);
    }

        sq.replaceChildren();
          const qb = el('div', 'background:rgba(236,72,153,0.16);border:1px solid rgba(244,114,182,0.55);padding:5px 6px;border-radius:6px;font-size:10px;margin-bottom:6px;');
          const qHdr = el('div', 'display:flex;align-items:center;gap:5px;font-weight:bold;color:#06b6d4;text-shadow:0 1px 2px rgba(2,6,23,0.95),0 0 8px rgba(6,182,212,0.85);margin-bottom:4px;'); qHdr.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" style="flex-shrink:0;filter:drop-shadow(0 0 4px rgba(56,189,248,0.85));"><defs><linearGradient id="stCityNeon" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#c084fc"/><stop offset="100%" stop-color="#f472b6"/></linearGradient></defs><path d="M3 21V9l5-3v15H3zm7 0V3l6 3v15h-6zm8 0v-9l3 2v7h-3z" fill="url(#stCityNeon)" stroke="#e0f2fe" stroke-width="1"/><path d="M5 11h1.5M5 14h1.5M5 17h1.5M12 7h2M12 10h2M12 13h2M12 16h2" stroke="#0f172a" stroke-width="1.3" stroke-linecap="round"/></svg><span>City Daily 100-Limit (MADE HERE)</span>'; qb.appendChild(qHdr);

    CITY_ITEMS.forEach(([cName, itemList], cIdx) => {
      const grp = el('div', cIdx > 0 ? divLine : '');
      grp.appendChild(el('div', 'font-size:9.5px;font-weight:bold;color:#fbbf24;margin-bottom:2px;', cName));
      itemList.forEach(it => {
        const q = dy.quota[it] || { b: 0, left: DAILY_CAP };
        const boughtQty = Math.min(DAILY_CAP, Math.max(0, q.b || 0));
        const leftQty = Math.max(0, DAILY_CAP - boughtQty);
        const unitMargin = bestMarginForItem(db, rt, it);
        const remProfit = leftQty * unitMargin;
                const row = el('div', 'display:flex;justify-content:space-between;align-items:center;margin:2px 0;gap:4px;padding-left:6px;cursor:pointer;');
                  row.appendChild(el('span', 'color:' + (leftQty === 0 ? '#94a3b8' : (R.some(x => x[0] === it && x[3]) ? '#fca5a5' : '#e2e8f0')) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', it + ' (' + boughtQty + '/' + DAILY_CAP + ')'));
          let badgeTxt = '', badgeStyle = '';
        if (leftQty === 0) {
          badgeTxt = 'MAXED';
          badgeStyle = 'background:#7f1d1d;color:#fca5a5;padding:1px 5px;border-radius:3px;font-size:9px;font-weight:bold;white-space:nowrap;';
        } else if (unitMargin > 0) {
          badgeTxt = leftQty + ' left (+£' + remProfit.toLocaleString() + ')';
                    badgeStyle = boughtQty === 0
            ? 'background:#1e3a8a;color:#93c5fd;padding:1px 5px;border-radius:3px;font-size:9px;font-weight:bold;white-space:nowrap;'
            : 'background:' + (remProfit >= 1500 ? '#064e3b' : '#78350f') + ';color:' + (remProfit >= 1500 ? '#6ee7b7' : '#fde68a') + ';padding:1px 5px;border-radius:3px;font-size:9px;font-weight:bold;white-space:nowrap;';
        } else {
          badgeTxt = leftQty + ' left';
          badgeStyle = 'background:#334155;color:#e2e8f0;padding:1px 5px;border-radius:3px;font-size:9px;font-weight:bold;white-space:nowrap;';
        }
        row.appendChild(el('span', badgeStyle, badgeTxt));
        grp.appendChild(row);
      });
      qb.appendChild(grp);
    });
    sq.appendChild(qb);

    // 50/50 Split Box: College (Left) | Crew Job (Right)
    const splitBox = el('div', 'display:flex;gap:5px;');
    const eduData = JSON.parse(localStorage.getItem('edu66') || 'null');
    const crewData = JSON.parse(localStorage.getItem('crew66') || 'null');

           const makeIcon = (color, glow, paths) => {
      const wrap = el('span', 'display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;flex-shrink:0;margin-right:5px;');
      const dStr = paths.map(d => '<path d="' + d + '"/>').join('');
      wrap.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" style="fill:none;stroke:' + color + ';stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px ' + glow + ');">' + dStr + '</svg>';
      return wrap;
    };

    const togaIcon = () => makeIcon('#38bdf8', 'rgba(56,189,248,0.9)', [
      'M22 10L12 5 2 10l10 5 10-5z',
      'M6 12.5v4c0 1.5 2.7 3 6 3s6-1.5 6-3v-4',
      'M22 10v5'
    ]);

    const moneyIcon = () => makeIcon('#fbbf24', 'rgba(251,191,36,0.9)', [
      'M2 7h20v10H2z',
      'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
      'M6 12h.01',
      'M18 12h.01'
    ]);

    const eduHalf = el('div', 'flex:1;min-width:0;background:rgba(15,23,42,0.48);border:1px solid rgba(56,189,248,0.45);padding:5px 6px;border-radius:6px;font-size:10px;cursor:pointer;');
    eduHalf.onclick = () => goPage(eduData?.url || '/college', 'Greyhaven College|College');
    const eduLeft = eduData ? fmtLeft(eduData.end) : '';
    const eduTitle = el('div', 'display:flex;align-items:center;font-weight:bold;color:#bae6fd;');
    eduTitle.append(
      togaIcon(),
    el('span', 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', (eduData && eduData.name && /[a-zA-Z0-9]/.test(eduData.name)) ? eduData.name : 'Field Survival')
    );
    eduHalf.append(
      eduTitle,
    el('div', 'margin-top:2px;padding-left:18px;font-size:9.2px;font-weight:bold;color:' + (!eduData ? '#94a3b8' : (eduLeft ? '#fbbf24' : '#34d399')) + ';', !eduData ? 'Open to sync' : (eduLeft ? eduLeft : 'PASSED!'))
    );

    const crewHalf = el('div', 'flex:1;min-width:0;background:rgba(15,23,42,0.48);border:1px solid rgba(251,191,36,0.45);padding:5px 6px;border-radius:6px;font-size:10px;cursor:pointer;');
    crewHalf.onclick = () => goPage(crewData?.url || '/crew-jobs', 'Crew jobs|Crew');
    const crewLeft = crewData ? fmtLeft(crewData.end) : '';
    const crewTitle = el('div', 'display:flex;align-items:center;font-weight:bold;color:#fde68a;');
    crewTitle.append(
      moneyIcon(),
      el('span', '', 'Crew Job')
    );
    crewHalf.append(
      crewTitle,
    el('div', 'margin-top:2px;padding-left:18px;font-size:8px;font-weight:bold;color:' + ((!crewData || !crewLeft) ? '#34d399' : '#fbbf24') + ';', (!crewData || !crewLeft) ? 'CREW CLEAR' : crewLeft)
    );

    splitBox.append(eduHalf, crewHalf);
    sq.appendChild(splitBox);
    so.replaceChildren(...R.map(([it, fr, to, c]) => {
      const rec = rt[it + '|' + fr + '|' + to] || {}, op = rt._open?.[it + '|' + fr] || {};
      const buy = op.b || rec.b || db[fr]?.[it]?.b || 0, sell = rec.s || db[to]?.[it]?.s || 0, tr = db[fr]?.[it]?.t || '';
      const scanTs = Math.max(db[fr]?.[it]?.ts || 0, db[to]?.[it]?.ts || 0, op.bms || 0, rec.sms || 0);
             const bt = fmtSpent(op.bms || rec.bms), st2 = fmtSpent(rec.sms), th = tr === 'd' ? ' (<svg viewBox="0 0 16 16" width="11" height="11" style="vertical-align:-1.5px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(52,211,153,0.95));"><polyline points="3 4 8 9 13 4" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="3 9 8 14 13 9" fill="none" stroke="#6ee7b7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>down)' : (tr === 'u' ? ' (<svg viewBox="0 0 16 16" width="11" height="11" style="vertical-align:-1.5px;margin-right:2px;filter:drop-shadow(0 0 3px rgba(248,113,113,0.95));"><polyline points="3 12 8 7 13 12" fill="none" stroke="#f87171" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="3 7 8 2 13 7" fill="none" stroke="#fca5a5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>up)' : '');
        const qObj = dy.quota[it];
      const bToday = qObj ? qObj.b : 0, leftToday = qObj ? qObj.left : DAILY_CAP;
      const isMaxed = qObj && leftToday === 0;

      const hd = () => {
        const h = el('div'), r1 = el('div', 'display:flex;align-items:center;flex-wrap:wrap;gap:4px;');
        r1.append(
          el('b', '', it),
          el('span', c ? 'background:#7f1d1d;color:#fca5a5;padding:1px 3px;border-radius:3px;font-size:9px;' : 'background:#064e3b;color:#6ee7b7;padding:1px 3px;border-radius:3px;font-size:9px;', c ? 'CONTRA' : 'SAFE')
        );
        if (qObj && bToday > 0) {
          r1.append(el('span', isMaxed
            ? 'background:#7f1d1d;color:#fca5a5;padding:1px 4px;border-radius:3px;font-size:9px;font-weight:bold;'
            : 'background:#0369a1;color:#e0f2fe;padding:1px 4px;border-radius:3px;font-size:9px;font-weight:bold;',
            isMaxed ? 'MAXED' : leftToday + ' left'));
        }
                 if (scanTs) r1.append(Object.assign(el('span', 'font-size:9px;color:#94a3b8;'), { innerHTML: ageTag(scanTs) }));
          h.append(r1, Object.assign(el('div', 'font-size:10px;color:#93c5fd;'), { innerHTML: '<svg viewBox="0 0 24 24" width="12" height="12" style="vertical-align:-2px;margin-right:3px;filter:drop-shadow(0 0 3px rgba(244,114,182,0.9));"><path d="M12.6 3H5a2 2 0 0 0-2 2v7.6a2 2 0 0 0 .59 1.41l7.4 7.4a2 2 0 0 0 2.82 0l7.6-7.6a2 2 0 0 0 0-2.82l-7.4-7.4A2 2 0 0 0 12.6 3z" fill="rgba(244,114,182,0.26)" stroke="#f472b6" stroke-width="2" stroke-linejoin="round"/><circle cx="7.5" cy="7.5" r="1.5" fill="#fde047"/></svg>' + fr + ' → ' + to }));
          return h;
      };

            if (buy > 0 && sell > 0) {
        const df = sell - buy, ok = df > 0, col = ok ? '#34d399' : '#f87171';
        const cHex = ok ? '#10b981' : '#ef4444', card = el('div', 'background:#1f2937;border-left:4px solid ' + cHex + ';box-shadow:inset 3px 0 8px -3px ' + cHex + ';padding:5px;border-radius:5px;margin-bottom:4px;');
        const row = el('div', 'display:flex;justify-content:space-between;align-items:start;');
                row.append(hd(), Object.assign(el('b', 'display:inline-flex;align-items:center;gap:4px;color:' + col + ';'), { innerHTML: col === '#fbbf24' ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 3px #fbbf24)"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><circle cx="11" cy="11" r="3"/></svg><span>Scan needed</span>' : (ok ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 3px #34d399)"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l4-6 4 6-4 12"/></svg><span>+£' + df + '/ea</span>' : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 3px #f87171)"><circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/></svg><span>-£' + Math.abs(df) + '/ea</span>') }));

        const takeMain = Math.min(cargoCap, leftToday);
        const remSlots = Math.max(0, cargoCap - takeMain);
        const filler = remSlots > 0 ? bestFillerFromCity(db, rt, dy, fr, it) : null;
        const takeFill = filler ? Math.min(remSlots, filler.rem) : 0;
        const loadProfit = (takeMain * df) + (takeFill * (filler ? filler.df : 0));

        let loadLine = '';
        if (isMaxed) {
          loadLine = ' · ' + cargoCap + 'u: +£' + (df * cargoCap).toLocaleString();
        } else if (takeFill > 0 && ok) {
          loadLine = ' · Mix (' + takeMain + 'u + ' + takeFill + 'u ' + filler.it + '): +£' + loadProfit.toLocaleString();
        } else {
          loadLine = ' · ' + takeMain + 'u: ' + (ok ? '+' : '-') + '£' + Math.abs(df * takeMain).toLocaleString();
        }

         card.append(row, Object.assign(el('div', 'border-top:1px solid rgba(148,163,184,0.18);padding-top:4px;margin-top:4px;color:' + col + ';font-size:10px;'), { innerHTML: 'Buy £' + buy + bt + ' → Sell £' + sell + st2 + loadLine + th }));
        const ret = ok ? bestReturnFromCity(db, rt, dy, to) : null;
        if (ret) {
              card.append(Object.assign(el('div', 'font-size:9.5px;color:#c4b5fd;'), { innerHTML: '<svg viewBox="0 0 24 24" width="12" height="12" style="vertical-align:-2px;margin-right:3px;filter:drop-shadow(0 0 3px rgba(56,189,248,0.85));"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5" fill="none" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Return (' + to + '→' + ret.to + '): ' + ret.it + ' (+£' + ret.df + '/ea)' }));
        }

        card.append(roadEl(c, m));
        const sortScore = isMaxed ? (df - 2000) : (takeFill > 0 ? Math.round(loadProfit / cargoCap) : df);
        return { s: sortScore, el: card };
      }
      if (buy > 0 || sell > 0) {
        const qNote = isMaxed ? ' (MAXED)' : (qObj && bToday > 0 ? ' (' + leftToday + ' left)' : '');
        const msg = buy > 0 ? 'Buy ' + fr + ': £' + buy + bt + th + qNote + ' → Visit ' + to + ' to see Sell £' : 'Sell ' + to + ': £' + sell + st2 + qNote + ' → Visit ' + fr + ' to see Buy £';
        const card = el('div', 'background:#1f2937;border-left:4px solid #f59e0b;box-shadow:inset 3px 0 8px -3px #f59e0b;padding:5px;border-radius:5px;margin-bottom:4px;'), row = el('div', 'display:flex;justify-content:space-between;align-items:start;');
          row.append(hd(), Object.assign(el('span', 'display:inline-flex;align-items:center;gap:4px;color:#fbbf24;font-size:10px;font-weight:bold;'), { innerHTML: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;filter:drop-shadow(0 0 3px #fbbf24)"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><circle cx="11" cy="11" r="3"/></svg><span>LOGGED</span>' }));
        card.append(row, Object.assign(el('div', 'border-top:1px solid rgba(148,163,184,0.18);padding-top:4px;margin-top:4px;color:#fbbf24;font-size:10px;'), { innerHTML: msg }), roadEl(c, m));
          return { s: -10000, el: card };
      }
      const card = el('div', 'background:#1f2937;border-left:4px solid #374151;padding:4px 5px;border-radius:5px;margin-bottom:3px;opacity:0.8;');
      card.append(hd(), roadEl(c, m));
      return { s: -999999, el: card };
    }).sort((a, b) => b.s - a.s).map(x => x.el));

    const prevSync = p.querySelector('#st-sync-box');
    if (prevSync) prevSync.remove();
    const rawWho = getWho();
    const isFoxyMe = /foxy/i.test(rawWho);
    const meLabel = isFoxyMe ? 'Foxysaur' : 'Makisaur';
    const partner = isFoxyMe ? 'Makisaur' : 'Foxysaur';
    const utcStartMs = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
    const allFeed = JSON.parse(localStorage.getItem('feed66') || '[]');
    const seenKey = {};
    const cityMap = {};
    const partnerBuysByCity = {};
    const looseBuys = [];

    const itemToCity = rawIt => {
      const s = rawIt.trim().toLowerCase();
      if (/textile|electronic|watch/.test(s)) return 'Greyhaven';
      if (/fish/.test(s)) return 'Saltmarsh Harbour';
      if (/machine|gun/.test(s)) return 'Ironford';
      if (/wine/.test(s)) return 'Bellmere Spa';
      if (/tobacco|pharma/.test(s)) return 'Kestrel Crossing';
      return '';
    };

    allFeed.forEach(x => {
      if (!x || !x.msg) return;
      if (x.ts && x.ts < utcStartMs) return;
                        const szM = x.msg.match(/^(\w+)\s+(customs seized|robbers took)\s+(\d+)x\s+([^\[]+)\[(MADE HERE|NOT MADE HERE:\s*([^\]]+))\]/i);
    if (szM) { if ((/foxy/i.test(x.who || '') || /foxy/i.test(szM[1])) === isFoxyMe) return; const sc = szM[6] ? szM[6].trim() : itemToCity(szM[4]); (sc ? (partnerBuysByCity[sc] = partnerBuysByCity[sc] || []) : looseBuys).push(x); return; }
        const buyM = x.msg.match(/^(\w+)\s+bought\s+(\d+)x\s+([^(]+)\((\d+)\/100\)/i);
      if (buyM) {
        const entryIsFoxy = /foxy/i.test(x.who || '') || /foxy/i.test(buyM[1]);
        if (entryIsFoxy === isFoxyMe) return;
        const bKey = 'buy|' + buyM[1].toLowerCase() + '|' + buyM[3].trim().toLowerCase();
        const curQuota = parseInt(buyM[4], 10) || 0;
        if (seenKey[bKey] && seenKey[bKey].q >= curQuota) return;
        if (seenKey[bKey]) {
          const oldRef = seenKey[bKey].ref;
          Object.values(partnerBuysByCity).forEach(arr => {
            const idx = arr.indexOf(oldRef);
            if (idx !== -1) arr.splice(idx, 1);
          });
          const lIdx = looseBuys.indexOf(oldRef);
          if (lIdx !== -1) looseBuys.splice(lIdx, 1);
        }
        seenKey[bKey] = { q: curQuota, ref: x };
        const origCity = itemToCity(buyM[3]);
        if (origCity) {
          partnerBuysByCity[origCity] = partnerBuysByCity[origCity] || [];
          partnerBuysByCity[origCity].push(x);
        } else {
          looseBuys.push(x);
        }
        return;
      }
      const visitIsFoxy = /foxy/i.test(x.who || '') || /^(?:foxy|foxysaur|foxyslayer)\b/i.test(x.msg);
      if (visitIsFoxy === isFoxyMe) return;
      const cityM = x.msg.match(/(Greyhaven|Saltmarsh Harbour|Ironford|Bellmere Spa|Kestrel Crossing)/i);
      if (!cityM) return;
      const cName = cityM[1].toLowerCase().replace(/\b\w/g, ch => ch.toUpperCase());
      const cKey = 'city|' + cName.toLowerCase();
      if (seenKey[cKey]) return;
      seenKey[cKey] = true;
      cityMap[cName] = x;
    });

    const orderedLogs = [];
    Object.values(cityMap).forEach(cEntry => {
      orderedLogs.push(cEntry);
      const m = cEntry.msg.match(/(Greyhaven|Saltmarsh Harbour|Ironford|Bellmere Spa|Kestrel Crossing)/i);
      const cName = m ? m[1].toLowerCase().replace(/\b\w/g, ch => ch.toUpperCase()) : '';
      if (cName && partnerBuysByCity[cName]) {
        partnerBuysByCity[cName].forEach(bEntry => orderedLogs.push(bEntry));
        delete partnerBuysByCity[cName];
      }
    });
    Object.values(partnerBuysByCity).forEach(arr => arr.forEach(bEntry => orderedLogs.push(bEntry)));
    looseBuys.forEach(bEntry => orderedLogs.push(bEntry));
    const partnerLogs = orderedLogs.slice(0, 14);

    const statusMap = JSON.parse(localStorage.getItem('status66') || '{}');
    const pSt = statusMap[partner];
    const partnerIdle = !!(pSt && pSt.ts && (Date.now() - pSt.ts > 15 * 60000));
    const partnerFlying = !!(pSt && !partnerIdle && pSt.state === 'travel' && pSt.end > Date.now());

                if (!document.getElementById('st-coop-anim')) {
      const stAnim = document.createElement('style');
      stAnim.id = 'st-coop-anim';
      stAnim.textContent = '@keyframes stPulse{0%,100%{opacity:1;transform:scale(1);box-shadow:0 0 6px #38bdf8}50%{opacity:.45;transform:scale(.82);box-shadow:0 0 12px #c084fc}}@keyframes stTransitMove{0%,100%{transform:translateX(0);filter:drop-shadow(0 0 4px #38bdf8) drop-shadow(0 0 8px #c084fc)}50%{transform:translateX(3px);filter:drop-shadow(0 0 7px #38bdf8) drop-shadow(0 0 12px #e879f9)}}@keyframes stCityPulse{0%,100%{transform:scale(1);opacity:0.92;filter:drop-shadow(0 0 4px #34d399) drop-shadow(0 0 8px #38bdf8)}50%{transform:scale(1.12);opacity:1;filter:drop-shadow(0 0 7px #34d399) drop-shadow(0 0 12px #c084fc)}}@keyframes stIconGlow{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}';
      document.head.appendChild(stAnim);
    }
        const syncBox = el('div', 'background:rgba(15,23,42,0.85);border:1px solid rgba(139,92,246,0.45);border-radius:8px;padding:7px 9px;margin-top:8px;');
    syncBox.id = 'st-sync-box';
    const syncHdr = el('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;');
    const titleWrap = el('span', 'color:#c4b5fd;font-weight:700;font-size:11px;display:flex;align-items:center;gap:6px;');
    const liveDot = el('span', 'width:7px;height:7px;border-radius:50%;background:#38bdf8;display:inline-block;animation:stPulse 2.2s infinite ease-in-out;flex-shrink:0;');
    titleWrap.append(liveDot, 'Co-op Sync · Watching ' + partner);
    if (partnerFlying) {
      const veh = pSt.veh || 'car';
      const vehIcon = el('span', 'display:inline-flex;align-items:center;justify-content:center;width:19px;height:15px;flex-shrink:0;animation:stTransitMove 1.6s infinite ease-in-out;');
      const gradDef = '<defs><linearGradient id="stVehGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#a855f7"/><stop offset="100%" stop-color="#f472b6"/></linearGradient></defs>';
      if (veh === 'boat') {
        vehIcon.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="15" style="overflow:visible;">' + gradDef + '<path d="M4 14l2 4h12l2-4H4zm3-2h10l-1.5-4h-7L7 12zm3-6h4v2h-4V6z" fill="url(#stVehGrad)" stroke="#e0f2fe" stroke-width="0.9" stroke-linejoin="round"/><path d="M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0" fill="none" stroke="#38bdf8" stroke-width="1.3" stroke-linecap="round"/></svg>';
      } else if (veh === 'train') {
        vehIcon.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="15" style="overflow:visible;">' + gradDef + '<rect x="5" y="3" width="14" height="14" rx="3" fill="url(#stVehGrad)" stroke="#e0f2fe" stroke-width="0.9"/><rect x="7.5" y="5.5" width="9" height="4.5" rx="1" fill="#0f172a"/><circle cx="8.5" cy="13.5" r="1.2" fill="#38bdf8"/><circle cx="15.5" cy="13.5" r="1.2" fill="#f472b6"/><path d="M7 17l-2 4M17 17l2 4M6 19.5h12" stroke="#e0f2fe" stroke-width="1.2" stroke-linecap="round"/></svg>';
      } else {
        vehIcon.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="15" style="overflow:visible;">' + gradDef + '<path d="M5 11l1.8-4.5C7.1 5.7 7.9 5 8.8 5h6.4c.9 0 1.7.7 2 1.5L19 11h1.5c.8 0 1.5.7 1.5 1.5V16c0 .6-.4 1-1 1h-1a2 2 0 1 1-4 0H8a2 2 0 1 1-4 0H3c-.6 0-1-.4-1-1v-3.5C2 11.7 2.7 11 3.5 11H5zm2.2-1h9.6l-1.2-3H8.4l-1.2 3z" fill="url(#stVehGrad)" stroke="#e0f2fe" stroke-width="0.9" stroke-linejoin="round"/><circle cx="6" cy="17" r="1.4" fill="#38bdf8"/><circle cx="18" cy="17" r="1.4" fill="#f472b6"/></svg>';
      }
      titleWrap.append(vehIcon);
    } else if (pSt && (pSt.state === 'city' || pSt.state === 'travel')) {
      const cityIcon = el('span', 'display:inline-flex;align-items:center;justify-content:center;width:16px;height:15px;flex-shrink:0;' + (partnerIdle ? 'opacity:0.45;filter:grayscale(0.6);' : 'animation:stCityPulse 2.2s infinite ease-in-out;'));
      cityIcon.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="14" style="overflow:visible;"><defs><linearGradient id="stCityGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#34d399"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#c084fc"/></linearGradient></defs><path d="M3 21V9l5-3v15H3zm7 0V4l6-2v19h-6zm8 0V11l3-1.5V21h-3z" fill="url(#stCityGrad)" stroke="#ecfdf5" stroke-width="0.85" stroke-linejoin="round"/></svg>';
      titleWrap.append(cityIcon);
            if (partnerIdle) {
        const zzzIcon = el('span', 'display:inline-flex;align-items:center;justify-content:center;width:15px;height:14px;flex-shrink:0;');
        zzzIcon.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="13" style="overflow:visible;filter:drop-shadow(0 0 4px #38bdf8) drop-shadow(0 0 7px #c084fc);"><path d="M4 13h5l-5 6h5" fill="none" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 8h6l-6 7h6" fill="none" stroke="#a855f7" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 3h4l-4 4h4" fill="none" stroke="#f472b6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        titleWrap.append(zzzIcon);
      }
    }
    syncHdr.appendChild(titleWrap);

    const povBtn = el('span', 'background:#312e81;color:#c7d2fe;border:1px solid #6366f1;padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700;cursor:pointer;', 'POV: ' + meLabel + ' ⇄');
    povBtn.onclick = (e) => {
      e.stopPropagation();
      localStorage.setItem('who66', partner);
      render();
    };
    syncHdr.appendChild(povBtn);
    syncBox.appendChild(syncHdr);

    const coopNeonIcon = (isSell) => {
      const clr = isSell ? '#38bdf8' : '#c084fc';
      const glow = isSell ? 'rgba(56,189,248,0.95)' : 'rgba(192,132,252,0.95)';
      const paths = isSell
        ? ['M2 7h20v10H2z', 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M6 12h.01', 'M18 12h.01']
        : ['M21 8l-9-4-9 4v8l9 4 9-4V8z', 'M3.3 8.2L12 12l8.7-3.8', 'M12 12v8'];
      const wrap = el('span', 'display:inline-flex;align-items:center;justify-content:center;width:13px;height:13px;flex-shrink:0;margin-right:5px;');
      wrap.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" style="fill:none;stroke:' + clr + ';stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px ' + glow + ');">' + paths.map(d => '<path d="' + d + '"/>').join('') + '</svg>';
      return wrap;
    };

    if (partnerLogs.length) {
      partnerLogs.forEach(item => {
                  const isC = /\bcustoms seized\s+\d+x\b/i.test(item.msg), isR = /\brobbers took\s+\d+x\b/i.test(item.msg);
        const isBuyLog = isC || isR || /\bbought\s+\d+x\b/i.test(item.msg);
        const barClr = isC ? '#f87171' : (isR ? '#fb923c' : (isBuyLog ? '#fbbf24' : '#c084fc'));
          const indentCss = isBuyLog ? 'margin-left:10px;' : '';
        const mins = Math.max(0, Math.floor((Date.now() - (item.ts || 0)) / 60000));
        const agoTxt = mins < 60 ? mins + 'm ago' : Math.floor(mins / 60) + 'h ago';
                 const row = el('div', 'display:flex;justify-content:space-between;align-items:flex-start;gap:6px;font-size:10px;padding:3px 0 3px 6px;margin:3px 0;' + indentCss + (isC ? 'background:rgba(248,113,113,0.12);' : (isR ? 'background:rgba(251,146,60,0.12);' : '')) + 'border-left:2px solid ' + barClr + ';line-height:1.35;');
          const leftWrap = el('span', 'display:flex;align-items:flex-start;min-width:0;flex:1;');
        const cleanMsg = item.msg.replace(/^(?:Makisaur|Maki|FoxySlayer|Foxysaur)\s+(?:visited|scouted)\s+/i, '').replace(/Saltmarsh Harbour/gi, 'Saltmarsh').replace(/Kestrel Crossing/gi, 'Kestrel').replace(/Bellmere Spa/gi, 'Bellmere');
                  const ic = (isC || isR) ? el('span', 'display:inline-flex;align-items:center;justify-content:center;width:13px;height:13px;flex-shrink:0;margin-right:5px;') : coopNeonIcon(isBuyLog);
        if (isC) ic.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" style="fill:none;stroke:#f87171;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px rgba(248,113,113,0.95));"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9.5 12l1.8 1.8 3.4-3.6"/></svg>';
        if (isR) ic.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" style="fill:none;stroke:#fb923c;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px rgba(251,146,60,0.95));"><path d="M5 3v18"/><path d="M5 4h13l-2.2 4.5L18 13H5"/><circle cx="10.2" cy="8.2" r="1" fill="#fb923c" stroke="none"/><circle cx="13.2" cy="8.2" r="1" fill="#fb923c" stroke="none"/></svg>';
        leftWrap.appendChild(ic);
          const linesWrap = el('span', 'display:flex;flex-direction:column;gap:1px;min-width:0;flex:1;');
        cleanMsg.split('\n').forEach((ln, idx) => {
                 const lnClr = isC ? '#fecaca' : (isR ? '#fb923c' : (isBuyLog ? '#fde68a' : (idx === 0 ? '#e9d5ff' : '#38bdf8')));
            linesWrap.appendChild(el('span', 'color:' + lnClr + ';white-space:normal;word-break:break-word;', ln));
        });
        leftWrap.appendChild(linesWrap);
        row.appendChild(leftWrap);
        row.appendChild(el('span', 'color:#9ca3af;flex-shrink:0;font-size:9px;', agoTxt));
        syncBox.appendChild(row);
      });
    } else {
      syncBox.appendChild(el('div', 'font-size:10px;color:#9ca3af;', 'No recent updates from ' + partner + ' yet'));
    }
          const chatWrap = el('div', 'margin-top:7px;padding-top:6px;border-top:1px solid rgba(139,92,246,0.3);');
        const chatHdr = el('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-size:10px;color:#c4b5fd;font-weight:700;');
    const chatTitle = el('span', 'display:flex;align-items:center;gap:5px;');
    const chatSvg = el('span', 'display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;flex-shrink:0;');
    chatSvg.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" style="overflow:visible;filter:drop-shadow(0 0 4px #38bdf8) drop-shadow(0 0 7px #c084fc);"><defs><linearGradient id="stChatGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#a855f7"/><stop offset="100%" stop-color="#f472b6"/></linearGradient></defs><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" fill="none" stroke="url(#stChatGrad)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="12" r="1" fill="#38bdf8"/><circle cx="12.5" cy="12" r="1" fill="#c084fc"/><circle cx="16" cy="12" r="1" fill="#f472b6"/></svg>';
    chatTitle.append(chatSvg, 'Shadow Comms · Off-Grid');
    chatHdr.append(chatTitle, el('span', 'color:#38bdf8;font-weight:600;font-size:9px;', 'Encrypted · Live'));
    chatWrap.appendChild(chatHdr);

    const chatList = el('div', 'max-height:110px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding:3px 2px;margin-bottom:5px;');
    const msgs = JSON.parse(localStorage.getItem('chat66') || '[]').slice(-100);
     const lm66 = msgs[msgs.length - 1]; if (lm66 && lm66.ts > lastSeenChatTs66) { if ((/foxy/i.test(lm66.who || '') !== isFoxyMe) && p.style.display === 'none') { if (lm66.ts > +(localStorage.getItem('stPingTs66') || 0)) { localStorage.setItem('stPingTs66', String(lm66.ts)); buzzChat66(); if (!trvMuted66) { const cCtx = unlockAudio66(); if (cCtx) cCtx.resume().then(() => { [659.25, 880].forEach((f, i) => { try { const o = cCtx.createOscillator(), g = cCtx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, cCtx.currentTime + i * 0.09); g.gain.setValueAtTime(0.001, cCtx.currentTime + i * 0.09); g.gain.exponentialRampToValueAtTime(0.22, cCtx.currentTime + i * 0.09 + 0.015); g.gain.exponentialRampToValueAtTime(0.001, cCtx.currentTime + i * 0.09 + 0.24); o.connect(g); g.connect(cCtx.destination); o.start(cCtx.currentTime + i * 0.09); o.stop(cCtx.currentTime + i * 0.09 + 0.26); } catch {} }); }); } } hasUnreadChat66 = true; updBtn(); } else if (p.style.display === 'block') { lastSeenChatTs66 = lm66.ts; localStorage.setItem('stLastChatTs66', String(lastSeenChatTs66)); hasUnreadChat66 = false; } }
      if (msgs.length) {
      msgs.forEach(m => {
        const mine = (/foxy/i.test(m.who || '')) === isFoxyMe;
        const row = el('div', 'display:flex;flex-direction:column;align-items:' + (mine ? 'flex-end' : 'flex-start') + ';');
        const bbl = el('div', 'max-width:85%;padding:3px 7px;border-radius:7px;font-size:10.5px;line-height:1.3;word-break:break-word;' + (mine ? 'background:rgba(14,116,144,0.55);border:1px solid #38bdf8;color:#f0f9ff;' : 'background:rgba(88,28,135,0.55);border:1px solid #c084fc;color:#faf5ff;'), m.txt);
        const mins = Math.max(0, Math.floor((Date.now() - (m.ts || 0)) / 60000));
        const tStr = (mine ? 'You' : partner) + ' · ' + (mins < 1 ? 'now' : (mins < 60 ? mins + 'm' : Math.floor(mins / 60) + 'h'));
        row.append(bbl, el('span', 'font-size:8.5px;color:#94a3b8;margin-top:1px;', tStr));
        chatList.appendChild(row);
      });
    } else {
      chatList.appendChild(el('div', 'font-size:9.5px;color:#64748b;text-align:center;padding:4px 0;', 'Say hi to ' + partner + ' privately...'));
    }
    chatWrap.appendChild(chatList);
    setTimeout(() => { chatList.scrollTop = chatList.scrollHeight; }, 10);

    const inpRow = el('div', 'display:flex;gap:4px;align-items:center;');
    const oldDraft = localStorage.getItem('chatDraft66') || '';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = 'Message ' + partner + '...';
    inp.value = oldDraft;
        inp.style.cssText = 'flex:1;min-width:0;background:#0f172a;color:#f8fafc;border:1px solid #4f46e5;border-radius:5px;padding:4px 7px;font-size:11px;outline:none;';
          inp.onfocus = () => { w.style.top = '10px'; p.style.bottom = ''; p.style.maxHeight = '36vh'; setTimeout(() => { p.scrollTop = p.scrollHeight; chatList.scrollTop = chatList.scrollHeight; }, 120); };
    inp.onblur = () => { setTimeout(() => { if (document.activeElement?.tagName !== 'INPUT') { w.style.top = '82px'; p.style.bottom = ''; p.style.maxHeight = '50vh'; } }, 180); };
      inp.oninput = () => localStorage.setItem('chatDraft66', inp.value);
    const sendMsg = () => {
      const val = inp.value.trim();
      if (!val) return;
      const mObj = { id: Date.now() + '_' + Math.random().toString(36).slice(2, 6), who: meLabel, txt: val, ts: Date.now() };
      const ob = JSON.parse(localStorage.getItem('chatOutbox66') || '[]');
      ob.push(mObj);
      localStorage.setItem('chatOutbox66', JSON.stringify(ob));
      const cur = JSON.parse(localStorage.getItem('chat66') || '[]');
      cur.push(mObj);
      localStorage.setItem('chat66', JSON.stringify(cur.slice(-30)));
      localStorage.removeItem('chatDraft66');
      inp.value = '';
      render();
      cloudSync('__CHAT__');
    };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); sendMsg(); } };
    const sBtn = el('button', 'background:linear-gradient(135deg,#0284c7,#7c3aed);color:#fff;border:none;border-radius:5px;padding:4px 9px;font-size:10.5px;font-weight:700;cursor:pointer;flex-shrink:0;', 'Send');
    sBtn.onclick = e => { e.stopPropagation(); sendMsg(); };
    inpRow.append(inp, sBtn);
    chatWrap.appendChild(inpRow);
    syncBox.appendChild(chatWrap);

    const ftrEl = p.querySelector('#st-ftr');
    if (ftrEl) p.insertBefore(syncBox, ftrEl);
    else p.appendChild(syncBox);
  }
                const catTrack = el('div', 'position:absolute;top:152px;left:0;width:100%;height:38px;overflow:visible;pointer-events:none;');
      const scratchPost = el('div', 'position:absolute;right:14px;bottom:1px;width:34px;height:30px;transform-origin:17px 28px;pointer-events:none;animation:stPostShake 13s linear infinite;');
    scratchPost.innerHTML = '<svg viewBox="0 0 24 30" width="22" height="28" style="overflow:visible;filter:drop-shadow(0 2px 3px rgba(2,6,23,0.95)) drop-shadow(0 0 5px rgba(192,132,252,0.85));"><defs><linearGradient id="stPostCyl" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#3b0764"/><stop offset="35%" stop-color="#a855f7"/><stop offset="65%" stop-color="#e9d5ff"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient><radialGradient id="stPostBase" cx="45%" cy="35%" r="65%"><stop offset="0%" stop-color="#fde68a"/><stop offset="45%" stop-color="#d97706"/><stop offset="100%" stop-color="#451a03"/></radialGradient><radialGradient id="stPostCap" cx="38%" cy="32%" r="68%"><stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#c084fc"/><stop offset="100%" stop-color="#3b0764"/></radialGradient></defs><ellipse cx="12" cy="28.5" rx="10" ry="2.2" fill="rgba(2,6,23,0.8)"/><ellipse cx="12" cy="27" rx="9" ry="2.8" fill="url(#stPostBase)" stroke="#fbbf24" stroke-width="1.2"/><rect x="9.2" y="7" width="5.6" height="20" rx="2.8" fill="url(#stPostCyl)" stroke="#c084fc" stroke-width="1.1"/><path d="M9.4 11 Q12 12.2 14.6 11 M9.4 15 Q12 16.2 14.6 15 M9.4 19 Q12 20.2 14.6 19 M9.4 23 Q12 24.2 14.6 23" fill="none" stroke="#38bdf8" stroke-width="1.1" stroke-linecap="round"/><circle cx="12" cy="6.2" r="3.1" fill="url(#stPostCap)" stroke="#e0f2fe" stroke-width="0.9"/><circle cx="11" cy="5.2" r="0.8" fill="#ffffff" opacity="0.9"/></svg>';
          const cyberOrb = el('div', 'position:absolute;bottom:2px;left:134px;width:22px;height:22px;padding:3px;box-sizing:border-box;pointer-events:auto;cursor:pointer;z-index:5;transform-origin:center center;animation:stOrbHop 13s linear infinite;transition:left 0.45s ease,transform 0.35s ease;');
    cyberOrb.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" style="overflow:visible;filter:drop-shadow(0 2px 2px rgba(2,6,23,0.95)) drop-shadow(0 0 5px rgba(244,114,182,0.95));"><defs><radialGradient id="stYarn3D" cx="36%" cy="30%" r="72%"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="35%" stop-color="#ec4899"/><stop offset="76%" stop-color="#831843"/><stop offset="100%" stop-color="#3b0764"/></radialGradient></defs><ellipse cx="10" cy="18.5" rx="6.5" ry="1.6" fill="rgba(2,6,23,0.8)"/><circle cx="10" cy="10" r="7.6" fill="url(#stYarn3D)" stroke="#f9a8d4" stroke-width="1.1"/><path d="M4.2 7.5 Q10 4.5 15.8 7.5 M3.5 10.5 Q10 7.5 16.5 10.5 M4.8 13.5 Q10 11 15.2 13.5" fill="none" stroke="#67e8f9" stroke-width="0.95" stroke-linecap="round" opacity="0.9"/><path d="M6.5 3.8 Q11 9.5 7.5 16.5 M13.5 3.8 Q9.5 10 13 16.5" fill="none" stroke="#fde047" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/><path d="M15.5 14.5 Q18.5 16.5 17 18.8" fill="none" stroke="#f472b6" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="7.4" cy="6.4" rx="2.1" ry="1" transform="rotate(-28 7.4 6.4)" fill="#ffffff" opacity="0.7"/></svg>';
          const cyberCat = el('div', 'position:absolute;bottom:1px;left:2px;width:42px;height:32px;pointer-events:auto;cursor:pointer;z-index:6;transform-origin:center bottom;animation:stCatPatrol 13s linear infinite;transition:transform 0.25s ease;');
    cyberCat.innerHTML = '<svg viewBox="0 0 44 32" width="38" height="28" style="overflow:visible;animation:stCatStep 0.36s ease-in-out infinite;filter:drop-shadow(0 2px 3px rgba(2,6,23,0.95)) drop-shadow(0 0 5px rgba(56,189,248,0.85));"><defs><linearGradient id="stCatGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="45%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#c084fc"/></linearGradient><radialGradient id="stCat3DBody" cx="50%" cy="22%" r="75%"><stop offset="0%" stop-color="#a5f3fc" stop-opacity="0.92"/><stop offset="34%" stop-color="#1d4ed8" stop-opacity="0.96"/><stop offset="74%" stop-color="#0f172a" stop-opacity="0.99"/><stop offset="100%" stop-color="#4c1d95" stop-opacity="1"/></radialGradient><radialGradient id="stCat3DHead" cx="52%" cy="24%" r="72%"><stop offset="0%" stop-color="#cffafe" stop-opacity="0.95"/><stop offset="38%" stop-color="#0284c7" stop-opacity="0.96"/><stop offset="78%" stop-color="#0f172a" stop-opacity="0.99"/><stop offset="100%" stop-color="#581c87" stop-opacity="1"/></radialGradient><linearGradient id="stCatShine" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="50%" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs><ellipse cx="21" cy="27.2" rx="11.5" ry="2.2" fill="rgba(2,6,23,0.8)"/><g style="transform-origin:11px 16px;animation:stTailWag 0.6s ease-in-out infinite;"><path d="M11 16 C6 15 4 10 5 6 C5.5 4 7.5 4 7.5 6 C7.5 9 9 12 12 13" fill="url(#stCat3DBody)" stroke="url(#stCatGrad)" stroke-width="1.6" stroke-linecap="round"/><path d="M6 6.5 C6 9 7.5 11.5 10.5 13" fill="none" stroke="#e0f2fe" stroke-width="0.85" stroke-linecap="round" opacity="0.9"/></g><path d="M14 21 L12 25 L10 26" fill="none" stroke="#6b21a8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform-origin:14px 21px;animation:stLegB 0.36s ease-in-out infinite;"/><path d="M25 21 L27 25 L29 25.5" fill="none" stroke="#6b21a8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform-origin:25px 21px;animation:stLegA 0.36s ease-in-out infinite;"/><path d="M11 16 C11 12.6 15.5 11.5 22 12.8 C24.5 13.4 26.5 15.5 25.5 18 C24.5 20.5 19.5 21.5 15 20.5 C12.2 20 11 18 11 16 Z" fill="url(#stCat3DBody)" stroke="url(#stCatGrad)" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.5 13.5 Q18.5 12.2 23 13.7" fill="none" stroke="url(#stCatShine)" stroke-width="1.5" stroke-linecap="round"/><path d="M14.5 19.3 Q19 20.5 23.5 19" fill="none" stroke="#c084fc" stroke-width="1.1" stroke-linecap="round" opacity="0.85"/><path d="M23 13 C23.5 10.2 25 8.8 26 5.8 L28.2 9.4 C29.5 8.9 30.6 8 31.6 6.3 L32.2 10.4 C34.2 11.8 34.7 15 32.6 17.1 C31 18.6 28.2 18.7 26.2 17.9 C24.2 17.1 22.6 15.2 23 13 Z" fill="url(#stCat3DHead)" stroke="url(#stCatGrad)" stroke-width="1.5" stroke-linejoin="round"/><polygon points="26.2,7.3 27.6,9.5 25.6,9.7" fill="#f472b6" opacity="0.9"/><polygon points="31.1,7.6 31.5,10 29.8,9.5" fill="#f472b6" opacity="0.9"/><ellipse cx="28.8" cy="11.1" rx="2.8" ry="1.15" fill="#ffffff" opacity="0.65"/><ellipse cx="30.6" cy="13.6" rx="1.35" ry="1.55" fill="#0f172a" stroke="#38bdf8" stroke-width="0.75"/><circle cx="30.8" cy="13.1" r="0.6" fill="#ffffff"/><ellipse cx="27.4" cy="14" rx="1.2" ry="1.4" fill="#0f172a" stroke="#67e8f9" stroke-width="0.75"/><circle cx="27.6" cy="13.5" r="0.55" fill="#ffffff"/><polygon points="32.2,15.2 33.1,15.2 32.6,15.9" fill="#f472b6"/><path d="M16 20.5 L15 25.5 L17.5 26" fill="none" stroke="url(#stCatGrad)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="transform-origin:16px 20.5px;animation:stLegA 0.36s ease-in-out infinite;"/><path d="M26 19.5 L29 23.5 L31.5 24" fill="none" stroke="url(#stCatGrad)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="transform-origin:26px 19.5px;animation:stLegB 0.36s ease-in-out infinite;"/></svg>';
      const scratchFx = el('div', 'position:absolute;bottom:4px;right:10px;width:46px;height:26px;pointer-events:none;z-index:1;opacity:0;transform-origin:center center;animation:stScratchSpark 13s linear infinite;');
  scratchFx.innerHTML = '<svg viewBox="0 0 46 26" width="46" height="26" style="overflow:visible;filter:drop-shadow(0 0 4px rgba(250,204,21,0.9));"><path d="M8 11 L9.4 14.2 L12.6 15.6 L9.4 17 L8 20.2 L6.6 17 L3.4 15.6 L6.6 14.2 Z" fill="#fde047"/><path d="M30 4 L31.4 7.2 L34.6 8.6 L31.4 10 L30 13.2 L28.6 10 L25.4 8.6 L28.6 7.2 Z" fill="#fde047"/><line x1="35" y1="15" x2="40" y2="9" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><line x1="38" y1="17" x2="43" y2="11" stroke="#f472b6" stroke-width="2" stroke-linecap="round"/><line x1="41" y1="19" x2="46" y2="13" stroke="#c084fc" stroke-width="2" stroke-linecap="round"/></svg>';
    catTrack.append(scratchPost, cyberOrb, cyberCat, scratchFx);
          let catIdle66, yarnIdle66, lastPetTs66 = +(localStorage.getItem('stLastPetTs66') || 0); const sendPetPing66 = (pet) => { localStorage.setItem('petOut66', JSON.stringify({ who: getWho(), pet, ts: Date.now() })); cloudSync('__STATUS__'); }; const popPetBubble66 = (targetEl, isCat, sender) => { const bx = Math.max(4, Math.min(205, (parseFloat(getComputedStyle(targetEl).left) || 80) - 24)), bbl = el('div', 'position:absolute;bottom:34px;left:' + bx + 'px;display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:8px;background:rgba(15,23,42,0.92);border:1px solid ' + (isCat ? '#38bdf8' : '#fbbf24') + ';box-shadow:0 0 8px ' + (isCat ? 'rgba(56,189,248,0.65),0 0 12px rgba(244,114,182,0.45)' : 'rgba(251,191,36,0.75)') + ';color:' + (isCat ? '#e0f2fe' : '#fef08a') + ';font-size:9.5px;font-weight:800;white-space:nowrap;pointer-events:none;z-index:20;opacity:0;transform:translateY(4px) scale(0.92);transition:all 0.25s ease;'), ico = isCat ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="#f472b6" style="flex-shrink:0;filter:drop-shadow(0 0 3px #f472b6)"><circle cx="6.5" cy="8.5" r="2.1"/><circle cx="10.5" cy="6" r="2.1"/><circle cx="14.5" cy="6" r="2.1"/><circle cx="18" cy="8.5" r="2.1"/><path d="M12 11c-3.2 0-5.5 2.4-5.5 4.8 0 1.7 1.4 2.7 3 2.7.9 0 1.7-.4 2.5-.4s1.6.4 2.5.4c1.6 0 3-1 3-2.7 0-2.4-2.3-4.8-5.5-4.8z"/></svg>' : '<svg width="10" height="12" viewBox="0 0 20 24" style="flex-shrink:0;filter:drop-shadow(0 0 4px #fde047)"><ellipse cx="10" cy="13" rx="7.5" ry="9.5" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.5"/></svg>'; bbl.innerHTML = '<span>' + sender + (isCat ? ' petted me!' : ' poked me! BWAK!') + '</span>' + ico; catTrack.appendChild(bbl); requestAnimationFrame(() => { bbl.style.opacity = '1'; bbl.style.transform = 'translateY(0) scale(1)'; }); setTimeout(() => { bbl.style.opacity = '0'; bbl.style.transform = 'translateY(-6px) scale(0.95)'; }, 3100); setTimeout(() => bbl.remove(), 3400); }; const setCatPlay66 = (st) => { cyberCat.style.animationPlayState = st; scratchPost.style.animationPlayState = st; scratchFx.style.animationPlayState = st; }; const runCatFx66 = (remoteFrom) => { clearTimeout(catIdle66); const curL = parseFloat(getComputedStyle(cyberCat).left) || 2; setCatPlay66('paused'); [['#f472b6',14,12,-8,-16],['#38bdf8',10,4,10,-12],['#c084fc',8,21,8,-10]].forEach(([col,sz,ox,dx,dy]) => { const h = el('div', 'position:absolute;bottom:24px;left:' + (curL + ox) + 'px;color:' + col + ';font-size:' + sz + 'px;font-weight:900;pointer-events:none;text-shadow:0 0 6px ' + col + ';transition:all 0.8s ease;'); h.textContent = '♥'; catTrack.appendChild(h); requestAnimationFrame(() => { h.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.2)'; h.style.opacity = '0'; }); setTimeout(() => h.remove(), 850); }); if (remoteFrom) popPetBubble66(cyberCat, true, remoteFrom); catIdle66 = setTimeout(() => setCatPlay66('running'), 900); }; cyberCat.onclick = (e) => { e.stopPropagation(); runCatFx66(''); sendPetPing66('cat'); }; cyberOrb.onclick = (e) => { e.stopPropagation(); clearTimeout(yarnIdle66); const nx = 36 + Math.floor(Math.random() * 155); cyberOrb.style.animation = 'none'; cyberOrb.style.left = nx + 'px'; cyberOrb.style.transform = 'translateY(-12px) rotate(' + (nx * 3) + 'deg)'; setTimeout(() => { cyberOrb.style.transform = 'translateY(0) rotate(' + (nx * 4) + 'deg)'; }, 240); yarnIdle66 = setTimeout(() => { cyberOrb.style.left = '134px'; cyberOrb.style.transform = ''; setTimeout(() => { cyberOrb.style.animation = 'stOrbHop 13s linear infinite'; }, 460); }, 2500); };
    const cyberChick = el('div', 'position:absolute;bottom:1px;left:248px;width:34px;height:30px;pointer-events:auto;cursor:pointer;z-index:7;transform-origin:center bottom;animation:stChickRun 13s linear infinite;'); cyberChick.innerHTML = '<svg viewBox="0 0 36 32" width="32" height="28" style="overflow:visible;filter:drop-shadow(0 2px 3px rgba(2,6,23,0.95)) drop-shadow(0 0 5px rgba(251,191,36,0.9));"><defs><radialGradient id="stChick3D" cx="48%" cy="24%" r="74%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="38%" stop-color="#f59e0b"/><stop offset="78%" stop-color="#9d174d"/><stop offset="100%" stop-color="#3b0764"/></radialGradient></defs><ellipse cx="17" cy="28" rx="9" ry="2" fill="rgba(2,6,23,0.8)"/><path d="M14 21 L12 26 L9 27" fill="none" stroke="#fb923c" stroke-width="2" stroke-linecap="round" style="transform-origin:14px 21px;animation:stChickLegB 0.24s ease-in-out infinite;"/><path d="M19 21 L21 26 L24 27" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round" style="transform-origin:19px 21px;animation:stChickLegA 0.24s ease-in-out infinite;"/><path d="M7 15 L3 11 L6 14 L2 14 L6 17 Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="0.8"/><path d="M8 16 C8 11 13 9 19 10 C21 7 23 6 25 8 C28 9 29 13 27 17 C25 21 19 23 13 22 C9 21 8 18 8 16 Z" fill="url(#stChick3D)" stroke="#fde047" stroke-width="1.3"/><path d="M21 6 C21 3 23 3 23.5 5.5 C24.5 3 26.5 3.5 26 6.5 C27.5 5 28.5 6.5 27 8 Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="0.7"/><polygon points="27.5,11.5 32.5,13 27.5,14.5" fill="#fb923c" stroke="#fef08a" stroke-width="0.7"/><path d="M26 14.8 Q27.5 18 25.5 18.2 Q24.2 17 25.2 14.8 Z" fill="#f43f5e"/><circle cx="24.5" cy="11.2" r="2.2" fill="#ffffff" stroke="#38bdf8" stroke-width="0.8"/><circle cx="25.1" cy="11.1" r="1.1" fill="#0f172a"/><circle cx="25.4" cy="10.7" r="0.45" fill="#ffffff"/><path d="M13 14 Q18 12 20 16 Q16 19 12 17 Z" fill="#fde047" stroke="#f472b6" stroke-width="0.9" style="transform-origin:14px 15px;animation:stChickWing 0.22s ease-in-out infinite;"/></svg>'; catTrack.appendChild(cyberChick); const runChickFx66 = (remoteFrom) => { if (cyberChick.dataset.busy) return; cyberChick.dataset.busy = '1'; const cx = parseFloat(getComputedStyle(cyberChick).left) || 120; cyberChick.style.animationPlayState = 'paused'; const egg = el('div', 'position:absolute;bottom:2px;left:' + (cx + 8) + 'px;width:11px;height:14px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 35% 30%,#fef9c3,#f59e0b 65%,#b45309);box-shadow:0 0 8px #fde047;pointer-events:none;z-index:6;transition:all 3.8s ease;'); catTrack.appendChild(egg); setTimeout(() => { egg.style.opacity = '0'; egg.style.transform = 'scale(0.6)'; }, 2800); setTimeout(() => egg.remove(), 3900); [['BWAK!','#fde047',11,0,-28],['✦','#f472b6',13,-14,-22],['✦','#38bdf8',11,16,-24]].forEach(([t,c,s,dx,dy]) => { const p = el('div', 'position:absolute;bottom:24px;left:' + cx + 'px;color:' + c + ';font-size:' + s + 'px;font-weight:900;pointer-events:none;text-shadow:0 0 6px ' + c + ';transition:all 0.8s ease;', t); catTrack.appendChild(p); requestAnimationFrame(() => { p.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.25)'; p.style.opacity = '0'; }); setTimeout(() => p.remove(), 850); }); if (remoteFrom) popPetBubble66(cyberChick, false, remoteFrom); const dash = cyberChick.animate([{ offset: 0, left: cx + 'px', transform: 'scaleX(-1) translateY(0) rotate(0deg)' }, { offset: 0.05, left: cx + 'px', transform: 'scaleX(-1) translateY(-28px) rotate(-32deg)' }, { offset: 0.11, left: cx + 'px', transform: 'scaleX(1) translateY(-16px) rotate(28deg)' }, { offset: 0.16, left: cx + 'px', transform: 'scaleX(-1) translateY(0) rotate(0deg)' }, { offset: 0.30, left: '22px', transform: 'scaleX(-1) translateY(0) rotate(-14deg)' }, { offset: 0.38, left: '48px', transform: 'scaleX(1) translateY(-24px) rotate(26deg)' }, { offset: 0.45, left: '72px', transform: 'scaleX(1) translateY(0) rotate(0deg)' }, { offset: 0.60, left: '195px', transform: 'scaleX(1) translateY(0) rotate(14deg)' }, { offset: 0.67, left: '185px', transform: 'scaleX(-1) translateY(-22px) rotate(-26deg)' }, { offset: 0.74, left: '160px', transform: 'scaleX(-1) translateY(0) rotate(0deg)' }, { offset: 0.86, left: '95px', transform: 'scaleX(-1) translateY(0) rotate(20deg)' }, { offset: 0.93, left: '112px', transform: 'scaleX(1) translateY(-22px) rotate(-18deg)' }, { offset: 1, left: cx + 'px', transform: 'scaleX(-1) translateY(0) rotate(0deg)' }], { duration: 4200, easing: 'ease-in-out' }); dash.onfinish = () => { cyberChick.style.animationPlayState = 'running'; delete cyberChick.dataset.busy; }; }; cyberChick.onclick = (e) => { e.stopPropagation(); runChickFx66(''); sendPetPing66('chick'); }; const checkCoopPet66 = () => { const pp = JSON.parse(localStorage.getItem('petPing66') || 'null'); if (!pp || !pp.ts || pp.ts <= lastPetTs66) return; if ((/foxy/i.test(pp.who || '')) === (/foxy/i.test(getWho()))) return; lastPetTs66 = pp.ts; localStorage.setItem('stLastPetTs66', String(lastPetTs66)); if (Date.now() - pp.ts > 45000) return; const sender = /foxy/i.test(pp.who || '') ? 'Foxysaur' : 'Maki'; if (pp.pet === 'cat') runCatFx66(sender); else runChickFx66(sender); };
    flareWrap.appendChild(catTrack);
              const ftr = el('div', 'margin-top:6px;padding-top:5px;border-top:1px solid #374151;display:flex;justify-content:space-between;font-size:10px;color:#9ca3af;');
  ftr.id = 'st-ftr';
     ftr.append(el('span', '', _0xSIG), el('span', '', 'Route Advisor v14.2'));
    p.append(ftr);

  let lastUrl66 = location.href;
  let fastTmr66 = null;
    const triggerFastScan66 = () => {
    clearTimeout(fastTmr66);
    fastTmr66 = setTimeout(() => {
      if (document.activeElement?.tagName === 'INPUT') return;
          if (p.style.display === 'block' && p.scrollTop < 120) render();
    }, 250);
  };
  setInterval(() => {
    if (location.href !== lastUrl66) {
      lastUrl66 = location.href;
      triggerFastScan66();
    }
  }, 500);
    let lastChatSnap66 = localStorage.getItem('chat66') || '';
  setInterval(() => {
    if (p.style.display === 'block' && document.activeElement?.tagName !== 'INPUT') {
      cloudSync('');
      setTimeout(() => {
        const curSnap = localStorage.getItem('chat66') || '';
        if (p.style.display === 'block' && curSnap !== lastChatSnap66) { lastChatSnap66 = curSnap; render(); }
      }, 900);
    }
  }, 3500);
    window.addEventListener('scroll', triggerFastScan66, { passive: true });
  document.addEventListener('click', (ev) => {
    if (!ev.target || !ev.target.closest('#st-w')) triggerFastScan66();
  }, { passive: true });
  if (document.body && typeof MutationObserver === 'function') {
    new MutationObserver((muts) => {
      for (let i = 0; i < muts.length; i++) {
        if (!muts[i].target || !muts[i].target.closest || !muts[i].target.closest('#st-w')) {
          triggerFastScan66();
          break;
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
        setTimeout(scan, 1000);
    if (!document.getElementById('gundam66')) {
      const mkM = (id, t, l, u) => {
        const d = document.createElement('div'); d.id = id;
        d.style.cssText = 'position:fixed;top:' + t + 'px;left:' + l + 'px;width:56px;height:68px;z-index:999990;cursor:grab;user-select:none;touch-action:none;filter:drop-shadow(0 7px 11px rgba(0,0,0,0.92)) drop-shadow(0 0 9px ' + (u ? 'rgba(244,114,182,0.6)' : 'rgba(56,189,248,0.55)') + ');';
        const p = u ? 'un' : 'gd', cR = u ? '#ec4899' : '#dc2626', cC = u ? '#f472b6' : '#eab308', cJ = u ? '#f472b6' : '#38bdf8';
        const armR = u
          ? '<rect x="55" y="47" width="24" height="5.5" rx="1.5" fill="#1e293b" stroke="#0f172a" stroke-width="1.2"/><line x1="58" y1="49.7" x2="77" y2="49.7" stroke="#f472b6" stroke-width="1.6"/>'
          : '<line x1="63.5" y1="53" x2="75" y2="15" stroke="#f43f5e" stroke-width="5.5" stroke-linecap="round"/><line x1="63.5" y1="53" x2="75" y2="15" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>';
        const fx = u
          ? '<g id="unArc66" style="opacity:0;transform-box:view-box;transform-origin:78px 49.7px;filter:drop-shadow(0 0 6px #f97316);"><path d="M78,49.7 Q105,46.5 138,49.7 Q105,53 78,49.7 Z" fill="url(#unS)" opacity="0.82"/><path d="M84,43 Q104,41 124,43 Q104,45 84,43 Z" fill="url(#unS)" opacity="0.65"/><path d="M84,56.5 Q104,58.5 124,56.5 Q104,54.5 84,56.5 Z" fill="url(#unS)" opacity="0.65"/></g><ellipse id="unArc266" cx="81" cy="49.7" rx="5" ry="14" fill="none" stroke="url(#unS2)" stroke-width="2.6" style="opacity:0;transform-box:view-box;transform-origin:81px 49.7px;"/>'
          : '<path id="gdArc66" d="M54,4 Q102,34 58,78 Q86,36 54,4 Z" fill="url(#gdS)" opacity="0.78" style="opacity:0;transform-box:view-box;transform-origin:61px 35px;filter:drop-shadow(0 0 6px #f472b6);"/><path id="gdArc266" d="M44,74 Q96,60 76,8 Q84,52 44,74 Z" fill="url(#gdS2)" opacity="0.78" style="opacity:0;transform-box:view-box;transform-origin:61px 35px;filter:drop-shadow(0 0 6px #38bdf8);"/>';
        const psy = u ? '<line x1="29" y1="50" x2="28" y2="58" stroke="#ec4899" stroke-width="2"/><line x1="51" y1="50" x2="52" y2="58" stroke="#ec4899" stroke-width="2"/><polygon points="40,8 42,16 38,16" fill="#f472b6"/>' : '';
        d.innerHTML = '<svg id="' + p + 'Fly66" width="56" height="68" viewBox="0 0 80 96" style="overflow:visible;"><defs>' +
          '<linearGradient id="' + p + 'W" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient>' +
          '<linearGradient id="' + p + 'B" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="55%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#172554"/></linearGradient>' +
          '<linearGradient id="' + p + 'S" x1="0" y1="0" x2="' + (u ? '1' : '0') + '" y2="' + (u ? '0' : '1') + '"><stop offset="0%" stop-color="rgba(255,255,255,0)"/><stop offset="28%" stop-color="' + (u ? 'rgba(254,240,138,0.85)' : 'rgba(244,114,182,0.75)') + '"/><stop offset="62%" stop-color="' + (u ? 'rgba(249,115,22,0.75)' : 'rgba(168,85,247,0.72)') + '"/><stop offset="100%" stop-color="' + (u ? 'rgba(234,88,12,0)' : 'rgba(56,189,248,0)') + '"/></linearGradient>' +
          '<linearGradient id="' + p + 'S2" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="' + (u ? 'rgba(250,204,21,0)' : 'rgba(56,189,248,0)') + '"/><stop offset="40%" stop-color="' + (u ? 'rgba(251,146,60,0.8)' : 'rgba(56,189,248,0.72)') + '"/><stop offset="75%" stop-color="' + (u ? 'rgba(254,240,138,0.85)' : 'rgba(244,114,182,0.78)') + '"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/></linearGradient>' +
          '</defs><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="' + (u ? '1.9s' : '1.7s') + '" repeatCount="indefinite"/>' +
          '<ellipse cx="31" cy="83" rx="4.2" ry="11" fill="' + cJ + '" opacity="0.45"/><ellipse cx="49" cy="83" rx="4.2" ry="11" fill="' + cJ + '" opacity="0.45"/>' +
          '<path d="M25,56 L36,56 L35,81 L24,81 ZM44,56 L55,56 L56,81 L45,81 ZM23,49 L57,49 L59,59 L21,59 Z" fill="url(#' + p + 'W)" stroke="#0f172a" stroke-width="1.3"/>' +
          '<rect x="27" y="66" width="7" height="4.5" rx="1" fill="' + (u ? '#f472b6' : '#475569') + '" stroke="#0f172a" stroke-width="1"/><rect x="46" y="66" width="7" height="4.5" rx="1" fill="' + (u ? '#f472b6' : '#475569') + '" stroke="#0f172a" stroke-width="1"/>' +
          '<path d="M22,80 L35,80 L35,85 L20,85 ZM45,80 L58,80 L60,85 L45,85 ZM37.5,49 L42.5,49 L42.5,58 L37.5,58 ZM30,43 L50,43 L52,49 L28,49 Z" fill="' + cR + '" stroke="#0f172a" stroke-width="1.2"/>' +
          '<path d="M23,30 L57,30 L54,45 L26,45 Z" fill="url(#' + p + (u ? 'W' : 'B') + ')" stroke="#0f172a" stroke-width="1.4"/>' +
          '<rect x="29" y="34" width="6.5" height="5" fill="' + cC + '"/><rect x="44.5" y="34" width="6.5" height="5" fill="' + cC + '"/>' +
          '<rect x="36.5" y="30" width="7" height="13" rx="1.5" fill="url(#' + p + 'W)" stroke="#0f172a" stroke-width="1.1"/>' + psy +
          '<g id="' + p + 'Wave66" style="transform-box:view-box;transform-origin:19px 35px;"><path d="M11,33 L22,31 L22,42 L11,41 ZM13,42 L20,42 L20,54 L13,54 Z" fill="url(#' + p + 'W)" stroke="#0f172a" stroke-width="1.3"/><path d="M6,37 L14,34 L14,61 L10,66 L6,61 Z" fill="' + cR + '" stroke="#0f172a" stroke-width="1.3"/><path d="M7.8,39 L12.4,36.8 L12.4,59.5 L10,63 L7.8,59.5 Z" fill="none" stroke="#fff" stroke-width="1.1"/><polygon points="10,45 11.3,48 10,51 8.7,48" fill="#eab308"/></g>' +
          '<g id="' + p + 'Slash66" style="transform-box:view-box;transform-origin:61px 35px;"><path d="M58,31 L69,33 L69,41 L58,42 ZM60,42 L67,42 L67,54 L60,54 Z" fill="url(#' + p + 'W)" stroke="#0f172a" stroke-width="1.3"/>' + armR + '</g>' + fx +
          '<path d="M26,15 C26,9 54,9 54,15 L52,27 L45,30 L35,30 L28,27 Z" fill="url(#' + p + 'W)" stroke="#0f172a" stroke-width="1.4"/>' +
          '<rect x="38" y="8" width="4" height="7" rx="1" fill="url(#' + p + 'W)" stroke="#0f172a" stroke-width="1.1"/><rect x="38.8" y="9" width="2.4" height="3.2" fill="#4ade80"/>' +
          '<path d="M29,19 L51,19 L49,23.5 L31,23.5 Z" fill="#0f172a"/><polygon points="31,20 37,20.6 36,22.8 30.5,22.2" fill="#4ade80"/><polygon points="49,20 43,20.6 44,22.8 49.5,22.2" fill="#4ade80"/>' +
          '<polygon points="35,24 45,24 44,28.5 36,28.5" fill="url(#' + p + 'W)" stroke="#0f172a" stroke-width="1"/><polygon points="37.5,26.8 42.5,26.8 41.8,29.5 38.2,29.5" fill="' + cR + '" stroke="#0f172a" stroke-width="1"/>' +
                    (u ? '<polygon points="40,18 37.2,6 40,3.5 42.8,6" fill="#f472b6" stroke="#0f172a" stroke-width="1.1"/><polygon points="40,18.5 23,11 36,19.8 40,17 44,19.8 57,11" fill="#f8fafc" stroke="#ec4899" stroke-width="1.1"/>' : '<polygon points="40,18.5 18,8 35,19.8 40,16.5 45,19.8 62,8" fill="#eab308" stroke="#0f172a" stroke-width="1.2"/>') + '</g></svg>';
            document.body.appendChild(d);
        const fl = document.getElementById(p + 'Fly66'), wv = document.getElementById(p + 'Wave66'), mx = Math.max(60, window.innerWidth - 78);
        if (fl && fl.animate) fl.animate(u ? [{ transform: 'translate(0px, 0px) rotate(-5deg)' }, { transform: 'translate(' + (-Math.round(mx * 0.5)) + 'px, 24px) rotate(0deg)' }, { transform: 'translate(' + (-mx) + 'px, -12px) rotate(5deg)' }, { transform: 'translate(' + (-Math.round(mx * 0.5)) + 'px, -26px) rotate(0deg)' }, { transform: 'translate(0px, 0px) rotate(-5deg)' }] : [{ transform: 'translate(0px, 0px) rotate(5deg)' }, { transform: 'translate(' + Math.round(mx * 0.5) + 'px, -22px) rotate(0deg)' }, { transform: 'translate(' + mx + 'px, 10px) rotate(-5deg)' }, { transform: 'translate(' + Math.round(mx * 0.5) + 'px, 26px) rotate(0deg)' }, { transform: 'translate(0px, 0px) rotate(5deg)' }], { duration: u ? 13500 : 12000, iterations: Infinity, easing: 'ease-in-out' });
        if (wv && wv.animate) wv.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(54deg)' }, { transform: 'rotate(24deg)' }, { transform: 'rotate(54deg)' }, { transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)' }], { duration: 3600, delay: u ? 1400 : 0, iterations: Infinity });
        let dr = false, sx = 0, sy = 0, sl = l, st2 = t;
        d.addEventListener('touchstart', (e) => { const tc = e.touches[0]; dr = false; sx = tc.clientX; sy = tc.clientY; sl = parseFloat(d.style.left) || l; st2 = parseFloat(d.style.top) || t; }, { passive: true });
        d.addEventListener('touchmove', (e) => { const tc = e.touches[0], dx = tc.clientX - sx, dy = tc.clientY - sy; if (Math.abs(dx) > 6 || Math.abs(dy) > 6) { dr = true; d.style.left = Math.max(4, Math.min(window.innerWidth - 60, sl + dx)) + 'px'; d.style.top = Math.max(45, Math.min(window.innerHeight - 85, st2 + dy)) + 'px'; } }, { passive: true });
        d.onclick = (e) => { e.stopPropagation(); if (dr) return; ['gd', 'un'].forEach(q => { const s = document.getElementById(q + 'Slash66'), a = document.getElementById(q + 'Arc66'), a2 = document.getElementById(q + 'Arc266'); if (s && s.animate) s.animate(q === 'un' ? [{ transform: 'translateX(0px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0px)' }] : [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-62deg)' }, { transform: 'rotate(74deg)' }, { transform: 'rotate(-35deg)' }, { transform: 'rotate(48deg)' }, { transform: 'rotate(0deg)' }], { duration: q === 'un' ? 450 : 850 }); if (a && a.animate) a.animate(q === 'un' ? [{ opacity: 0, transform: 'translateX(0px) scaleX(0.4)' }, { opacity: 0.9, transform: 'translateX(18px) scaleX(1.15)' }, { opacity: 0, transform: 'translateX(44px) scaleX(1.3)' }] : [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 0.82, transform: 'scale(1.3)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 600 }); if (a2 && a2.animate) a2.animate([{ opacity: 0 }, { opacity: 0, transform: 'scale(0.5)' }, { opacity: 0.85, transform: 'scale(1.35)' }, { opacity: 0, transform: 'scale(1.55)' }], { duration: 850 }); }); };
      };
      mkM('gundam66', 115, 14, false);
      mkM('unicorn66', 165, Math.max(120, window.innerWidth - 76), true);
    }
    setInterval(() => { checkArrival66(); checkCoopPet66(); if (document.activeElement?.tagName === 'INPUT') return; if (p.style.display !== 'block') scan(); }, 1000);
    setInterval(() => { if (p.style.display === 'none' && document.activeElement?.tagName !== 'INPUT') { cloudSync(''); setTimeout(render, 800); } }, 6000);
})();
