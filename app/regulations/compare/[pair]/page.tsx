import React from 'react';
import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { REGULATORY_FRAMEWORKS } from '@/lib/data';
import { RegulatoryFramework } from '@/lib/types';
import {
    DEFAULT_ORDER,
    FEATURED_FRAMEWORK_COMPARISONS,
    MAX_FRAMEWORK_COMPARE,
    frameworkCompareHref,
} from '@/lib/regulations';
import { orderIds, pairSlug, splitPair } from '@/lib/compareUrl';
import { absoluteUrl, breadcrumbJsonLd, fitDescription, latestDate, ORGANIZATION } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import FrameworkCompareView from '@/components/regulations/FrameworkCompareView';

type Props = { params: Promise<{ pair: string }> };

// Staleness and "next deadline" depend on today's date, so re-render daily.
export const revalidate = 86400;

export function generateStaticParams() {
    return FEATURED_FRAMEWORK_COMPARISONS.map(slugs => ({ pair: pairSlug(slugs, DEFAULT_ORDER) }));
}

/** Slugs from the URL if every one is a tracked jurisdiction; null if any is not. */
function resolve(pair: string): string[] | null {
    const raw = splitPair(pair);
    if (raw.length > MAX_FRAMEWORK_COMPARE || raw.some(s => !DEFAULT_ORDER.includes(s))) return null;
    return orderIds(raw, DEFAULT_ORDER);
}

const frameworksFor = (slugs: string[]) =>
    slugs.map(s => REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === s)).filter((f): f is RegulatoryFramework => Boolean(f));
const vsOf = (fs: RegulatoryFramework[]) => fs.map(f => f.framework_short_name).join(' vs ');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { pair } = await params;
    const slugs = resolve(pair);
    if (!slugs || slugs.length < 2) return { title: 'Not Found' };
    const vs = vsOf(frameworksFor(slugs));
    const url = absoluteUrl(`/regulations/compare/${pairSlug(slugs, DEFAULT_ORDER)}`);
    return {
        title: `${vs}: How Do the Stablecoin Rules Compare?`,
        description: fitDescription(`${vs}: status, effective dates, reserve, redemption, capital and licensing rules side by side, with primary and secondary sources.`),
        alternates: { canonical: url },
        openGraph: { title: `${vs}: How Do the Stablecoin Rules Compare?`, url, type: 'article' },
    };
}

export default async function FrameworkPairPage({ params }: Props) {
    const { pair } = await params;
    const slugs = resolve(pair);
    if (!slugs) notFound();

    const canonicalSlug = pairSlug(slugs, DEFAULT_ORDER);
    // One URL per pair: reordered, repeated or upper-case slugs redirect to the canonical one.
    if (slugs.length < 2) permanentRedirect(frameworkCompareHref(slugs));
    if (pair !== canonicalSlug) permanentRedirect(`/regulations/compare/${canonicalSlug}`);

    const frameworks = frameworksFor(slugs);
    const vs = vsOf(frameworks);

    return (
        <>
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'WebPage',
                name: `${vs}: How Do the Stablecoin Rules Compare?`,
                url: absoluteUrl(`/regulations/compare/${canonicalSlug}`),
                dateModified: latestDate(frameworks.map(f => f.last_verified_at)),
                publisher: ORGANIZATION,
            }} />
            <JsonLd data={breadcrumbJsonLd([
                { name: 'Regulatory Tracker', path: '/regulations' },
                { name: 'Compare Frameworks', path: '/regulations/compare' },
                { name: vs, path: `/regulations/compare/${canonicalSlug}` },
            ])} />
            <FrameworkCompareView frameworks={frameworks} heading={vs} />
        </>
    );
}
