import React from 'react';
import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { STABLECOINS } from '@/lib/data';
import { COIN_ORDER, FEATURED_COMPARISONS, MAX_COMPARE, coinCompareHref } from '@/lib/compare';
import { orderIds, pairSlug, splitPair } from '@/lib/compareUrl';
import { absoluteUrl, breadcrumbJsonLd, fitDescription, latestDate, ORGANIZATION } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import StablecoinCompareView from '@/components/compare/StablecoinCompareView';

type Props = { params: Promise<{ pair: string }> };

// Market data is cached daily; featured pairs are pre-rendered, others render on first request.
export const revalidate = 86400;

export function generateStaticParams() {
    return FEATURED_COMPARISONS.map(ids => ({ pair: pairSlug(ids, COIN_ORDER) }));
}

/** ids from the URL if every one is a known coin; null if any is not. */
function resolve(slug: string): string[] | null {
    const raw = splitPair(slug);
    const valid = new Set(COIN_ORDER);
    if (raw.length > MAX_COMPARE || raw.some(id => !valid.has(id))) return null;
    return orderIds(raw, COIN_ORDER);
}

const tickers = (ids: string[]) => ids.map(id => STABLECOINS.find(c => c.id === id)!.ticker).join(' vs ');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { pair } = await params;
    const ids = resolve(pair);
    if (!ids || ids.length < 2) return { title: 'Not Found' };
    const vs = tickers(ids);
    const url = absoluteUrl(`/compare/${pairSlug(ids, COIN_ORDER)}`);
    return {
        title: `${vs}: How Do They Compare on Reserves and Regulation?`,
        description: fitDescription(`${vs} side by side: reserve backing, attestations, redemption and regulatory status for each, with links to the issuers' own disclosures.`),
        alternates: { canonical: url },
        openGraph: { title: `${vs}: Stablecoin Comparison`, url, type: 'website' },
    };
}

export default async function ComparePairPage({ params }: Props) {
    const { pair } = await params;
    const ids = resolve(pair);
    if (!ids) notFound();

    const canonicalSlug = pairSlug(ids, COIN_ORDER);
    // One URL per pair: reordered, repeated or upper-case slugs redirect to the canonical one.
    if (ids.length < 2) permanentRedirect(coinCompareHref(ids));
    if (pair !== canonicalSlug) permanentRedirect(`/compare/${canonicalSlug}`);

    const vs = tickers(ids);
    const coins = STABLECOINS.filter(c => ids.includes(c.id));

    return (
        <>
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'WebPage',
                name: `${vs}: How Do They Compare on Reserves and Regulation?`,
                url: absoluteUrl(`/compare/${canonicalSlug}`),
                dateModified: latestDate(coins.map(c => c.last_verified_at)),
                publisher: ORGANIZATION,
                about: coins.map(c => ({ '@type': 'FinancialProduct', name: c.name, url: absoluteUrl(`/stablecoins/${c.id}`) })),
            }} />
            <JsonLd data={breadcrumbJsonLd([
                { name: 'Compare Stablecoins', path: '/compare' },
                { name: vs, path: `/compare/${canonicalSlug}` },
            ])} />
            <StablecoinCompareView ids={ids} heading={vs} />
        </>
    );
}
