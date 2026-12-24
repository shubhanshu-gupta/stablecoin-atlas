import React from 'react';
import { Metadata } from 'next';
import RegulationsClient from './RegulationsClient';
import { REGULATORY_FRAMEWORKS } from '@/lib/data';
import { isStale, latestVerification, todayISO, upcomingDeadlines } from '@/lib/regulations';
import { fitDescription, monthYear } from '@/lib/seo';

const DEADLINE_WINDOW_DAYS = 90;

const BASE_URL = 'https://stablecoinatlas.app';

// Staleness depends on today's date, so re-render daily rather than freezing it at build time.
export const revalidate = 86400;

const count = (s: string) => REGULATORY_FRAMEWORKS.filter(f => f.status === s).length;
const DESCRIPTION = fitDescription(
    `${count('enforced')} of ${REGULATORY_FRAMEWORKS.length} major jurisdictions enforce a stablecoin framework and ${count('passed')} have passed one. Status, rules and sources for each, verified ${monthYear(latestVerification(REGULATORY_FRAMEWORKS))}.`
);

export const metadata: Metadata = {
    title: 'Which Countries Regulate Stablecoins? Global Regulation Tracker',
    description: DESCRIPTION,
    keywords: ['stablecoin regulation by country', 'GENIUS Act vs MiCA', 'MAS stablecoin framework requirements', 'HKMA stablecoin license', 'stablecoin regulatory tracker', 'MiCA regulation', 'FCA stablecoin'],
    alternates: { canonical: `${BASE_URL}/regulations` },
    openGraph: {
        title: 'Stablecoin Regulatory Tracker | Stablecoin Atlas',
        description: 'Track stablecoin regulation across 7 jurisdictions with primary-source links. EU, US, Singapore, Hong Kong, Japan, UK, UAE.',
        type: 'website',
        url: `${BASE_URL}/regulations`,
    },
};

export default function RegulationsPage() {
    // JSON-LD: Dataset
    const datasetJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name: 'Stablecoin Regulatory Tracker',
        description: 'Status, requirements, milestones, and primary-source documentation for stablecoin regulatory frameworks across 7 jurisdictions.',
        url: `${BASE_URL}/regulations`,
        keywords: ['stablecoin', 'regulation', 'MiCA', 'GENIUS Act', 'MAS', 'HKMA', 'FCA', 'CBUAE', 'FSA'],
        creator: { '@type': 'Organization', name: 'Stablecoin Atlas' },
        dateModified: latestVerification(REGULATORY_FRAMEWORKS),
        hasPart: REGULATORY_FRAMEWORKS.map(f => ({
            '@type': 'CreativeWork',
            name: f.framework_name,
            description: f.scope_summary,
            url: `${BASE_URL}/regulations/${f.jurisdiction_slug}`,
            dateModified: f.last_verified_at,
        })),
    };

    // JSON-LD: BreadcrumbList
    const breadcrumbJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
            { '@type': 'ListItem', position: 2, name: 'Regulatory Tracker', item: `${BASE_URL}/regulations` },
        ],
    };

    return (
        <main>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
            <RegulationsClient
                frameworks={REGULATORY_FRAMEWORKS}
                staleSlugs={REGULATORY_FRAMEWORKS.filter(f => isStale(f)).map(f => f.jurisdiction_slug)}
                deadlines={upcomingDeadlines(REGULATORY_FRAMEWORKS, { fromDate: todayISO(), withinDays: DEADLINE_WINDOW_DAYS })}
                deadlineWindowDays={DEADLINE_WINDOW_DAYS}
            />
        </main>
    );
}
