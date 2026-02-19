const test = require('node:test');
const assert = require('assert');

const sampleData = [
    { iso3: 'USD', name: 'U.S. Dollar', unit: 1, buy: 144.78, sell: 145.38, date: '2026-02-19' },
    { iso3: 'EUR', name: 'Euro', unit: 1, buy: 157.11, sell: 157.8, date: '2026-02-19' },
];

test('forex functions with mocked fetch', async t => {
    // reset any cached module
    delete require.cache[require.resolve('../dist/index.js')];

    let fetchCalls = 0;
    global.fetch = async (url, opts) => {
        fetchCalls++;
        return {
            ok: true,
            json: async () => sampleData,
        };
    };

    const forex = require('../dist/index.js');

    const all = await forex.getAllRates();
    assert.strictEqual(all.USD.name, 'U.S. Dollar');
    assert.strictEqual(all.EUR.unit, 1);
    assert.strictEqual(fetchCalls, 1, 'fetch should be called once on first load');

    const usd = await forex.getRate('usd');
    assert.deepStrictEqual(usd, all.USD);

    const npr = await forex.convert(10, 'USD', 'NPR');
    assert.strictEqual(npr, 10 * sampleData[0].buy);

    // default `to` should be NPR
    const nprDefault = await forex.convert(10, 'USD');
    assert.strictEqual(nprDefault, npr);

    // convenience wrapper
    const nprWrapper = await forex.convertToNPR(10, 'USD');
    assert.strictEqual(nprWrapper, npr);

    const eur = await forex.convert(10, 'USD', 'EUR');
    const expectedEur = (((10 * sampleData[0].buy) / sampleData[0].unit) * sampleData[1].unit) / sampleData[1].sell;
    assert.strictEqual(Number(eur.toFixed(6)), Number(expectedEur.toFixed(6)));

    // cache should prevent additional fetches
    await forex.getAllRates();
    assert.strictEqual(fetchCalls, 1, 'fetch should not be called again while cached');

    await assert.rejects(() => forex.convert(1, 'FOO', 'NPR'), { message: /Unsupported currency/ });
    await assert.rejects(() => forex.convert(1, 'NPR', 'BAR'), { message: /Unsupported currency/ });
});
