import React from 'react';
import { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { STABLECOINS } from '@/lib/data';
import { DEFAULT_COMPARE_IDS, coinCompareHref, parseCompareIds } from '@/lib/compare';
import { absoluteUrl, latestDate } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import StablecoinCompareView from '@/components/compare/StablecoinCompareView';

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const CANONICAL = absoluteUrl('/compare');

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    const hasQuery = (await searchParams).coins !== undefined;
    return {
        title: 'How Do Stablecoins Compare? Reserves, Attestations and Regulation Side by Side',
        description: 'Compare stablecoins side by side on reserve backing, attestation frequency, redemption, regulatory status and market data, with source links.',
        alternates: { canonical: CANONICAL },
        // ?coins= with 0 or 1 coin is a working state of the picker, not a page to index.
        ...(hasQuery ? { robots: { index: false, follow: true } } : {}),
    };
}

export default async function ComparePage({ searchParams }: Props) {
    const coinsParam = (await searchParams).coins;

    // Legacy ?coins=a,b links: send two or more coins to their clean pair URL.
    if (coinsParam !== undefined) {
        const ids = parseCompareIds(coinsParam);
        if (ids.length >= 2) permanentRedirect(coinCompareHref(ids));
        return <StablecoinCompareView ids={ids} heading="Compare Stablecoins" />;
    }

    // Bare /compare: the default comparison, served here with a 200.
    return (
        <>
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'WebPage',
                name: 'How Do Stablecoins Compare? Reserves, Attestations and Regulation Side by Side',
                url: CANONICAL,
                dateModified: latestDate(STABLECOINS.filter(c => DEFAULT_COMPARE_IDS.includes(c.id)).map(c => c.last_verified_at)),
            }} />
            <StablecoinCompareView ids={DEFAULT_COMPARE_IDS} heading="Compare Stablecoins" />
        </>
    );
}
