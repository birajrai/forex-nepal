const API_URL = 'https://www.nrb.org.np/api/forex/v1/app-rate';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

type Rate = {
    name: string;
    unit: number;
    buy: number;
    sell: number;
    date: string;
};

type Rates = Record<string, Rate>;

type Cache = {
    data: Rates | null;
    timestamp: number;
};

let cache: Cache = {
    data: null,
    timestamp: 0,
};

async function fetchRates(): Promise<Rates> {
    const now = Date.now();

    // return cached data if still valid
    if (cache.data && now - cache.timestamp < CACHE_DURATION) {
        return cache.data;
    }

    const res = await fetch(API_URL, {
        headers: { 'User-Agent': 'forex-nepal' },
    });

    if (!res.ok) {
        throw new Error(`NRB API error: ${res.status}`);
    }

    const data = await res.json();

    const normalizedData = normalizeRates(data);

    cache = {
        data: normalizedData,
        timestamp: now,
    };

    return normalizedData;
}

function normalizeRates(data: any[]): Rates {
    const map: Rates = {};
    for (const item of data) {
        map[item.iso3] = {
            name: item.name,
            unit: Number(item.unit),
            buy: Number(item.buy),
            sell: Number(item.sell),
            date: item.date,
        };
    }
    return map;
}

export async function getAllRates(): Promise<Rates> {
    return fetchRates();
}

export async function getRate(code: string): Promise<Rate | null> {
    const rates = await getAllRates();
    return rates[code.toUpperCase()] || null;
}

export async function convert(amount: number, from: string, to: string = 'NPR'): Promise<number> {
    from = from.toUpperCase();
    to = to.toUpperCase();

    const rates = await getAllRates();

    if (from === to) return amount;

    // convert FROM currency → NPR
    let npr: number;

    if (from === 'NPR') {
        npr = amount;
    } else {
        const r = rates[from];
        if (!r) throw new Error(`Unsupported currency: ${from}`);
        npr = (amount * r.buy) / r.unit;
    }

    // convert NPR → target currency
    if (to === 'NPR') {
        return npr;
    } else {
        const r = rates[to];
        if (!r) throw new Error(`Unsupported currency: ${to}`);
        return (npr * r.unit) / r.sell;
    }
}

export async function convertToNPR(amount: number, from: string): Promise<number> {
    return convert(amount, from, 'NPR');
}
