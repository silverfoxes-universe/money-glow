/*
  Money Glow: crypto exchanges by country.

  pct   = cost of a normal buy, in percent (fee plus typical spread), using the
          cheapest everyday way to buy on that exchange. See "tip".
  over  = a different pct for one coin, e.g. { USDC: 0 }
  coins = which of BTC, ETH, USDT, USDC you can buy there with local money
  kind  = "big" for the largest exchanges, "small" for the best smaller ones
  aff   = your partner (affiliate) link. Paste it here. If empty, the normal site is used.

  ESTIMATES from public fee pages and 2026 reviews. Change any line.
*/
window.EXCHANGES = {
  AU: [
    { id: "coinspot",  name: "CoinSpot",            kind: "big",   pct: 0.1,  coins: ["BTC","ETH","USDT","USDC"], tip: "Use Markets. Instant Buy costs about 1%.",       url: "https://www.coinspot.com.au/", aff: "" },
    { id: "swyftx",    name: "Swyftx",              kind: "big",   pct: 0.6,  coins: ["BTC","ETH","USDT","USDC"], tip: "Fee drops as you trade more.",                    url: "https://swyftx.com/au/", aff: "" },
    { id: "kraken-au", name: "Kraken",              kind: "big",   pct: 0.4,  coins: ["BTC","ETH","USDT","USDC"], tip: "Use Kraken Pro. The simple buy costs more.",      url: "https://www.kraken.com/en-au", aff: "" },
    { id: "cb-au",     name: "Coinbase",            kind: "big",   pct: 0.6,  coins: ["BTC","ETH","USDT","USDC"], tip: "Use Advanced. Simple buy can cost 2% or more.",   url: "https://www.coinbase.com/en-au", aff: "" },
    { id: "ir",        name: "Independent Reserve", kind: "small", pct: 0.5,  coins: ["BTC","ETH","USDT","USDC"], tip: "Sydney based since 2013. Good for big amounts.",  url: "https://www.independentreserve.com/au", aff: "" },
    { id: "coinjar",   name: "CoinJar",             kind: "small", pct: 0.1,  coins: ["BTC","ETH","USDT","USDC"], tip: "Use CoinJar Exchange. The app buy costs about 1%.", url: "https://www.coinjar.com/au", aff: "" },
    { id: "btcm",      name: "BTC Markets",         kind: "small", pct: 0.85, coins: ["BTC","ETH","USDT","USDC"], tip: "Australian owned. Fee drops as you trade more.", url: "https://www.btcmarkets.net/", aff: "" }
  ],
  JP: [
    { id: "bitflyer",  name: "bitFlyer",     kind: "big",   pct: 0.15, coins: ["BTC","ETH"],         tip: "Use Lightning. The simple buy screen can cost several %.", url: "https://bitflyer.com/ja-jp/", aff: "" },
    { id: "coincheck", name: "Coincheck",    kind: "big",   pct: 0.1,  coins: ["BTC","ETH"],         tip: "Use the Exchange (取引所), not the simple buy (販売所).",   url: "https://coincheck.com/ja/", aff: "" },
    { id: "binancejp", name: "Binance Japan",kind: "big",   pct: 0.1,  coins: ["BTC","ETH"],         tip: "FSA registered. Use spot trading.",                       url: "https://www.binance.co.jp/", aff: "" },
    { id: "gmo",       name: "GMO Coin",     kind: "small", pct: 0.05, coins: ["BTC","ETH"],         tip: "Free yen deposits and withdrawals. Use the Exchange.",   url: "https://coin.z.com/jp/", aff: "" },
    { id: "bitbank",   name: "bitbank",      kind: "small", pct: 0.12, coins: ["BTC","ETH"],         tip: "Deep yen order books. Use the Exchange.",                url: "https://bitbank.cc/", aff: "" },
    { id: "sbivc",     name: "SBI VC Trade", kind: "small", pct: 0.1,  coins: ["BTC","ETH","USDC"],  tip: "One of the few places to buy USDC in Japan. Use VCTRADE Pro.", url: "https://www.sbivc.co.jp/", aff: "" }
  ],
  US: [
    { id: "cb-us",     name: "Coinbase",  kind: "big",   pct: 0.6,  over: { USDC: 0 }, coins: ["BTC","ETH","USDT","USDC"], tip: "Use Advanced. US dollar to USDC is free.", url: "https://www.coinbase.com/", aff: "" },
    { id: "kraken-us", name: "Kraken",    kind: "big",   pct: 0.4,  coins: ["BTC","ETH","USDT","USDC"], tip: "Use Kraken Pro. Not in every state.",            url: "https://www.kraken.com/", aff: "" },
    { id: "gemini",    name: "Gemini",    kind: "big",   pct: 0.4,  coins: ["BTC","ETH","USDC"],        tip: "Use ActiveTrader. Simple buy costs about 1.5%.",   url: "https://www.gemini.com/", aff: "" },
    { id: "river",     name: "River",     kind: "small", pct: 1.0,  coins: ["BTC"],                     tip: "Bitcoin only. Repeat buys can be free.",         url: "https://river.com/", aff: "" },
    { id: "strike",    name: "Strike",    kind: "small", pct: 0.99, coins: ["BTC"],                     tip: "Bitcoin only. Simple app, free withdrawals.",    url: "https://strike.me/", aff: "" },
    { id: "swan",      name: "Swan",      kind: "small", pct: 0.99, coins: ["BTC"],                     tip: "Bitcoin only. Built for regular saving.",        url: "https://www.swanbitcoin.com/", aff: "" }
  ]
};

/* Used only if live prices cannot be reached. US dollars per coin. About 4 Dec 2026. */
window.FALLBACK_COINS = { BTC: 51156, ETH: 1565, USDT: 0.999, USDC: 1.0, date: "4 Dec 2026" };
