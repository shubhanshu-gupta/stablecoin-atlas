import React from 'react';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { STABLECOINS, COMPANIES } from '@/lib/data';
import { getMarketData, MarketData } from '@/lib/api/marketData';
import { DEFAULT_COMPARE_IDS, parseCompareIds, canonicalCompareIds } from '@/lib/compare';
import ComparisonTable from '@/components/compare/ComparisonTable';
import CompareSelector from '@/components/compare/CompareSelector';
import styles from '@/components/stablecoin/entity.module.css';

const BASE_URL = 'https://stablecoinatlas.app';

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    const ids = parseCompareIds((await searchParams).coins);

    if (ids.length === 0) {
        return {
            title: 'Compare Stablecoins',
            description: 'Compare leading stablecoins by reserve backing, market cap, regulatory status, and more.',
            alternates: { canonical: `${BASE_URL}/compare?coins=${canonicalCompareIds(DEFAULT_COMPARE_IDS).join(',')}` },
        };
    }

    // Title follows the user's order; canonical uses one fixed order so reorderings don't compete in search.
    const tickers = ids.map(id => STABLECOINS.find(c => c.id === id)!.ticker);
    const titleStr = tickers.join(' vs ');
    const canonicalUrl = `${BASE_URL}/compare?coins=${canonicalCompareIds(ids).join(',')}`;

    return {
        title: `Compare ${titleStr}`,
        description: `Compare ${titleStr} on reserve backing, attestation frequency, and regulatory compliance.`,
        alternates: { canonical: canonicalUrl },
        openGraph: { title: `${titleStr}: Stablecoin Comparison`, url: canonicalUrl, type: 'website' },
    };
}

export default async function ComparePage({ searchParams }: Props) {
    const coinsParam = (await searchParams).coins;

    // No selection at all: send the default comparison to its own shareable URL.
    if (coinsParam === undefined) {
        redirect(`/compare?coins=${DEFAULT_COMPARE_IDS.join(',')}`);
    }

    const ids = parseCompareIds(coinsParam);
    const selectedCoins = ids.map(id => STABLECOINS.find(c => c.id === id)!);

    // Fetch market data concurrently
    const marketDataPromises = selectedCoins.map(c => getMarketData(c.id));
    const marketDataResults = await Promise.all(marketDataPromises);

    const marketDataMap: Record<string, MarketData> = {};
    selectedCoins.forEach((coin, idx) => {
        marketDataMap[coin.id] = marketDataResults[idx];
    });

    return (
        <main className={styles.pageContainer}>
            <header style={{ marginBottom: '2rem' }}>
                <h1 className={styles.entityName} style={{ marginBottom: '0.5rem' }}>
                    Compare Stablecoins
                </h1>
                <p className={styles.entitySummary}>
                    Analyze side-by-side differences in reserve backing, regulatory alignment, and market performance.
                </p>
            </header>

            <CompareSelector 
                allCoins={STABLECOINS.map(c => ({ id: c.id, name: c.name, ticker: c.ticker }))} 
                selectedIds={selectedCoins.map(c => c.id)} 
            />

            <ComparisonTable 
                stablecoins={selectedCoins} 
                companies={COMPANIES} 
                marketDataMap={marketDataMap} 
            />

            {/* PRD Mandated Disclaimer */}
            <div className={styles.disclaimerText} style={{ marginTop: '2rem' }}>
                <p>
                    <strong>Disclaimer:</strong> This website and all content is provided for informational and educational purposes only and does not constitute financial, investment, legal, tax, or accounting advice. 
                    Nothing on this site is an offer, solicitation, or recommendation to buy, sell, or use any cryptoasset or stablecoin. 
                    Cryptoassets can be high-risk; transfers may be irreversible; and laws vary by jurisdiction. Always do your own research and consult qualified professionals where appropriate.
                    Availability and regulatory status may change; users are responsible for compliance with local laws and platform terms.
                </p>
            </div>
        </main>
    );
}
