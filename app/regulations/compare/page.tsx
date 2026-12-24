import React from 'react';
import { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { REGULATORY_FRAMEWORKS } from '@/lib/data';
import { RegulatoryFramework } from '@/lib/types';
import { DEFAULT_FRAMEWORK_SELECTION, MAX_FRAMEWORK_COMPARE, frameworkCompareHref } from '@/lib/regulations';
import { absoluteUrl, breadcrumbJsonLd, latestDate } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import FrameworkCompareView from '@/components/regulations/FrameworkCompareView';

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const CANONICAL = absoluteUrl('/regulations/compare');
const TITLE = 'How Do Stablecoin Rules Compare? GENIUS Act vs MiCA and More';

/** Valid, de-duplicated slugs from a legacy `?j=` value, in the order given. */
function parseSelection(param: string | string[]): string[] {
    const valid = new Set(REGULATORY_FRAMEWORKS.map(f => f.jurisdiction_slug));
    const raw = String(param).split(',').map(s => s.trim().toLowerCase());
    return [...new Set(raw)].filter(s => valid.has(s)).slice(0, MAX_FRAMEWORK_COMPARE);
}

const frameworksFor = (slugs: string[]) =>
    slugs.map(s => REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === s)).filter((f): f is RegulatoryFramework => Boolean(f));

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    const hasQuery = (await searchParams).j !== undefined;
    return {
        title: TITLE,
        description: 'Stablecoin rules side by side for the US, EU, UK, Singapore, Hong Kong, Japan and UAE: status, reserves, redemption, capital and licensing.',
        alternates: { canonical: CANONICAL },
        // ?j= with 0 or 1 jurisdiction is a working state of the picker, not a page to index.
        ...(hasQuery ? { robots: { index: false, follow: true } } : {}),
    };
}

export default async function CompareFrameworksPage({ searchParams }: Props) {
    const param = (await searchParams).j;

    // Legacy ?j=a,b links: send two or more jurisdictions to their clean pair URL.
    if (param !== undefined) {
        const slugs = parseSelection(param);
        if (slugs.length >= 2) permanentRedirect(frameworkCompareHref(slugs));
        return <FrameworkCompareView frameworks={frameworksFor(slugs)} heading="Compare Frameworks" />;
    }

    const frameworks = frameworksFor(DEFAULT_FRAMEWORK_SELECTION);
    return (
        <>
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'WebPage',
                name: TITLE,
                url: CANONICAL,
                dateModified: latestDate(frameworks.map(f => f.last_verified_at)),
            }} />
            <JsonLd data={breadcrumbJsonLd([
                { name: 'Regulatory Tracker', path: '/regulations' },
                { name: 'Compare Frameworks', path: '/regulations/compare' },
            ])} />
            <FrameworkCompareView frameworks={frameworks} heading="Compare Frameworks" />
        </>
    );
}
