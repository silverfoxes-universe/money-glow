/*
  Money Glow: who we compare, and how much they keep.

  pct   = how much they take from the rate or as a fee, in percent
  feeAUD = flat fee per transfer, in Australian dollars
  kind  = "small" for transfer companies, "bank" for Main Street banks
  aff   = your partner (affiliate) link. Paste it here. If empty, the normal site is used.

  These are ESTIMATES from public price surveys (late 2026).
  Banks hide most of their cost inside the rate. Change the numbers here
  any time. Nothing else needs to change.
*/
window.PROVIDERS = [
  { id: "wise",     name: "Wise",         kind: "small", pct: 0.55, feeAUD: 1.0,  url: "https://wise.com/au/", aff: "" },
  { id: "revolut",  name: "Revolut",      kind: "small", pct: 0.6,  feeAUD: 0,    url: "https://www.revolut.com/en-AU/", aff: "" },
  { id: "ofx",      name: "OFX",          kind: "small", pct: 0.8,  feeAUD: 0,    url: "https://www.ofx.com/en-au/", aff: "" },
  { id: "nab",      name: "NAB",          kind: "bank",  pct: 3.0,  feeAUD: 0,    url: "https://www.nab.com.au/" },
  { id: "commbank", name: "CommBank",     kind: "bank",  pct: 3.8,  feeAUD: 0,    url: "https://www.commbank.com.au/" },
  { id: "westpac",  name: "Westpac",      kind: "bank",  pct: 4.2,  feeAUD: 0,    url: "https://www.westpac.com.au/" },
  { id: "anz",      name: "ANZ",          kind: "bank",  pct: 4.5,  feeAUD: 12,   url: "https://www.anz.com.au/" }
];

/* Used only if the live rate sources cannot be reached.
   Units per 1 US dollar. Saved about 4 Dec 2026. */
window.FALLBACK_RATES = { USD: 1, AUD: 1.47, JPY: 155.6, date: "4 Dec 2026" };
