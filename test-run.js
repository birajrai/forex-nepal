const forex = require('./dist/index.js');

(async () => {
    try {
        const usd = await forex.getRate('USD');
        console.log('USD:', usd);

        const converted = await forex.convert(10, 'USD', 'NPR');
        console.log('10 USD in NPR:', converted);
    } catch (err) {
        console.error('Test error:', err.message || err);
        process.exit(1);
    }
})();
