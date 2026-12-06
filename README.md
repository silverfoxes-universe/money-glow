# Money Glow

Who gives you the most money when you swap **Australian dollars**, **Japanese yen** and **US dollars**?

Money Glow checks today's fair price, then shows what you would get from Main Street banks (NAB, CommBank, Westpac, ANZ) and smaller companies (Wise, Revolut, OFX). Big buttons, one slider, plain words. It works on a phone, a Chromebook or a laptop.

## How to use it

1. Tap the money you **have**.
2. Tap the money you **want**.
3. Slide or type **how much**.
4. Read the big answer, or tap **Read it to me**.
5. Tap **your bank** to see how much more or less you get.

On a phone, use "Add to Home Screen" and it opens like an app. It also opens with no internet, using the last prices it saw.

## Crypto tab

Tap **Crypto** at the top (or open the link with `#crypto` on the end).

1. Tap where you **live**: Australia, Japan or USA.
2. Tap the **coin**: Bitcoin (BTC), Ethereum (ETH), Tether (USDT) or USD Coin (USDC).
3. Slide or type how much you will **spend**.

It shows the exchange that gives you the most coin, then every exchange from best to worst. Big exchanges have amber bars and the best smaller ones have pink bars. Each one has a short tip on the cheapest way to buy there.

| Country | Big exchanges | Best small exchanges |
|---|---|---|
| Australia | CoinSpot, Swyftx, Kraken, Coinbase | Independent Reserve, CoinJar, BTC Markets |
| Japan | bitFlyer, Coincheck, Binance Japan | GMO Coin, bitbank, SBI VC Trade |
| USA | Coinbase, Kraken, Gemini | River, Strike, Swan (Bitcoin only) |

Tether is not offered to the public in Japan, so that button is turned off there. In Japan, USDC is listed at SBI VC Trade only.

Coin prices are live from CoinGecko, with Coinbase as backup. Exchange costs are estimates in `exchanges.js`. Edit any line there.

Crypto prices move a lot. This is not financial advice.

## Where the numbers come from

- **Fair price (mid-market rate):** live from [open.er-api.com](https://open.er-api.com), with [frankfurter.app](https://frankfurter.app) as backup. Checked once an hour, or when you tap **Check again**.
- **Bank and company prices:** estimates in `providers.js`, based on public price surveys from late 2026. Banks mostly hide their cost inside the rate (about 3 to 5 percent). Wise, Revolut and OFX take about 0.5 to 1 percent.

These are guides, not quotes. Always check the final number in your bank or transfer app before you send money. This is not financial advice.

## Change the numbers

Open `providers.js`. Each line is one bank or company:

```js
{ id: "wise", name: "Wise", kind: "small", pct: 0.55, feeAUD: 1.0 }
```

- `pct` is how much they take, in percent
- `feeAUD` is a flat fee per transfer, in Australian dollars
- `kind` is `"small"` or `"bank"`

Add, remove or edit lines. Nothing else needs to change.

Partner links: put your affiliate link in the `aff` field of any line in `providers.js` or `exchanges.js`. The "Go to" buttons use it automatically.

## Files

| File | What it does |
|---|---|
| `index.html` | The page |
| `style.css` | Synthwave look, big buttons, phone layout |
| `app.js` | Gets live prices (async), does the maths, draws the bars, reads aloud |
| `providers.js` | Bank and company numbers |
| `exchanges.js` | Crypto exchanges by country, with costs and tips |
| `crypto.js` | Tabs, live coin prices, crypto maths |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Home-screen app and offline use |

No build step, no frameworks. Plain HTML5, CSS and JavaScript.

## Run it

- **On your computer:** open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to `http://localhost:8000`.
- **On the web (free):** in this repository on GitHub, go to **Settings > Pages**, pick the `main` branch and `/ (root)`, then save. Your link will be `https://<your-name>.github.io/money-glow/`.

## Licence

MIT
