import React from 'react';
import { Metadata } from 'next';
import DirectoryClient from './DirectoryClient';
import { STABLECOINS, COMPANIES, CORRIDORS } from '@/lib/data';
import JsonLd from '@/components/JsonLd';
import { absoluteUrl, latestDate, ORGANIZATION } from '@/lib/seo';
import { coinLabel } from '@/lib/seoContent';

const DESCRIPTION = `${STABLECOINS.length} stablecoins with their issuer, reserve backing, attestations and regulatory status in the US, EU, UK, Singapore, Hong Kong, Japan and UAE.`;

export const metadata: Metadata = {
    title: `Which Stablecoins Are Regulated? Directory of ${STABLECOINS.length} Stablecoins`,
    description: DESCRIPTION,
    alternates: { canonical: absoluteUrl('/stablecoins') },
    openGraph: {
        title: `Which Stablecoins Are Regulated? Directory of ${STABLECOINS.length} Stablecoins`,
        description: DESCRIPTION,
        type: 'website',
        url: absoluteUrl('/stablecoins'),
    }
};

export default function StablecoinsDirectoryPage() {
    // Dataset of the directory; each coin is a WebPage part (hasPart takes CreativeWork, which FinancialProduct is not).
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name: 'Stablecoin Directory',
        description: 'A directory of fiat-backed, crypto-backed and synthetic stablecoins, detailing each issuer, reserve mechanism, attestation practice, regulatory alignment and chain support.',
        url: absoluteUrl('/stablecoins'),
        keywords: ['stablecoin', ...STABLECOINS.map(c => c.ticker)],
        creator: ORGANIZATION,
        dateModified: latestDate(STABLECOINS.map(c => c.last_verified_at)),
        hasPart: STABLECOINS.map(coin => ({
            '@type': 'WebPage',
            name: coinLabel(coin),
            description: coin.summary,
            url: absoluteUrl(`/stablecoins/${coin.id}`),
            dateModified: coin.last_verified_at,
        }))
    };

    return (
        <main>
            <JsonLd data={jsonLd} />
            
            <DirectoryClient 
                stablecoins={STABLECOINS}
                companies={COMPANIES}
                corridors={CORRIDORS}
            />
        </main>
    );
}
