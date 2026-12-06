/* Money Glow: tabs + crypto checker. Plain JavaScript. */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("mg_c_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("mg_c_" + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- tabs ---------- */
  function showTab(name) {
    const crypto = name === "crypto";
    $("tab-money").hidden = crypto;
    $("tab-crypto").hidden = !crypto;
    document.querySelectorAll(".tab").forEach(t => t.setAttribute("aria-selected", t.dataset.tab === name));
    if (crypto && !started) start();
  }
  document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => {
    const name = t.dataset.tab;
    try { history.replaceState(null, "", name === "crypto" ? "#crypto" : location.pathname + location.search); } catch (e) {}
    showTab(name);
    window.scrollTo({ top: 0 });
  }));
  window.addEventListener("hashchange", () => showTab(location.hash === "#crypto" ? "crypto" : "money"));

  /* ---------- data ---------- */
  const PLACES = {
    AU: { name: "Australia", fiat: "AUD", sym: "A$",  dp: 2, say: "Australian dollars", x: 1 },
    JP: { name: "Japan",     fiat: "JPY", sym: "¥",   dp: 0, say: "yen",                x: 100 },
    US: { name: "USA",       fiat: "USD", sym: "US$", dp: 2, say: "US dollars",         x: 1 }
  };
  const COINS = {
    BTC:  { name: "Bitcoin",  dp: 6, say: "bitcoin" },
    ETH:  { name: "Ethereum", dp: 5, say: "ether" },
    USDT: { name: "Tether",   dp: 2, say: "tether" },
    USDC: { name: "USD Coin", dp: 2, say: "U S D C" }
  };
  const GECKO = { BTC: "bitcoin", ETH: "ethereum", USDT: "tether", USDC: "usd-coin" };
  const STEPS = [10, 20, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000];
  const QUICK = [100, 500, 1000, 5000];

  const s = {
    place: store.get("place", "AU"),
    coin: store.get("coin", "BTC"),
    amount: store.get("amount", 1000),
    prices: null, // prices[coin][fiat]
    live: false, when: null
  };
  if (!PLACES[s.place]) s.place = "AU";
  if (!COINS[s.coin]) s.coin = "BTC";

  const P = () => PLACES[s.place];
  const fNum = (n, dp) => n.toLocaleString("en-AU", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const fFiat = n => P().sym + fNum(n, P().dp);
  const fCoin = (n, c) => fNum(n, COINS[c].dp) + " " + c;
  const trim = t => t.replace(/\.00$/, "");
  const available = c => window.EXCHANGES[s.place].some(e => e.coins.includes(c));

  /* ---------- live prices (async) ---------- */
  const timeout = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };

  async function fromGecko() {
    const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether,usd-coin&vs_currencies=aud,jpy,usd", { signal: timeout(8000) });
    if (!r.ok) throw new Error("gecko " + r.status);
    const j = await r.json(), out = {};
    for (const c in GECKO) {
      const g = j[GECKO[c]]; if (!g || !g.usd) throw new Error("gecko data");
      out[c] = { USD: g.usd, AUD: g.aud, JPY: g.jpy };
    }
    return out;
  }
  async function fromCoinbase() {
    const r = await fetch("https://api.coinbase.com/v2/exchange-rates?currency=USD", { signal: timeout(8000) });
    if (!r.ok) throw new Error("coinbase " + r.status);
    const rates = (await r.json()).data.rates, out = {};
    for (const c in COINS) {
      const usd = 1 / parseFloat(rates[c]);
      if (!isFinite(usd)) throw new Error("coinbase data");
      out[c] = { USD: usd, AUD: usd * parseFloat(rates.AUD), JPY: usd * parseFloat(rates.JPY) };
    }
    return out;
  }
  function fallback() {
    const f = window.FALLBACK_RATES, out = {};
    for (const c in COINS) {
      const usd = window.FALLBACK_COINS[c];
      out[c] = { USD: usd, AUD: usd * f.AUD, JPY: usd * f.JPY };
    }
    return out;
  }

  async function loadPrices(force) {
    const cached = store.get("prices", null);
    if (!force && cached && Date.now() - cached.t < 10 * 60 * 1000) return use(cached.p, true, new Date(cached.t));
    $("cStatus").textContent = "Getting today's prices…"; $("cStatus").className = "status";
    try {
      const p = await Promise.any([fromGecko(), fromCoinbase()]);
      store.set("prices", { p, t: Date.now() });
      use(p, true, new Date());
    } catch (e) {
      if (cached) use(cached.p, false, new Date(cached.t)); else use(fallback(), false, null);
    }
  }
  function use(p, live, when) {
    s.prices = p; s.live = live; s.when = when;
    const el = $("cStatus");
    if (live) { el.textContent = "Live prices. Checked at " + when.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + "."; el.className = "status live"; }
    else if (when) { el.textContent = "Can't reach the internet. Using prices from " + when.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) + "."; el.className = "status"; }
    else { el.textContent = "Can't reach the internet. Using saved prices from " + window.FALLBACK_COINS.date + ". Crypto moves fast, so treat these as rough."; el.className = "status"; }
    render();
  }

  /* ---------- maths ---------- */
  function quote(ex) {
    const pct = ex.over && ex.over[s.coin] !== undefined ? ex.over[s.coin] : ex.pct;
    const price = s.prices[s.coin][P().fiat];
    return { coins: s.amount * (1 - pct / 100) / price, pct };
  }

  /* ---------- build ---------- */
  function buildButtons() {
    $("cPlaces").innerHTML = Object.entries(PLACES).map(([k, p]) =>
      `<button class="coin" type="button" role="radio" data-p="${k}"><b>${p.sym}</b><span>${p.name}</span></button>`).join("");
    $("cPlaces").addEventListener("click", e => {
      const b = e.target.closest(".coin"); if (!b) return;
      const old = P();
      s.place = b.dataset.p;
      s.amount = s.amount * P().x / old.x;
      if (!available(s.coin)) s.coin = "BTC";
      save(); render();
    });
    $("cCoins").addEventListener("click", e => {
      const b = e.target.closest(".coin"); if (!b || b.disabled) return;
      s.coin = b.dataset.c; save(); render();
    });
    $("cQuick").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setAmount(+b.dataset.q); });
    $("cSlider").addEventListener("input", e => setAmount(STEPS[+e.target.value] * P().x));
    $("cAmount").addEventListener("input", e => {
      const v = parseFloat(e.target.value.replace(/[^0-9.]/g, ""));
      setAmount(isNaN(v) ? 0 : v, true);
    });
    $("cAmount").addEventListener("blur", () => { $("cAmount").value = trim(fNum(s.amount, P().dp)); });
    $("cRefresh").addEventListener("click", () => loadPrices(true));
    $("cTalk").addEventListener("click", () => {
      try {
        if (!("speechSynthesis" in window)) return;
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(speech); u.rate = 0.9; u.lang = "en-AU";
        speechSynthesis.speak(u);
      } catch (e) {}
    });
  }
  function sliderIndex(v) {
    const base = v / P().x; let best = 0;
    STEPS.forEach((st, i) => { if (Math.abs(st - base) < Math.abs(STEPS[best] - base)) best = i; });
    return best;
  }
  function setAmount(v, typing) {
    s.amount = Math.max(0, Math.min(v, 1e9));
    if (!typing) $("cAmount").value = trim(fNum(s.amount, P().dp));
    $("cSlider").value = sliderIndex(s.amount);
    save(); render(true);
  }
  function save() { store.set("place", s.place); store.set("coin", s.coin); store.set("amount", s.amount); }

  /* ---------- draw ---------- */
  let speech = "";
  function render(skipInput) {
    document.querySelectorAll("#cPlaces .coin").forEach(b => b.setAttribute("aria-checked", b.dataset.p === s.place));
    $("cCoins").innerHTML = Object.entries(COINS).map(([k, c]) => {
      const ok = available(k);
      return `<button class="coin" type="button" role="radio" data-c="${k}" aria-checked="${k === s.coin}" ${ok ? "" : "disabled"}>
        <b>${k}</b><span>${ok ? c.name : "Not in " + P().name}</span></button>`;
    }).join("");
    $("cSym").textContent = P().sym;
    $("cQuick").innerHTML = QUICK.map(q => `<button type="button" data-q="${q * P().x}">${trim(fFiat(q * P().x))}</button>`).join("");
    if (!skipInput) { $("cAmount").value = trim(fNum(s.amount, P().dp)); $("cSlider").value = sliderIndex(s.amount); }
    $("cWhere").textContent = P().name;
    if (!s.prices) return;

    const list = window.EXCHANGES[s.place].filter(e => e.coins.includes(s.coin))
      .map(e => ({ e, ...quote(e) })).sort((a, b) => b.coins - a.coins);
    const best = list[0], worst = list[list.length - 1];
    const price = s.prices[s.coin][P().fiat];

    $("cBestName").textContent = best.e.name;
    $("cBestGet").textContent = fCoin(best.coins, s.coin);
    $("cBestFiat").textContent = "Worth about " + fFiat(best.coins * price) + " after fees.";
    const gapFiat = (best.coins - worst.coins) * price;
    $("cSave").innerHTML = list.length > 1 && s.amount > 0
      ? `That is <b>${esc(fFiat(gapFiat))}</b> more than ${esc(worst.e.name)}.`
      : (s.amount > 0 ? "" : "Type how much you want to spend.");
    $("cGo").href = best.e.aff || best.e.url;
    $("cGo").textContent = "Go to " + best.e.name + " ↗";
    $("cTip").textContent = "Tip: " + best.e.tip;

    const base = worst.coins - (best.coins - worst.coins) * 0.6;
    const bw = v => best.coins === worst.coins ? 100 : 25 + 75 * (v - base) / (best.coins - base);
    $("cBars").innerHTML = list.map(({ e, coins, pct }) => `
      <li>
        <div class="row"><span>${esc(e.name)}<span class="tagpill k-${e.kind === "big" ? "bank" : "small"}">${e.kind === "big" ? "big" : "small"}</span></span>
          <span class="money">${esc(fCoin(coins, s.coin))}</span></div>
        <div class="track"><div class="fill ${e.kind === "big" ? "k-bank" : "k-small"}" style="width:${bw(coins).toFixed(1)}%"></div></div>
        <p class="tip">${esc(pct)}% cost. ${esc(e.tip)}</p>
        <a class="link" href="${esc(e.aff || e.url)}" target="_blank" rel="noopener sponsored">Go to ${esc(e.name)} ↗</a>
      </li>`).join("");

    $("cPrices").innerHTML = Object.keys(COINS).map(c => {
      const v = s.prices[c][P().fiat];
      const dp = v >= 1000 ? 0 : (P().dp === 0 ? 1 : 2);
      return `<div class="rate"><span class="a">1 ${c} =</span><span class="b">${esc(P().sym + fNum(v, dp))}</span></div>`;
    }).join("");

    speech = s.amount > 0
      ? `${best.e.name} is best in ${P().name}. For ${Math.round(s.amount).toLocaleString("en-AU")} ${P().say}, you get about ${fNum(best.coins, Math.min(COINS[s.coin].dp, 4))} ${COINS[s.coin].say}.`
      : "Please type how much you want to spend.";
  }

  let started = false;
  function start() { started = true; buildButtons(); render(); loadPrices(false); }

  showTab(location.hash === "#crypto" ? "crypto" : "money");
}
