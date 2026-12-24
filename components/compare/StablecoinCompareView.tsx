import React from 'react';
import Link from 'next/link';
import { STABLECOINS, COMPANIES } from '@/lib/data';
import { getMarketData, MarketData } from '@/lib/api/marketData';
import { COIN_ORDER, FEATURED_COMPARISONS, coinCompareHref } from '@/lib/compare';
import { orderIds } from '@/lib/compareUrl';
import ComparisonTable from '@/components/compare/ComparisonTable';
import CompareSelector from '@/components/compare/CompareSelector';
import styles from '@/components/stablecoin/entity.module.css';
import compareStyles from './compare.module.css';

/** The stablecoin comparison page body, shared by /compare and /compare/[pair]. */
export default async function StablecoinCompareView({ ids, heading }: { ids: string[]; heading: string }) {
    const selectedCoins = ids.map(id => STABLECOINS.find(c => c.id === id)!);

    const marketDataResults = await Promise.all(selectedCoins.map(c => getMarketData(c.id)));
    const marketDataMap: Record<string, MarketData> = {};
    selectedCoins.forEach((coin, idx) => {
        marketDataMap[coin.id] = marketDataResults[idx];
    });

    const ticker = (id: string) => STABLECOINS.find(c => c.id === id)?.ticker ?? id;

    return (
        <main className={styles.pageContainer}>
            <header style={{ marginBottom: '2rem' }}>
                <h1 className={styles.entityName} style={{ marginBottom: '0.5rem' }}>
                    {heading}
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

            <nav className={compareStyles.popular} aria-label="Popular comparisons">
                <span className={compareStyles.popularLabel}>Popular comparisons:</span>
                {FEATURED_COMPARISONS.map(pair => (
                    <Link key={pair.join('-')} href={coinCompareHref(pair)} className={compareStyles.popularLink}>
                        {orderIds(pair, COIN_ORDER).map(ticker).join(' vs ')}
                    </Link>
                ))}
            </nav>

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
