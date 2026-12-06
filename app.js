/* Money Glow app. Plain JavaScript, no build step. */
{
  const CUR = {
    AUD: { sym: "A$",  name: "Aussie dollar", say: "Australian dollars", dp: 2, x: 1 },
    JPY: { sym: "¥",   name: "Japan yen",     say: "yen",                dp: 0, x: 100 },
    USD: { sym: "US$", name: "US dollar",     say: "US dollars",         dp: 2, x: 1 }
  };
  const ORDER = ["AUD", "JPY", "USD"];
  const STEPS = [10, 20, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000];
  const QUICK = [100, 500, 1000, 5000];
  const BANKS = window.PROVIDERS.filter(p => p.kind === "bank");
  const $ = id => document.getElementById(id);

  /* ---------- saved choices ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("mg_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("mg_" + k, JSON.stringify(v)); } catch (e) {} }
  };

  const state = {
    from: store.get("from", "AUD"),
    to: store.get("to", "JPY"),
    amount: store.get("amount", 1000),
    bank: store.get("bank", "commbank"),
    rates: null,
    live: false,
    when: null
  };
  if (!CUR[state.from]) state.from = "AUD";
  if (!CUR[state.to] || state.to === state.from) state.to = ORDER.find(c => c !== state.from);

  /* ---------- number helpers ---------- */
  const fmtNum = (n, c) => n.toLocaleString("en-AU", { minimumFractionDigits: CUR[c].dp, maximumFractionDigits: CUR[c].dp });
  const fmt = (n, c) => CUR[c].sym + fmtNum(n, c);
  const sayMoney = (n, c) => Math.round(n).toLocaleString("en-AU") + " " + CUR[c].say;
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  /* ---------- live rates (async) ---------- */
  function timeout(ms) { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; }

  async function fromErApi() {
    const r = await fetch("https://open.er-api.com/v6/latest/USD", { signal: timeout(7000) });
    if (!r.ok) throw new Error("er-api " + r.status);
    const j = await r.json();
    if (!j.rates || !j.rates.AUD || !j.rates.JPY) throw new Error("er-api data");
    return { USD: 1, AUD: j.rates.AUD, JPY: j.rates.JPY };
  }
  async function fromFrankfurter() {
    const r = await fetch("https://api.frankfurter.app/latest?from=USD&to=AUD,JPY", { signal: timeout(7000) });
    if (!r.ok) throw new Error("frankfurter " + r.status);
    const j = await r.json();
    if (!j.rates || !j.rates.AUD || !j.rates.JPY) throw new Error("frankfurter data");
    return { USD: 1, AUD: j.rates.AUD, JPY: j.rates.JPY };
  }

  async function loadRates(force) {
    const cached = store.get("rates", null);
    if (!force && cached && Date.now() - cached.t < 60 * 60 * 1000) {
      useRates(cached.r, true, new Date(cached.t));
      return;
    }
    $("status").textContent = "Getting today's prices…";
    $("status").className = "status";
    try {
      const r = await Promise.any([fromErApi(), fromFrankfurter()]);
      store.set("rates", { r, t: Date.now() });
      useRates(r, true, new Date());
    } catch (e) {
      if (cached) useRates(cached.r, false, new Date(cached.t));
      else useRates(window.FALLBACK_RATES, false, null);
    }
  }

  function useRates(r, live, when) {
    state.rates = r; state.live = live; state.when = when;
    const s = $("status");
    if (live) {
      s.textContent = "Live prices. Checked at " + when.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + ".";
      s.className = "status live";
    } else if (when) {
      s.textContent = "Can't reach the internet. Using prices from " + when.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) + ".";
      s.className = "status";
    } else {
      s.textContent = "Can't reach the internet. Using saved prices from " + window.FALLBACK_RATES.date + ".";
      s.className = "status";
    }
    render();
  }

  /* ---------- the maths ---------- */
  const mid = (a, b) => state.rates[b] / state.rates[a];

  function quote(p) {
    const feeInFrom = p.feeAUD * state.rates[state.from] / state.rates.AUD;
    const left = Math.max(0, state.amount - feeInFrom);
    return left * mid(state.from, state.to) * (1 - p.pct / 100);
  }

  /* ---------- build buttons once ---------- */
  function coinButtons(el, side) {
    el.innerHTML = ORDER.map(c =>
      `<button class="coin" type="button" role="radio" data-c="${c}"><b>${CUR[c].sym}</b><span>${CUR[c].name}</span></button>`
    ).join("");
    el.addEventListener("click", e => {
      const b = e.target.closest(".coin"); if (!b) return;
      pick(side, b.dataset.c);
    });
  }

  function pick(side, c) {
    const oldFrom = state.from;
    if (side === "from") {
      if (c === state.to) state.to = state.from; // picking the same one = swap
      state.from = c;
    } else {
      if (c === state.from) state.from = state.to;
      state.to = c;
    }
    if (oldFrom !== state.from) rescaleAmount(oldFrom);
    save(); render();
  }

  function rescaleAmount(oldFrom) {
    // keep roughly the same value, then snap to a nice number
    const v = state.amount * (CUR[state.from].x / CUR[oldFrom].x);
    state.amount = v;
  }

  function buildBanks() {
    $("banks").innerHTML = BANKS.map(b =>
      `<button class="bank" type="button" role="radio" data-b="${b.id}">${esc(b.name)}</button>`
    ).join("");
    $("banks").addEventListener("click", e => {
      const b = e.target.closest(".bank"); if (!b) return;
      state.bank = b.dataset.b; save(); render();
    });
  }

  function buildQuick() {
    const f = CUR[state.from];
    $("quick").innerHTML = QUICK.map(q => `<button type="button" data-q="${q * f.x}">${fmt(q * f.x, state.from).replace(/\.00$/, "")}</button>`).join("");
  }

  /* ---------- amount input ---------- */
  function sliderIndexFor(v) {
    const base = v / CUR[state.from].x;
    let best = 0;
    STEPS.forEach((s, i) => { if (Math.abs(s - base) < Math.abs(STEPS[best] - base)) best = i; });
    return best;
  }
  function setAmount(v, fromTyping) {
    state.amount = Math.max(0, Math.min(v, 100000000));
    if (!fromTyping) $("amount").value = fmtNum(state.amount, state.from).replace(/\.00$/, "");
    $("slider").value = sliderIndexFor(state.amount);
    save(); render(true);
  }

  $("slider").addEventListener("input", e => setAmount(STEPS[+e.target.value] * CUR[state.from].x));
  $("amount").addEventListener("input", e => {
    const v = parseFloat(e.target.value.replace(/[^0-9.]/g, ""));
    setAmount(isNaN(v) ? 0 : v, true);
  });
  $("amount").addEventListener("blur", () => { $("amount").value = fmtNum(state.amount, state.from).replace(/\.00$/, ""); });
  $("quick").addEventListener("click", e => {
    const b = e.target.closest("button"); if (b) setAmount(+b.dataset.q);
  });
  $("swap").addEventListener("click", () => {
    const old = state.from;
    [state.from, state.to] = [state.to, state.from];
    rescaleAmount(old); save(); render();
  });
  $("refresh").addEventListener("click", () => loadRates(true));

  /* ---------- read aloud ---------- */
  let lastSpeech = "";
  $("talk").addEventListener("click", () => {
    try {
      if (!("speechSynthesis" in window)) { $("talk").textContent = "Sorry, this device can't talk"; return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(lastSpeech);
      u.rate = 0.9; u.lang = "en-AU";
      speechSynthesis.speak(u);
    } catch (e) {}
  });

  function save() {
    store.set("from", state.from); store.set("to", state.to);
    store.set("amount", state.amount); store.set("bank", state.bank);
  }

  /* ---------- draw everything ---------- */
  function render(skipInput) {
    // buttons
    document.querySelectorAll("#fromCoins .coin").forEach(b => b.setAttribute("aria-checked", b.dataset.c === state.from));
    document.querySelectorAll("#toCoins .coin").forEach(b => b.setAttribute("aria-checked", b.dataset.c === state.to));
    document.querySelectorAll(".bank").forEach(b => b.setAttribute("aria-checked", b.dataset.b === state.bank));
    $("fromSym").textContent = CUR[state.from].sym;
    buildQuick();
    if (!skipInput) {
      $("amount").value = fmtNum(state.amount, state.from).replace(/\.00$/, "");
      $("slider").value = sliderIndexFor(state.amount);
    }
    if (!state.rates) return;

    const to = state.to;
    const list = window.PROVIDERS.map(p => ({ p, v: quote(p) })).sort((a, b) => b.v - a.v);
    const best = list[0], worst = list[list.length - 1];
    const top = best.v || 1;
    // bars zoom in on the gap, so a few percent is easy to see
    const base = worst.v - (best.v - worst.v) * 0.6;
    const bw = v => best.v === worst.v ? 100 : 25 + 75 * (v - base) / (best.v - base);

    // answer
    $("bestName").textContent = best.p.name;
    $("bestGet").textContent = fmt(best.v, to);
    $("go").href = best.p.aff || best.p.url;
    $("go").textContent = "Go to " + best.p.name + " ↗";
    const gap = best.v - worst.v;
    $("saveLine").innerHTML = state.amount > 0
      ? `That is <b>${esc(fmt(gap, to))}</b> more than ${esc(worst.p.name)}.`
      : "Type how much money you have.";

    // my bank vs best
    const bank = list.find(x => x.p.id === state.bank) || list.find(x => x.p.kind === "bank");
    const diff = best.v - bank.v;
    const w = v => Math.max(45, Math.round(bw(v)));
    $("vs").innerHTML = `
      <div class="vsrow"><span class="who">${esc(best.p.name)}</span>
        <div class="vsbar good" style="width:${w(best.v)}%">${esc(fmt(best.v, to))}</div></div>
      <div class="vsrow"><span class="who">${esc(bank.p.name)}</span>
        <div class="vsbar bad" style="width:${w(bank.v)}%">${esc(fmt(bank.v, to))}</div></div>
      <p class="vsmsg">${diff > 0
        ? `Your bank gives you <b>${esc(fmt(diff, to))}</b> less.`
        : `Your bank is the best today!`}</p>`;

    // all bars
    $("bars").innerHTML = list.map(({ p, v }) => `
      <li>
        <div class="row"><span>${esc(p.name)}<span class="tagpill k-${p.kind}">${p.kind === "bank" ? "bank" : "small company"}</span></span>
          <span class="money">${esc(fmt(v, to))}</span></div>
        <div class="track"><div class="fill k-${p.kind}" style="width:${bw(v).toFixed(1)}%"></div></div>
        ${p.kind === "small" ? `<a class="link" href="${esc(p.aff || p.url)}" target="_blank" rel="noopener sponsored">Go to ${esc(p.name)} ↗</a>` : ""}
      </li>`).join("");

    // rate tiles
    const pairs = [["AUD", "JPY"], ["AUD", "USD"], ["USD", "JPY"]];
    $("rates").innerHTML = pairs.map(([a, b]) => {
      const r = mid(a, b);
      const shown = b === "JPY" ? r.toFixed(1) : r.toFixed(3);
      return `<div class="rate"><span class="a">1 ${CUR[a].sym} =</span><span class="b">${CUR[b].sym}${shown}</span></div>`;
    }).join("");

    // words for read-aloud
    lastSpeech = state.amount > 0
      ? `${best.p.name} is best. For ${sayMoney(state.amount, state.from)}, you get about ${sayMoney(best.v, to)}. ` +
        (diff > 0 ? `${bank.p.name} gives you about ${sayMoney(diff, to)} less.` : `Your bank is the best today.`)
      : "Please type how much money you have.";
  }

  /* ---------- start ---------- */
  coinButtons($("fromCoins"), "from");
  coinButtons($("toCoins"), "to");
  buildBanks();
  render();
  loadRates(false);

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
