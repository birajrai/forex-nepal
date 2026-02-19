# forex-nepal

Simple forex rates for Nepal from Nepal Rastra Bank.

## Install

npm install forex-nepal

## Usage

# forex-nepal

Simple, zero-dependency library that fetches forex rates from the Nepal Rastra Bank (NRB) and exposes a tiny, predictable API.

Key points:

- Zero runtime dependencies — works on Node.js 18+ (native `fetch`).
- In-memory cache with a 30 minute TTL.
- Minimal API: `getAllRates()`, `getRate(code)`, `convert(amount, from, to)`.

## Install

```bash
npm install forex-nepal
```

## Usage (CommonJS)

```js
const forex = require('forex-nepal');

(async () => {
    const usd = await forex.getRate('USD');
    console.log('USD:', usd);

    const all = await forex.getAllRates();

    const npr = await forex.convert(100, 'USD', 'NPR');
    console.log('100 USD in NPR:', npr);
})();
```

## API

- `getAllRates()` → Promise<Record<string, Rate>> — returns normalized rates keyed by ISO3 code.
- `getRate(code)` → Promise<Rate|null> — returns a single rate or `null` when missing.
- `convert(amount, from, to)` → Promise<number> — converts `amount` from `from` to `to` using NRB buy/sell rates and `unit`.
- `getAllRates()` → Promise<Record<string, Rate>> — returns normalized rates keyed by ISO3 code.
- `getRate(code)` → Promise<Rate|null> — returns a single rate or `null` when missing.
- `convert(amount, from, to = 'NPR')` → Promise<number> — converts `amount` from `from` to `to` using NRB buy/sell rates and `unit`. The `to` parameter defaults to `NPR` for convenience.
- `convertToNPR(amount, from)` → Promise<number> — convenience wrapper that converts `amount` from `from` to NPR.

Type `Rate` shape:

```json
{
    "name": "U.S. Dollar",
    "unit": 1,
    "buy": 144.78,
    "sell": 145.38,
    "date": "YYYY-MM-DD"
}
```

## Caching

Results are cached in-memory for 30 minutes per process. In serverless or multi-process environments each instance will cache independently.

## Tests

Run the included unit tests (no external test deps):

```bash
npm test
```

## Contributing

Feel free to open issues or PRs on GitHub: https://github.com/birajrai/forex-nepal

## License

MIT — see `LICENSE`.

## Notes

This package intentionally keeps the API tiny and dependency-free. For heavy production use consider adding shared caching (Redis) or request retries/timeouts depending on your environment.
