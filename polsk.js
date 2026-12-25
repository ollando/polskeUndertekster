(() => {
  'use strict';
  if (window.__undertekster) return;
  window.__undertekster = true;

  // ---------- Språk: [kode, eget navn, norsk navn] ----------
  const LANGS = [
    ["no", "Norsk", "norsk"],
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
  const NAME = new Map([...LANGS, ...LATER].map(([c, , n]) => [c, n]));
  const RTL = /^(ar|he|fa|ur)$/;
  const SPEECH = { no: 'nb-NO', en: 'en-US', zh: 'zh-CN', 'zh-Hant': 'zh-TW', hi: 'hi-IN', ar: 'ar-EG', bn: 'bn-BD', pt: 'pt-BR', ja: 'ja-JP', mr: 'mr-IN', vi: 'vi-VN', te: 'te-IN', ta: 'ta-IN', ko: 'ko-KR', kn: 'kn-IN', uk: 'uk-UA', cs: 'cs-CZ', el: 'el-GR', sv: 'sv-SE', he: 'he-IL', da: 'da-DK', sl: 'sl-SI' };
  const ISO3 = { nor: 'no', nob: 'no', nno: 'no', nb: 'no', nn: 'no', iw: 'he', eng: 'en', swe: 'sv', dan: 'da', fin: 'fi', pol: 'pl', deu: 'de', ger: 'de', spa: 'es', fra: 'fr', fre: 'fr', ita: 'it', por: 'pt', nld: 'nl', dut: 'nl', rus: 'ru', ukr: 'uk', ara: 'ar', zho: 'zh', chi: 'zh', jpn: 'ja', kor: 'ko', tur: 'tr' };
  const norm = code => {                    // språkkode fra spilleren -> kode i listen, ellers null
    if (!code) return null;
    if (/^zh-(hant|tw|hk)/i.test(code)) return 'zh-Hant';
    const b = code.toLowerCase().split(/[-_]/)[0], c = ISO3[b] || b;
    return LANGS.some(l => l[0] === c) ? c : null;
  };

  // ---------- Innstillinger ----------
  const S = { size: 34, lift: 90, min: false, src: 'auto', lang: 'pl' };
  try { Object.assign(S, JSON.parse(localStorage.getItem('undertekster') || '{}')); } catch {}
  if (!NAME.has(S.lang)) S.lang = 'pl';
  S.src = 'auto';                           // huskes ikke, for neste video kan ha et annet språk
  const save = () => { try { localStorage.setItem('undertekster', JSON.stringify(S)); } catch {} };

  // ---------- Grensesnitt ----------
  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in e ? e[k] = v : e.setAttribute(k, v);
    e.append(...kids);
    return e;
  };
  const icon = (...paths) => {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    for (const d of paths) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p); }
    return s;
  };
  const css = new CSSStyleSheet();
  css.replaceSync(`
    * { box-sizing: border-box; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
    #boks { position: fixed; transform: translateX(-50%); text-align: center; line-height: 1.4; font-weight: 500; color: #fff; }
    #oversatt { background: rgba(0,0,0,.74); padding: .1em .45em; border-radius: .2em; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
    #oversatt:empty { display: none; }
    #ui { position: fixed; top: 16px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 8px; width: max-content; max-width: 94vw; transition: opacity .25s; color: #f4f4f5; font-size: 13px; }
    #ui[hidden], #vis[hidden], #valg[hidden], #status[hidden] { display: none; }
    .flate { background: rgba(20,20,22,.94); border: 1px solid rgba(255,255,255,.1); border-radius: 12px; box-shadow: 0 8px 28px rgba(0,0,0,.35); }
    #linje { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px; padding: 6px; }
    svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; display: block; }
    #pil { color: #a1a1aa; padding: 0 2px; }
    button, select { font-size: 13px; font-weight: 500; color: inherit; background: transparent; border: 0; border-radius: 8px; height: 32px; cursor: pointer; }
    select { appearance: none; field-sizing: content; max-width: 210px; padding: 0 26px 0 10px; text-overflow: ellipsis;
      background: no-repeat right 9px center / 10px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6' fill='none' stroke='%23a1a1aa' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1 1l4 4 4-4'/%3E%3C/svg%3E"); }
    option, optgroup { background: #18181b; color: #f4f4f5; }
    option:disabled { color: #71717a; }
    button { padding: 0 11px; }
    button.ikon { width: 32px; padding: 0; display: grid; place-items: center; color: #a1a1aa; }
    button:hover, select:hover { background-color: rgba(255,255,255,.08); color: #fff; }
    button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }
    button[aria-pressed=true] { background: #f4f4f5; color: #18181b; }
    .strek { width: 1px; height: 18px; background: rgba(255,255,255,.14); margin: 0 4px; }
    #status { padding: 6px 12px; font-size: 12.5px; line-height: 1.4; color: #d4d4d8; max-width: 460px; text-align: center; border-radius: 9px; }
    #melding { position: fixed; top: 16px; left: 50%; transform: translateX(-50%); padding: 10px 16px; max-width: 80vw; font-size: 14px; color: #f4f4f5; }
    #melding[hidden] { display: none; }
    #valg { padding: 12px 16px; display: grid; grid-template-columns: auto 180px; gap: 10px 16px; align-items: center; }
    input { accent-color: #f4f4f5; width: 100%; margin: 0; cursor: pointer; }
    #vis { position: fixed; top: 16px; right: 16px; display: flex; align-items: center; gap: 6px; padding: 0 12px; color: #f4f4f5; transition: opacity .25s; }
    #vis:hover { background: rgba(39,39,42,.97); }
  `);

  const line = el('span', { id: 'oversatt' });
  const box = el('div', { id: 'boks' }, line);
  const status = el('div', { id: 'status', className: 'flate', role: 'status' });
  const btn = (id, title, onclick, ...kids) => el('button', { id, title, 'aria-label': title, type: 'button', onclick }, ...kids);
  const MODES = {
    tekst: ['Undertekster', 'Oversett undertekstene i spilleren'],
    lyd: ['Lyd', 'Tolk og oversett lyden i fanen'],
    mik: ['Mikrofon', 'Lytt med mikrofonen og oversett']
  };
  const modeBtn = {};
  for (const [k, [text, title]] of Object.entries(MODES)) {
    modeBtn[k] = el('button', { id: k, title, type: 'button', textContent: text, onclick: () => {
      if (mode === k && !needClick) { stop(); say('Stoppet', 2000); } else begin(k);
    } });
  }

  const sorted = [...LANGS].sort((a, b) => a[2].localeCompare(b[2], 'nb'));
  const opt = ([c, own]) => el('option', { value: c, textContent: own });
  const label = l => [l[0], l[1].toLowerCase() === l[2] ? l[1] : `${l[1]} (${l[2]})`];
  const autoOpt = el('option', { value: 'auto', textContent: 'Auto' });
  const from = el('select', { id: 'fra', title: 'Oversett fra', 'aria-label': 'Oversett fra' }, autoOpt, ...sorted.map(l => opt(label(l))));
  const later = el('optgroup', { label: 'Støttes ikke av Chrome ennå' }, ...LATER.map(l => { const o = opt(label(l)); o.disabled = true; return o; }));
  const to = el('select', { id: 'til', title: 'Oversett til', 'aria-label': 'Oversett til' }, ...sorted.map(l => opt(label(l))), later);
  from.value = S.src; to.value = S.lang;
  from.onchange = () => { from.blur(); S.src = from.value; save(); retarget(); };
  to.onchange = () => { to.blur(); S.lang = to.value; save(); retarget(); };
  if ('Translator' in self) for (const o of [...later.children])
    Translator.availability({ sourceLanguage: 'en', targetLanguage: o.value }).then(a => {
      if (a === 'unavailable') return;
      o.disabled = false; later.before(o);
      if (S.lang === o.value) to.value = o.value;
      if (!later.children.length) later.remove();
    }).catch(() => {});

  const slider = (id, min, max, key) => el('input', { id, type: 'range', min, max, value: S[key], oninput: e => { S[key] = +e.target.value; save(); layout(); } });
  const settings = el('div', { id: 'valg', className: 'flate', hidden: true },
    el('label', { htmlFor: 'storrelse', textContent: 'Tekststørrelse' }), slider('storrelse', 16, 80, 'size'),
    el('label', { htmlFor: 'hoyde', textContent: 'Høyde over bunnen' }), slider('hoyde', 0, 500, 'lift'));
  const sep = () => el('span', { className: 'strek' });
  const arrow = el('span', { id: 'pil' }, icon('M5 12h14', 'M13 6l6 6-6 6'));
  const gear = btn('innstillinger', 'Innstillinger', () => { settings.hidden = !settings.hidden; gear.setAttribute('aria-expanded', String(!settings.hidden)); },
    icon('M4 7h9', 'M17 7h3', 'M4 17h3', 'M11 17h9', 'M15 5a2 2 0 100 4 2 2 0 000-4z', 'M9 15a2 2 0 100 4 2 2 0 000-4z'));
  const hide = btn('skjul', 'Skjul panelet', () => { S.min = true; save(); layout(); wake(); }, icon('M6 6l12 12', 'M18 6L6 18'));
  gear.className = hide.className = 'ikon';
  const panel = el('div', { id: 'ui', hidden: true },
    el('div', { id: 'linje', className: 'flate' }, from, arrow, to, sep(), ...Object.values(modeBtn), sep(), gear, hide),
    settings, status);
  const pillText = el('span');
  const pill = btn('vis', 'Vis undertekstpanelet', () => { S.min = false; save(); layout(); wake(); }, icon('M5 12h14', 'M13 6l6 6-6 6'), pillText);
  pill.className = 'flate'; pill.hidden = true;

  let statusTimer;
  function say(text, ms = 0) {
    clearTimeout(statusTimer);
    status.textContent = text; status.hidden = !text;
    if (ms) statusTimer = setTimeout(() => { status.hidden = true; }, ms);
    wake();
  }

  const host = document.createElement('div');
  host.style.cssText = 'all:initial;position:fixed;inset:0;width:100vw;height:100vh;margin:0;padding:0;border:0;background:transparent;pointer-events:none;overflow:visible;z-index:2147483647';
  host.setAttribute('popover', 'manual');
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [css];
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
  document.addEventListener('fullscreenchange', () => { place(); wake(); });
  // Klikk og tastetrykk i panelet skal ikke styre videoen.
  for (const t of ['click', 'dblclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'keydown', 'keyup'])
    for (const e of [panel, pill]) e.addEventListener(t, x => x.stopPropagation());
  panel.addEventListener('click', () => initDetector());

  let idle, mode = null, video = null, needClick = false;
  const fade = on => {
    for (const e of [panel, pill]) { e.style.opacity = on ? 1 : 0; e.style.pointerEvents = on ? 'auto' : 'none'; }
  };
  function wake() {
    fade(true);
    clearTimeout(idle);
    idle = setTimeout(() => {
      const a = root.activeElement;
      if (a === from || a === to) { idle = setTimeout(() => { a.blur(); wake(); }, 10000); return; }   // menyen er åpen
      if (!needClick && (mode || (video && !video.paused))) { settings.hidden = true; fade(false); }
    }, 5000);
  }
  addEventListener('mousemove', wake, { passive: true, capture: true });

  const area = v => { const r = v.getBoundingClientRect(); return r.width * r.height; };
  function layout() {
    const r = video ? video.getBoundingClientRect() : { left: 0, width: innerWidth, bottom: innerHeight };
    const on = mode || (video && area(video) > 60000);
    panel.hidden = !on || S.min; pill.hidden = !on || !S.min;
    pillText.textContent = NAME.get(S.lang).replace(/^./, c => c.toUpperCase());
    for (const [k, b] of Object.entries(modeBtn)) b.setAttribute('aria-pressed', String(mode === k));
    autoOpt.textContent = detected ? `Auto (${NAME.get(detected)})` : 'Auto';
    box.style.left = r.left + r.width / 2 + 'px';
    box.style.width = r.width * 0.86 + 'px';
    box.style.bottom = innerHeight - Math.min(innerHeight, r.bottom) + S.lift + 'px';
    box.style.fontSize = S.size + 'px';
  }

  // ---------- Språkgjenkjenning ----------
  let detected = null, detector = null, detecting = false, sample = [], cand = null, votes = 0;
  function initDetector() {
    if (detector || detecting || S.src !== 'auto' || !('LanguageDetector' in self)) return;
    detecting = true;
    LanguageDetector.create().then(d => { detector = d; }).catch(() => {}).finally(() => { detecting = false; });
  }
  const source = () => S.src !== 'auto' ? S.src : detected || 'no';      // norsk til noe annet er gjenkjent
  function setDetected(lang) {
    if (lang === detected) return false;
    const before = source();
    detected = lang;
    return source() !== before;
  }
  const NORDIC = /^(no|da|sv)$/;            // ligner hverandre, så her kreves flere treff
  async function detect(text) {
    if (!detector) return;
    sample.push(text); sample = sample.slice(-6);
    const joined = sample.join(' ');
    if (joined.length < 25) return;
    let best;
    try { [best] = await detector.detect(joined); } catch { return; }
    const lang = best && best.confidence >= 0.7 ? norm(best.detectedLanguage) : null;
    if (!lang || S.src !== 'auto' || mode !== 'tekst') return;
    if (lang === source()) { cand = null; votes = 0; setDetected(lang); return; }
    votes = lang === cand ? votes + 1 : 1; cand = lang;
    const need = NORDIC.test(lang) && NORDIC.test(source()) ? 5 : !detected && best.confidence >= 0.9 ? 1 : 2;
    if (votes < need) return;
    cand = null; votes = 0;
    if (setDetected(lang)) retarget();
  }

  // ---------- Oversettelse ----------
  let translator = null, active = '';       // active = "fra>til"
  const cache = new Map();
  const pairKey = () => source() + '>' + S.lang;
  async function prepare() {
    const key = pairKey(), src = source(), lang = S.lang;
    if (translator && active === key) return;
    let t;
    if (src === lang) t = { translate: async x => x };   // allerede på riktig språk
    else {
      if (!('Translator' in self)) throw new Error('Nettleseren mangler oversetteren. Bruk Google Chrome på PC eller Mac, oppdatert til nyeste versjon.');
      const pair = { sourceLanguage: src, targetLanguage: lang }, names = `${NAME.get(src)} → ${NAME.get(lang)}`;
      const a = await Translator.availability(pair);
      if (a === 'unavailable') throw new Error(`Chrome kan ikke oversette ${names} på denne maskinen.`);
      if (a !== 'available') say(`Laster ned språkpakke: ${names}`);
      t = await Translator.create({ ...pair, monitor(m) {
        m.addEventListener('downloadprogress', e => { if (pairKey() === key) say(`Laster ned språkpakke: ${names}, ${Math.round(e.loaded * 100)} %`); });
      } });
    }
    if (pairKey() !== key) { t.destroy?.(); return prepare(); }   // språket ble byttet underveis
    translator?.destroy?.();
    translator = t; active = key; cache.clear();
    line.lang = lang; line.dir = RTL.test(lang) ? 'rtl' : 'ltr';
  }
  const ready = () => say(`${NAME.get(source())} → ${NAME.get(S.lang)}`.replace(/^./, c => c.toUpperCase()), 3000);
  async function retarget() {               // språkvalget er endret
    layout();
    if (S.src === 'auto') initDetector();
    if (!mode) return;
    const key = pairKey(), m = mode;
    needClick = true; show('');             // ikke vis tekst fra feil språk
    try {
      await prepare();
      if (mode !== m || pairKey() !== key) return;
      needClick = false; last = ''; ready();
      if (rec) { rec.lang = SPEECH[source()] || `${source()}-${source().toUpperCase()}`; try { rec.abort(); } catch {} }
    } catch (e) {
      if (mode !== m || pairKey() !== key) return;
      say(e.name === 'NotAllowedError' ? `Trykk «${MODES[m][0]}» for å laste ned ${NAME.get(source())} → ${NAME.get(S.lang)}.` : e.message);
    }
    layout();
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
    if (needClick) return;
    const key = active;
    let out;
    try { out = await translate(text); } catch { if (key === active) say('En setning kunne ikke oversettes.', 3000); return; }
    if (!mode || needClick || key !== active || n < shownSeq) return;      // nyere tekst er allerede vist
    shownSeq = n;
    if (tail) {
      const w = out.split(/\s+/);
      if (/^(zh|ja|th)/.test(S.lang)) { if (out.length > 60) out = '…' + [...out].slice(-60).join(''); }   // skrives uten mellomrom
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
  let subEls = [], lastScan = 0;
  const SUB = /subtitle|caption|undertekst|teksting|text-track|texttrack|timedtext|cue/i;
  const CLOCK = 'time,[role=timer],[role=slider],[role=progressbar],[class*=duration i],[class*=progress i],[class*=timeline i]';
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
    const auto = S.src === 'auto';
    const score = t => {
      const l = norm(t.language);
      return (auto ? (t.mode === 'showing' ? 8 : 0) + (l === 'no' || /norsk/i.test(t.label) ? 4 : 0) : l === S.src ? 8 : 0) +
        (t.cues && t.cues.length ? 2 : 0) + (t.mode === 'showing' ? 1 : 0) -
        (t.kind === 'forced' || /tvungen|forced|fremmedspråk|utenlandsk/i.test(t.label) ? 10 : 0);
    };
    return [...video.textTracks]
      .filter(t => t.kind !== 'metadata' && t.kind !== 'chapters' && (auto || !norm(t.language) || norm(t.language) === S.src))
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
    let text = '', trackLang = null;
    const t = pickTrack();
    if (t) {
      if (t.mode === 'disabled') t.mode = 'hidden';
      const act = t.activeCues ? [...t.activeCues] : [];
      text = [...new Set(act.map(c => clean(c.text || '')))].filter(Boolean).join(' ');
      if (text && S.src === 'auto') {       // sporet oppgir ofte språket selv
        trackLang = norm(t.language);
        if (trackLang && setDetected(trackLang)) { retarget(); return; }
      }
      if (t.cues && !needClick) {           // oversett neste replikker på forhånd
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
    const works = t && video && trackVideo === video && trackSrc === video.currentSrc;
    if (!text && !works) text = domText();
    if (text && !found) { found = true; if (!needClick) ready(); }
    if (!found && Date.now() - startedAt > 25000) {
      startedAt = Infinity;
      say(S.src === 'auto' ? 'Fant ingen undertekster. Slå på teksting i spilleren, eller trykk «Lyd».'
        : `Fant ingen undertekster på ${NAME.get(S.src)}. Velg Auto, eller slå på teksting i spilleren.`);
    }
    if (!text && line.textContent) show('');  // aldri la en ferdig replikk bli stående
    if (text !== last) {
      last = text;
      if (text && !trackLang && S.src === 'auto') detect(text);
      show(text);
    }
  }

  // ---------- Talegjenkjenning ----------
  let rec = null, stream = null, recTimer = null;
  function startSpeech(track) {
    const SR = self.SpeechRecognition || self.webkitSpeechRecognition;
    if (!SR) throw new Error('Nettleseren mangler talegjenkjenning. Bruk Google Chrome.');
    const r = rec = new SR();
    r.lang = SPEECH[source()] || `${source()}-${source().toUpperCase()}`;
    r.continuous = true; r.interimResults = true;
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
      say(e.error === 'not-allowed' ? 'Chrome fikk ikke tilgang til lyden. Prøv igjen og velg Tillat.'
        : e.error === 'language-not-supported' ? 'Talegjenkjenningen støtter ikke dette språket.'
        : 'Talegjenkjenningen stoppet: ' + e.error);
    };
    const go = () => { try { track ? r.start(track) : r.start(); } catch (x) { stop(); say('Fikk ikke startet talegjenkjenning: ' + x.message); } };
    r.onend = () => { if (rec === r && !fatal) recTimer = setTimeout(() => { if (rec === r) go(); }, 300); };
    go();
  }

  // ---------- Start og stopp ----------
  function stop() {
    mode = null; last = ''; needClick = false;
    clearTimeout(recTimer);
    const r = rec; rec = null;
    if (r) try { r.abort(); } catch {}
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    show(''); layout();
  }
  let run = 0;
  async function begin(kind) {
    const me = ++run;
    // Delt lyd beholdes hvis bare språkpakken manglet et klikk.
    const keep = kind === 'lyd' && stream && stream.active && (!mode || needClick) ? stream : null;
    if (keep) stream = null;
    stop();
    stream = keep;
    try {
      let track = keep && keep.getAudioTracks()[0];
      if (kind === 'lyd' && !track) {        // må komme rett etter klikket
        say('Velg denne fanen, og la deling av lyd stå på.');
        const s = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 1 }, audio: true, preferCurrentTab: true, selfBrowserSurface: 'include', systemAudio: 'include'
        });
        if (me !== run) { s.getTracks().forEach(t => t.stop()); return; }
        stream = s;
        track = s.getAudioTracks()[0];
        if (!track) { stop(); throw new Error('Lyden ble ikke delt. Prøv igjen og slå på deling av lyd.'); }
        track.addEventListener('ended', () => { if (stream === s) { stop(); say('Lyddelingen ble avsluttet.'); } });
      }
      if (kind === 'tekst') {
        scan();
        const t = S.src === 'auto' && pickTrack(), l = t && norm(t.language);
        if (l) setDetected(l);
      }
      say('Starter …');
      await prepare();
      if (me !== run) return;
      mode = kind; found = false; startedAt = Date.now(); sample = []; cand = null; votes = 0;
      if (kind === 'tekst') say(S.src === 'auto' && !('LanguageDetector' in self) ? `Språket kan ikke gjenkjennes her. Antar ${NAME.get(source())}.` : 'Leter etter undertekster …');
      else { say(`Lytter etter ${NAME.get(source())} …`); startSpeech(track); }
    } catch (e) {
      if (me !== run) return;
      if (e.name === 'NotAllowedError') say(stream ? 'Trykk «Lyd» én gang til for å laste ned språkpakken.' : 'Chrome trenger et nytt klikk eller en tillatelse. Prøv igjen.');
      else { stop(); say(e.message); }
    }
    layout();
  }

  // ---------- Feilsøking for Filmoteket ----------
  // Spilleren kan ligge i en ramme. Der kjører en egen kopi av programmet, som melder fra hit.
  const TOP = window === window.top, bornAt = Date.now();
  let frameHasVideo = false, told = false;
  if (TOP) addEventListener('message', e => { if (e.data === 'undertekster:video') { frameHasVideo = true; note.hidden = true; } });
  const note = el('div', { id: 'melding', className: 'flate', hidden: true });
  root.append(note);
  function diagnose() {
    if (!TOP) { if (video && !told) { told = true; window.top.postMessage('undertekster:video', '*'); } return; }
    if (!/(^|\.)filmoteket\.no$/.test(location.hostname)) return;
    if (video || frameHasVideo) { note.hidden = true; return; }
    const frames = [...deep(document)].filter(e => e.tagName === 'IFRAME' && area(e) > 60000);
    if (Date.now() - bornAt < 8000 || !(frames.length || /play|watch|player/i.test(location.pathname))) return;
    const hosts = frames.map(f => { try { return new URL(f.src, location.href).hostname || 'uten adresse'; } catch { return 'ukjent'; } });
    note.textContent = 'Undertekster 1.4: Fant ingen video. ' + (hosts.length ? 'Spilleren ligger i: ' + hosts.join(', ') : 'Ingen rammer på siden.');
    note.hidden = false;
  }

  status.hidden = true;
  place(); wake();
  setInterval(() => {
    if (!host.isConnected) place();
    if (Date.now() - lastScan > (mode === 'tekst' ? 1500 : 3000) || (video && !video.isConnected)) { scan(); diagnose(); }
    layout();
    if (mode === 'tekst') readSubs();
  }, 150);
})();
