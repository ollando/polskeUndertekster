(() => {
  'use strict';
  if (window.__undertekster) return;
  window.__undertekster = true;

  // ---------- Språk: [kode, eget navn, norsk navn] ----------
  const LANGS = [
    ["en", "English", "engelsk"],
    ["zh", "简体中文", "kinesisk, forenklet"],
    ["zh-Hant", "繁體中文", "kinesisk, tradisjonell"],
    ["hi", "हिन्दी", "hindi"],
    ["es", "Español", "spansk"],
    ["ar", "العربية", "arabisk"],
    ["fr", "Français", "fransk"],
    ["bn", "বাংলা", "bengali"],
    ["pt", "Português", "portugisisk"],
    ["id", "Bahasa Indonesia", "indonesisk"],
    ["ru", "Русский", "russisk"],
    ["de", "Deutsch", "tysk"],
    ["ja", "日本語", "japansk"],
    ["mr", "मराठी", "marathi"],
    ["vi", "Tiếng Việt", "vietnamesisk"],
    ["te", "తెలుగు", "telugu"],
    ["tr", "Türkçe", "tyrkisk"],
    ["ta", "தமிழ்", "tamil"],
    ["ko", "한국어", "koreansk"],
    ["it", "Italiano", "italiensk"],
    ["th", "ไทย", "thai"],
    ["kn", "ಕನ್ನಡ", "kannada"],
    ["pl", "Polski", "polsk"],
    ["uk", "Українська", "ukrainsk"],
    ["nl", "Nederlands", "nederlandsk"],
    ["ro", "Română", "rumensk"],
    ["cs", "Čeština", "tsjekkisk"],
    ["el", "Ελληνικά", "gresk"],
    ["hu", "Magyar", "ungarsk"],
    ["sv", "Svenska", "svensk"],
    ["he", "עברית", "hebraisk"],
    ["bg", "Български", "bulgarsk"],
    ["da", "Dansk", "dansk"],
    ["fi", "Suomi", "finsk"],
    ["sk", "Slovenčina", "slovakisk"],
    ["hr", "Hrvatski", "kroatisk"],
    ["lt", "Lietuvių", "litauisk"],
    ["sl", "Slovenščina", "slovensk"]
  ];
  // Slås på automatisk den dagen Chrome støtter dem.
  const LATER = [
    ["ur", "اردو", "urdu"],
    ["fa", "فارسی", "persisk"],
    ["pa", "ਪੰਜਾਬੀ", "punjabi"],
    ["sw", "Kiswahili", "swahili"],
    ["jv", "Basa Jawa", "javanesisk"],
    ["gu", "ગુજરાતી", "gujarati"],
    ["ml", "മലയാളം", "malayalam"],
    ["ha", "Hausa", "hausa"],
    ["tl", "Tagalog", "tagalog"],
    ["am", "አማርኛ", "amharisk"],
    ["ms", "Bahasa Melayu", "malayisk"],
    ["my", "မြန်မာ", "burmesisk"]
  ];
  const NAME = new Map([...LANGS, ...LATER].map(([c, , n]) => [c, n.split(',')[0]]));
  const RTL = /^(ar|he|fa|ur)$/;

  // ---------- Innstillinger ----------
  const S = { size: 34, lift: 90, min: false, lang: 'pl' };
  try { Object.assign(S, JSON.parse(localStorage.getItem('nrkPolsk') || '{}')); } catch {}
  if (!NAME.has(S.lang)) S.lang = 'pl';
  const save = () => { try { localStorage.setItem('nrkPolsk', JSON.stringify(S)); } catch {} };

  // ---------- Skjermbilde ----------
  const el = (tag, css, text) => {
    const e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text) e.textContent = text;
    return e;
  };
  const host = el('div', 'all:initial;position:fixed;inset:0;width:100vw;height:100vh;margin:0;padding:0;border:0;background:transparent;pointer-events:none;overflow:visible;z-index:2147483647');
  host.setAttribute('popover', 'manual');
  const root = host.attachShadow({ mode: 'open' });
  const box = el('div', 'position:fixed;transform:translateX(-50%);text-align:center;font-family:Arial,sans-serif;font-weight:600;line-height:1.35;color:#fff');
  const line = el('span', 'background:rgba(0,0,0,.82);padding:.12em .4em;border-radius:.15em;-webkit-box-decoration-break:clone;box-decoration-break:clone');
  line.id = 'oversatt';
  box.append(line);
  const panel = el('div', 'position:fixed;top:12px;left:50%;transform:translateX(-50%);display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;width:max-content;max-width:94vw;background:#14202e;color:#fff;padding:8px 12px;border-radius:10px;font:14px Arial,sans-serif;pointer-events:auto;transition:opacity .3s;box-shadow:0 2px 12px #0008');
  const status = el('span', 'margin:0 6px;max-width:460px', 'Velg språk og kilde:');
  status.id = 'status';
  const btn = (id, text, fn, title) => {
    const b = el('button', 'font:600 14px Arial,sans-serif;padding:7px 11px;border:0;border-radius:7px;background:#dce9f7;color:#0b1826;cursor:pointer', text);
    b.id = id; if (title) b.title = title;
    b.addEventListener('click', fn);
    return b;
  };
  const say = t => { status.textContent = t; wake(); };
  const pick = el('select', 'font:600 14px Arial,sans-serif;padding:6px 8px;border:0;border-radius:7px;background:#fff;color:#0b1826;max-width:230px');
  pick.id = 'sprak'; pick.title = 'Språk på undertekstene'; pick.setAttribute('aria-label', pick.title);
  const opt = ([c, own, no]) => { const o = el('option', '', `${own} (${no})`); o.value = c; return o; };
  pick.append(...[...LANGS].sort((a, b) => a[2].localeCompare(b[2], 'nb')).map(opt));
  const later = el('optgroup'); later.label = 'Støttes ikke av Chrome ennå';
  later.append(...LATER.map(l => { const o = opt(l); o.disabled = true; return o; }));
  pick.append(later);
  pick.value = S.lang;
  pick.addEventListener('change', () => { pick.blur(); setLang(pick.value); });
  if ('Translator' in self) for (const o of [...later.children])
    Translator.availability({ sourceLanguage: 'no', targetLanguage: o.value })
      .then(a => { if (a !== 'unavailable') { o.disabled = false; later.before(o); if (S.lang === o.value) pick.value = o.value; } if (!later.children.length) later.remove(); })
      .catch(() => {});
  panel.append(status, pick,
    btn('tekst', 'Undertekster', () => begin('tekst'), 'Oversetter de norske undertekstene i spilleren'),
    btn('lyd', 'Lyd', () => begin('lyd'), 'Tolker lyden i fanen'),
    btn('mik', 'Mikrofon', () => begin('mik'), 'Lytter med mikrofonen'),
    btn('stopp', 'Stopp', () => { stop(); say('Stoppet. Velg kilde:'); }),
    btn('mindre', 'A−', () => { S.size = Math.max(16, S.size - 4); save(); }, 'Mindre tekst'),
    btn('storre', 'A+', () => { S.size = Math.min(90, S.size + 4); save(); }, 'Større tekst'),
    btn('opp', '↑', () => { S.lift = Math.min(600, S.lift + 20); save(); }, 'Flytt teksten opp'),
    btn('ned', '↓', () => { S.lift = Math.max(0, S.lift - 20); save(); }, 'Flytt teksten ned'),
    btn('skjul', '×', () => { S.min = true; save(); wake(); }, 'Gjør panelet lite'));
  const pill = btn('vis', S.lang.toUpperCase(), () => { S.min = false; save(); wake(); }, 'Åpne undertekster');
  pill.style.cssText += ';position:fixed;top:12px;right:12px;pointer-events:auto;transition:opacity .3s';
  panel.style.display = pill.style.display = 'none';   // vises først når siden har en video
  root.append(box, panel, pill);

  // Popover ligger i topplaget, også over fullskjerm. Chrome gjør alt utenfor
  // fullskjermelementet uklikkbart, så panelet flyttes inn i det.
  const raise = () => {
    try { if (host.matches(':popover-open')) host.hidePopover(); host.showPopover(); } catch {}
  };
  const place = () => {
    let fs = document.fullscreenElement;
    while (fs && fs.shadowRoot && fs.shadowRoot.fullscreenElement) fs = fs.shadowRoot.fullscreenElement;
    if (fs && fs.tagName !== 'VIDEO') {
      fs.append(host); raise();
      if (host.getClientRects().length) return;
    }
    document.documentElement.append(host); raise();
  };
  place();
  document.addEventListener('fullscreenchange', () => { place(); wake(); });
  // Klikk i panelet skal ikke pause videoen.
  for (const t of ['click', 'dblclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'keydown', 'keyup'])
    for (const e of [panel, pill]) e.addEventListener(t, x => x.stopPropagation());

  let idle, mode = null, video = null;
  const fade = on => {
    for (const e of [panel, pill]) { e.style.opacity = on ? 1 : 0; e.style.pointerEvents = on ? 'auto' : 'none'; }
  };
  function wake() {
    fade(true);
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (root.activeElement === pick) { idle = setTimeout(() => { pick.blur(); wake(); }, 10000); return; }   // menyen er åpen
      if (mode || (video && !video.paused)) fade(false);
    }, 5000);
  }
  addEventListener('mousemove', wake, { passive: true, capture: true });

  // ---------- Oversettelse ----------
  let translator = null, active = null;     // active = språket translator oversetter til
  const cache = new Map();
  async function getTranslator() {
    const lang = S.lang;
    if (translator && active === lang) return;
    if (!('Translator' in self)) throw new Error('Denne nettleseren mangler oversetteren. Bruk Google Chrome på PC eller Mac, oppdatert til nyeste versjon.');
    const pair = { sourceLanguage: 'no', targetLanguage: lang };
    const a = await Translator.availability(pair);
    if (a === 'unavailable') throw new Error(`Chrome kan ikke oversette norsk til ${NAME.get(lang)} på denne maskinen.`);
    if (a !== 'available') say(`Laster ned språkpakke for ${NAME.get(lang)} (bare første gang) …`);
    const t = await Translator.create({
      ...pair,
      monitor(m) { m.addEventListener('downloadprogress', e => { if (S.lang === lang) say(`Laster ned språkpakke: ${Math.round(e.loaded * 100)} %`); }); }
    });
    if (S.lang !== lang) { t.destroy?.(); return getTranslator(); }   // byttet språk underveis
    translator?.destroy?.();
    translator = t; active = lang; cache.clear();
    line.lang = lang; line.dir = RTL.test(lang) ? 'rtl' : 'ltr';
  }
  const ready = () => say(`Undertekster på ${NAME.get(active)} ✓`);
  async function setLang(lang) {
    S.lang = lang; save();
    pill.textContent = lang.toUpperCase();
    if (!mode) { say('Velg kilde:'); return; }
    try {
      await getTranslator();
      if (!mode || S.lang !== lang) return;
      last = ''; show(''); ready();
    } catch (e) {
      if (S.lang !== lang) return;
      if (active) { S.lang = pick.value = active; save(); pill.textContent = active.toUpperCase(); }
      say(e.name === 'NotAllowedError' ? 'Chrome trenger et nytt klikk. Velg språket en gang til.' : e.message);
    }
  }
  function translate(text) {
    if (!cache.has(text)) {
      if (cache.size > 800) cache.delete(cache.keys().next().value);
      const p = translator.translate(text);
      p.catch(() => cache.delete(text));
      cache.set(text, p);
    }
    return cache.get(text);
  }
  let seq = 0, shownSeq = 0, clearTimer;
  async function show(text, { tail = false, hold = 0 } = {}) {
    const n = ++seq;
    clearTimeout(clearTimer);
    if (!text) { shownSeq = n; line.textContent = ''; return; }
    const lang = active;
    let out;
    try { out = await translate(text); } catch { if (lang === active) say('En setning kunne ikke oversettes.'); return; }
    if (!mode || lang !== active || n < shownSeq) return;      // nyere tekst er allerede vist
    shownSeq = n;
    if (tail) {
      const w = out.split(/\s+/);
      if (/^(zh|ja|th)/.test(lang)) { if (out.length > 60) out = '…' + [...out].slice(-60).join(''); }   // skrives uten mellomrom
      else if (w.length > 18) out = '… ' + w.slice(-18).join(' ');
    }
    line.textContent = out;
    if (hold) { clearTimeout(clearTimer); clearTimer = setTimeout(() => { line.textContent = ''; }, hold); }
  }

  // ---------- Finn video og undertekster ----------
  function* deep(node) {                    // går også inn i åpne shadow roots
    for (const e of node.querySelectorAll('*')) {
      if (e === host) continue;
      yield e;
      if (e.shadowRoot) yield* deep(e.shadowRoot);
    }
  }
  const area = v => { const r = v.getBoundingClientRect(); return r.width * r.height; };
  let subEls = [], lastScan = 0;
  const SUB = /subtitle|caption|undertekst|teksting|text-track|texttrack|timedtext|cue/i;
  const CLOCK = 'time,[role=timer],[role=slider],[role=progressbar],[class*=duration i],[class*=progress i],[class*=timeline i]';
  const OTHER = /^(en|sv|da|fi|is|de|fr|es|pl|it|pt|nl|uk|ru|ar)([-a-z]|$)/i;   // spor på andre språk hoppes over
  const UI = 'button,a,label,select,input,li,[role=menu],[role=dialog],[role=radio],[role=menuitem],[role=menuitemradio]';
  function scan() {
    lastScan = Date.now();
    const vids = [], subs = [];
    for (const e of deep(document)) {
      if (e.tagName === 'VIDEO') vids.push(e);
      else {
        const id = [e.localName, e.getAttribute('class'), e.id, e.getAttribute('data-testid'), e.getAttribute('part')].join(' ');
        if (SUB.test(id) && !e.closest(UI)) subs.push(e);
      }
    }
    video = vids.sort((a, b) => area(b) - area(a))[0] || null;
    subEls = subs;
  }
  const clean = t => t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  function pickTrack() {
    if (!video) return null;
    const score = t =>
      (/^(no|nb|nn)/i.test(t.language) || /norsk/i.test(t.label) ? 8 : 0) +
      (t.cues && t.cues.length ? 4 : 0) +
      (t.mode === 'showing' ? 2 : 0) -
      (t.kind === 'forced' || /tvungen|forced|fremmedspråk|utenlandsk/i.test(t.label) ? 6 : 0);
    return [...video.textTracks]
      .filter(t => t.kind !== 'metadata' && t.kind !== 'chapters' && !OTHER.test(t.language))
      .sort((a, b) => score(b) - score(a))[0] || null;
  }
  function domText() {
    if (!video) return '';
    const v = video.getBoundingClientRect();
    const hits = subEls.filter(e => {
      if (!e.isConnected || e.querySelector(UI)) return false;
      const t = e.innerText;
      if (!t || t.length > 260 || !/\p{L}/u.test(t)) return false;   // uten bokstaver: klokke, varighet o.l.
      if (e.matches(CLOCK)) return false;
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      return r.width && x > v.left && x < v.right && y > v.top && y < v.bottom &&
        (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true }));
    });
    const outer = hits.filter(e => !hits.some(o => o !== e && o.contains(e)));
    return clean(outer.map(e => e.innerText).join(' '));
  }
  let trackVideo = null, trackSrc = '';     // videoen der undertekstsporet har vist seg å virke
  let last = '', startedAt = 0, found = false;
  function readSubs() {
    let text = '';
    const t = pickTrack();
    if (t) {
      if (t.mode === 'disabled') t.mode = 'hidden';
      const act = t.activeCues ? [...t.activeCues] : [];
      text = [...new Set(act.map(c => clean(c.text || '')))].filter(Boolean).join(' ');
      if (t.cues) {                          // oversett neste replikker på forhånd
        let n = 0;
        for (const c of t.cues) {
          if (c.startTime > video.currentTime && c.text && clean(c.text)) {
            if (act.length <= 1) translate(clean(c.text)).catch(() => {});
            if (++n >= 4) break;
          }
        }
      }
    }
    if (text) { trackVideo = video; trackSrc = video.currentSrc; }
    // Virker sporet, betyr tomt spor at ingen snakker. Da skal ikke siden leses.
    const works = t && trackVideo === video && video && trackSrc === video.currentSrc;
    if (!text && !works) text = domText();
    if (text && !found) { found = true; ready(); }
    if (!found && Date.now() - startedAt > 25000) {
      startedAt = Infinity;
      say('Fant ingen undertekster. Slå på norsk teksting i spilleren, eller trykk «Lyd».');
    }
    if (text !== last) { last = text; show(text); }
  }

  // ---------- Talegjenkjenning ----------
  let rec = null, stream = null, recTimer = null;
  function startSpeech(track) {
    const SR = self.SpeechRecognition || self.webkitSpeechRecognition;
    if (!SR) throw new Error('Nettleseren mangler talegjenkjenning. Bruk Google Chrome.');
    const r = rec = new SR();
    r.lang = 'nb-NO'; r.continuous = true; r.interimResults = true;
    let lastInterim = 0, fatal = false;
    r.onresult = e => {
      if (rec !== r) return;
      const cur = e.results[e.results.length - 1];
      const text = clean(cur[0].transcript);
      if (!text) return;
      if (!cur.isFinal && Date.now() - lastInterim < 600) return;
      lastInterim = Date.now();
      if (!found) { found = true; ready(); }
      show(text, { tail: true, hold: 7000 });
    };
    r.onerror = e => {
      if (rec !== r || e.error === 'no-speech' || e.error === 'aborted') return;
      if (e.error === 'network') { say('Talegjenkjenningen mangler nett. Prøver igjen …'); return; }
      fatal = true; stop();
      say(e.error === 'not-allowed' ? 'Chrome fikk ikke tilgang til lyden. Trykk «Lyd» eller «Mikrofon» igjen og velg Tillat.' : 'Talegjenkjenningen stoppet: ' + e.error);
    };
    const go = () => { try { track ? r.start(track) : r.start(); } catch (x) { stop(); say('Fikk ikke startet talegjenkjenning: ' + x.message); } };
    r.onend = () => { if (rec === r && !fatal) recTimer = setTimeout(() => { if (rec === r) go(); }, 300); };
    go();
  }

  // ---------- Start og stopp ----------
  function stop() {
    mode = null; last = '';
    clearTimeout(recTimer);
    const r = rec; rec = null;
    if (r) try { r.abort(); } catch {}
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    show('');
  }
  let run = 0;
  async function begin(kind) {
    const me = ++run;
    stop();
    try {
      let track = null;
      if (kind === 'lyd') {                  // må komme rett etter klikket
        say('Velg denne fanen, og la «Del lyd» stå på.');
        const s = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 1 }, audio: true, preferCurrentTab: true, selfBrowserSurface: 'include', systemAudio: 'include'
        });
        if (me !== run) { s.getTracks().forEach(t => t.stop()); return; }
        stream = s;
        track = s.getAudioTracks()[0];
        if (!track) throw new Error('Lyden ble ikke delt. Trykk «Lyd» igjen og slå på «Del lyd».');
        track.addEventListener('ended', () => { if (stream === s) { stop(); say('Lyddelingen ble avsluttet.'); } });
      }
      say('Starter …');
      await getTranslator();
      if (me !== run) return;
      mode = kind; found = false; startedAt = Date.now();
      if (kind === 'tekst') { scan(); say('Leter etter undertekster …'); }
      else { say('Lytter …'); startSpeech(track); }
    } catch (e) {
      if (me !== run) return;
      stop();
      say(e.name === 'NotAllowedError' ? 'Chrome trenger et nytt klikk eller en tillatelse. Prøv knappen en gang til.' : e.message);
    }
  }
  setInterval(() => {
    if (!host.isConnected) place();
    if (Date.now() - lastScan > (mode === 'tekst' ? 1500 : 3000) || (video && !video.isConnected)) scan();
    const r = video ? video.getBoundingClientRect() : { left: 0, width: innerWidth, bottom: innerHeight };
    const on = mode || (video && area(video) > 60000);
    panel.style.display = on && !S.min ? 'flex' : 'none';
    pill.style.display = on && S.min ? 'block' : 'none';
    const bottom = Math.min(innerHeight, r.bottom);
    box.style.left = r.left + r.width / 2 + 'px';
    box.style.width = r.width * 0.86 + 'px';
    box.style.bottom = innerHeight - bottom + S.lift + 'px';
    box.style.fontSize = S.size + 'px';
    if (mode === 'tekst') readSubs();
  }, 150);
})();
