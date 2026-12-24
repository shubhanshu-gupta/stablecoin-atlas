import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { STABLECOINS, COMPANIES, CORRIDORS } from '@/lib/data';
import { getMarketData } from '@/lib/api/marketData';
import styles from '@/components/stablecoin/entity.module.css';
import IdentityHeader from '@/components/stablecoin/IdentityHeader';
import ReservePanel from '@/components/stablecoin/ReservePanel';
import RegulatoryAlignment from '@/components/stablecoin/RegulatoryAlignment';
import ChainSupport from '@/components/stablecoin/ChainSupport';
import MarketContext from '@/components/stablecoin/MarketContext';
import NotableEvents from '@/components/stablecoin/NotableEvents';
import RelatedNews from '@/components/stablecoin/RelatedNews';
import UsedInCorridors, { computeRelevantCorridors } from '@/components/stablecoin/UsedInCorridors';
import { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, ORGANIZATION } from '@/lib/seo';
import { coinLabel, stablecoinTitle, stablecoinDescription } from '@/lib/seoContent';

const BASE_URL = 'https://stablecoinatlas.app';
const STALE_THRESHOLD_DAYS = 60;

function daysSince(dateStr: string): number {
    const then = new Date(dateStr).getTime();
    const now = Date.now();
    return Math.floor((now - then) / (1000 * 60 * 60 * 24));
}

export async function generateStaticParams() {
    return STABLECOINS.map((coin) => ({
        slug: coin.id,
    }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const slug = (await params).slug;
    const stablecoin = STABLECOINS.find(c => c.id === slug);

    if (!stablecoin) {
        return { title: 'Not Found' };
    }

    const canonicalUrl = `${BASE_URL}/stablecoins/${slug}`;
    const description = stablecoinDescription(stablecoin);

    return {
        title: stablecoinTitle(stablecoin),
        description,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            title: `${coinLabel(stablecoin)} on Stablecoin Atlas`,
            description,
            type: 'article',
            url: canonicalUrl,
            modifiedTime: stablecoin.last_verified_at,
        },
    };
}

export default async function StablecoinEntityPage({ params }: { params: Promise<{ slug: string }> }) {
    const slug = (await params).slug;
    const stablecoin = STABLECOINS.find(c => c.id === slug);

    if (!stablecoin) {
        notFound();
    }

    const issuer = COMPANIES.find(c => c.id === stablecoin.issuer_company_id);
    const marketData = await getMarketData(stablecoin.id);
    const relevantCorridors = computeRelevantCorridors(stablecoin, CORRIDORS);
    const isStale = daysSince(stablecoin.last_verified_at) > STALE_THRESHOLD_DAYS;
    const canonicalUrl = `${BASE_URL}/stablecoins/${slug}`;

    // WebPage (carries dateModified) about the stablecoin as a FinancialProduct.
    // FinancialProduct is a Service: its issuer goes in `provider` (schema.org has no `issuer` there),
    // and there is no Offer, because market cap is not a price.
    const pageJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: stablecoinTitle(stablecoin),
        url: canonicalUrl,
        dateModified: stablecoin.last_verified_at,
        datePublished: stablecoin.created_at,
        publisher: ORGANIZATION,
        mainEntity: {
            '@type': 'FinancialProduct',
            name: stablecoin.name,
            alternateName: stablecoin.ticker,
            description: stablecoin.summary,
            category: 'Stablecoin',
            url: canonicalUrl,
            ...(issuer ? { provider: { '@type': 'Organization', name: issuer.name, url: issuer.website_url } } : {}),
        },
    };

    const breadcrumbs = breadcrumbJsonLd([
        { name: 'Stablecoins', path: '/stablecoins' },
        { name: coinLabel(stablecoin), path: `/stablecoins/${slug}` },
    ]);

    return (
        <main className={styles.pageContainer}>
            <JsonLd data={pageJsonLd} />
            <JsonLd data={breadcrumbs} />

            {/* Staleness banner */}
            {isStale && (
                <div className={styles.stalenessBanner} role="alert">
                    <span aria-hidden="true">⚠️</span>
                    This page is due for review. Data may not reflect the latest developments.
                </div>
            )}

            {/* Visual breadcrumb */}
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                <Link href="/stablecoins" className={styles.breadcrumbLink}>
                    Stablecoins
                </Link>
                <span className={styles.breadcrumbSeparator} aria-hidden="true">›</span>
                <span className={styles.breadcrumbCurrent}>
                    {stablecoin.name} ({stablecoin.ticker})
                </span>
            </nav>

            {/* Zone 1 */}
            <IdentityHeader stablecoin={stablecoin} issuer={issuer} />

            <div className={styles.zoneGrid}>
                {/* Zone 2 */}
                <ReservePanel stablecoin={stablecoin} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* Zone 3 */}
                    <RegulatoryAlignment stablecoin={stablecoin} />

                    {/* Zone 5 */}
                    <MarketContext marketData={marketData} />
                </div>
            </div>

            {/* Zone 4 */}
            <ChainSupport stablecoin={stablecoin} />

            {/* Zone 6 */}
            <NotableEvents stablecoin={stablecoin} />

            {/* Contextual panels */}
            <div className={styles.zoneGrid}>
                <UsedInCorridors stablecoin={stablecoin} relevantCorridors={relevantCorridors} />
                <RelatedNews terms={[stablecoin.ticker, stablecoin.name]} />
            </div>
        </main>
    );
}
