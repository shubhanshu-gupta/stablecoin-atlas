import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { STABLECOIN_SLUG_BY_COINGECKO_ID } from '@/lib/data';

// Only successful payloads are cached (unstable_cache never stores a thrown error), so an upstream
// outage, including one during the build, can't pin a 500 in the cache for an hour. The route
// itself is dynamic; the computed payload is cached for an hour and the CDN keeps it for 5 minutes.
export const dynamic = 'force-dynamic';

const UPSTREAM_TIMEOUT_MS = 20_000;
const upstream = (url: string) => fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });

async function buildDashboard() {
        const [stablecoinsRes, chartsRes, chainsRes, cgRes] = await Promise.all([
            upstream('https://stablecoins.llama.fi/stablecoins?includePrices=true'),
            upstream('https://stablecoins.llama.fi/stablecoincharts/all'),
            upstream('https://stablecoins.llama.fi/stablecoinchains'),
            // CoinGecko only supplies the leaderboard's 24h volume: optional, so a rate limit (429) or outage
            // there leaves that column empty instead of taking the whole dashboard down.
            upstream('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=stablecoins&per_page=50')
                .catch((err: unknown) => err as Error),
        ]);

        const failedRequired = [stablecoinsRes, chartsRes, chainsRes].filter(r => !r.ok).map(r => `${r.url} → HTTP ${r.status}`);
        if (failedRequired.length) {
            throw new Error(`DefiLlama request(s) failed: ${failedRequired.join('; ')}`);
        }

        const stablecoins = await stablecoinsRes.json();
        const chartsAll = await chartsRes.json();
        const chainsAll = await chainsRes.json();
        let cgData: any[] = [];
        if (cgRes instanceof Error || !cgRes.ok) {
            console.warn(`Dashboard: CoinGecko unavailable (${cgRes instanceof Error ? cgRes.message : `HTTP ${cgRes.status}`}); 24h volume omitted`);
        } else {
            const body = await cgRes.json();
            cgData = Array.isArray(body) ? body : [];
        }

        // 1. Process KPIs
        const validCoins = stablecoins.peggedAssets?.filter((c: any) => c.circulating?.peggedUSD >= 1000) || [];

        // Sort coins by market cap descending right away
        validCoins.sort((a: any, b: any) => (b.circulating?.peggedUSD || 0) - (a.circulating?.peggedUSD || 0));

        const totalSupply = validCoins.reduce((sum: number, c: any) => sum + (c.circulating?.peggedUSD || 0), 0);
        const numStablecoins = validCoins.length;

        const largestIssuer = validCoins[0];
        const topIssuerShare = largestIssuer ? ((largestIssuer.circulating?.peggedUSD || 0) / totalSupply) * 100 : 0;
        const topIssuerName = largestIssuer?.symbol || 'N/A';

        const activeChainsCount = chainsAll.filter((chain: any) => (chain.totalCirculatingUSD?.peggedUSD || 0) > 100000000).length;

        // Changes calculation (from charts)
        const todayChart = chartsAll[chartsAll.length - 1];
        const chart7dAgo = chartsAll.length >= 8 ? chartsAll[chartsAll.length - 8] : null; // 7 days prior
        const chart30dAgo = chartsAll.length >= 31 ? chartsAll[chartsAll.length - 31] : null;

        let supplyChange7d = 0;
        let supplyChange30d = 0;

        if (todayChart && chart7dAgo) {
            const todaySupply = todayChart.totalCirculatingUSD?.peggedUSD || 0;
            const supply7dAgo = chart7dAgo.totalCirculatingUSD?.peggedUSD || todaySupply;
            supplyChange7d = supply7dAgo > 0 ? ((todaySupply - supply7dAgo) / supply7dAgo) * 100 : 0;
        }

        if (todayChart && chart30dAgo) {
            const todaySupply = todayChart.totalCirculatingUSD?.peggedUSD || 0;
            const supply30dAgo = chart30dAgo.totalCirculatingUSD?.peggedUSD || todaySupply;
            supplyChange30d = supply30dAgo > 0 ? ((todaySupply - supply30dAgo) / supply30dAgo) * 100 : 0;
        }

        const kpis = {
            totalSupply,
            supplyChange7d,
            numStablecoins,
            supplyChange30d, // assuming numStablecoins change isn't trivial to historically compute, we output the overall supply change 30d for context or compute length diff if needed
            topIssuerShare,
            topIssuerName,
            activeChainsCount,
        };

        // 2. Supply History (last 365 days by default)
        const supplyHistory = chartsAll.slice(-365).map((point: any) => ({
            date: new Date(Number(point.date) * 1000).toISOString(),
            value: point.totalCirculatingUSD?.peggedUSD || 0
        }));

        // 3. Leaderboard
        const top10Coins = validCoins.slice(0, 10);

        // 7d/30d changes come from the list's own circulatingPrevWeek / circulatingPrevMonth. We used to
        // download each coin's full history (~22MB each, ~200MB for the top 10) on every hourly refresh,
        // which is the likely reason the cached response stopped refreshing on Netlify.
        const pctChange = (now: number, before: number | undefined) =>
            before && before > 0 ? ((now - before) / before) * 100 : null;

        const leaderboard = top10Coins.map((coin: any) => {
            // Find volume from CoinGecko
            const cgCoin = cgData.find((c: any) => c.symbol.toLowerCase() === coin.symbol.toLowerCase());
            const volume24h = cgCoin ? cgCoin.total_volume : null;

            const currentSupply = coin.circulating?.peggedUSD || 0;
            const change7d = pctChange(currentSupply, coin.circulatingPrevWeek?.peggedUSD);
            const change30d = pctChange(currentSupply, coin.circulatingPrevMonth?.peggedUSD);

            // Chains where the coin currently has supply (DefiLlama's list has no `chainBalances` field).
            const chainCount = Object.values(coin.chainCirculating || {})
                .filter((c: any) => (c?.current?.peggedUSD || 0) > 0).length;

            return {
                // DefiLlama's numeric asset id: a stable row key, NOT an Atlas page slug.
                id: coin.id,
                // Atlas entity page for this coin, matched via CoinGecko id; null when the Atlas has no page.
                atlasSlug: (coin.gecko_id && STABLECOIN_SLUG_BY_COINGECKO_ID[coin.gecko_id]) || null,
                symbol: coin.symbol,
                name: coin.name,
                pegType: coin.pegType || 'peggedUSD',
                marketCap: coin.circulating?.peggedUSD || 0,
                chains: chainCount,
                price: coin.price || null,
                volume24h,
                change7d,
                change30d
            };
        });

        // 4. Chain Distribution
        // Sort chains by supply desc
        chainsAll.sort((a: any, b: any) => (b.totalCirculatingUSD?.peggedUSD || 0) - (a.totalCirculatingUSD?.peggedUSD || 0));
        const top8Chains = chainsAll.slice(0, 8);
        const otherChains = chainsAll.slice(8);

        // Convert to target shape
        const chainDistribution = top8Chains.map((chain: any) => ({
            name: chain.name,
            supply: chain.totalCirculatingUSD?.peggedUSD || 0,
        }));

        const othersSupply = otherChains.reduce((sum: number, chain: any) => sum + (chain.totalCirculatingUSD?.peggedUSD || 0), 0);
        if (othersSupply > 0) {
            chainDistribution.push({
                name: 'Others',
                supply: othersSupply,
                count: otherChains.length
            });
        }

        // 5. Peg Health
        const pegHealth = top10Coins.map((coin: any) => {
            const price = coin.price || 1; // Fallback to 1 if no price available
            // Simple deviation assuming target is $1 for USD pegs
            // For non-USD, we'd need target rate. PRD says: abs(price - targetRate) for others.
            // E.g EURC price is in USD, so to check peg we need EUR/USD rate.
            // DefiLlama 'price' is in USD. This is a known nuance. MVP: we will calculate raw deviation from 1.0 for peggedUSD.

            let devPercentage = 0;
            if (coin.pegType === 'peggedUSD' || coin.pegType === 'peggedEUR' && price) {
                // For simplicity in MVP if not USD, we report raw price, but accurate deviation relies on FX rate
                // Let's assume standard USD peg check for now as majority are USD
                if (coin.pegType === 'peggedUSD') {
                    devPercentage = Math.abs(price - 1.0) * 100;
                }
            }

            let status = 'ON PEG';
            if (devPercentage > 1.0) status = 'DEPEG ALERT';
            else if (devPercentage > 0.5) status = 'WATCH';

            return {
                id: coin.id,
                symbol: coin.symbol,
                price: price,
                devPercentage: devPercentage, // Absolute deviation
                rawDeviation: (price - 1.0) * 100, // Directional deviation (+/-)
                status: status,
                pegType: coin.pegType
            };
        });

        return {
            kpis,
            supplyHistory,
            leaderboard,
            chainDistribution,
            pegHealth,
            lastUpdatedAt: new Date().toISOString(),
        };
}

const getDashboard = unstable_cache(buildDashboard, ['dashboard-payload-v1'], { revalidate: 3600 });

export async function GET() {
    try {
        const data = await getDashboard();
        return NextResponse.json(data, {
            headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' },
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        return NextResponse.json(
            { error: 'Failed to fetch dashboard data' },
            { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } },
        );
    }
}
