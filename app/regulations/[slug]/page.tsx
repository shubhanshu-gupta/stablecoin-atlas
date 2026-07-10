import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import { REGULATORY_FRAMEWORKS, STABLECOINS, JURISDICTION_ID_MAP } from '@/lib/data';
import { RegulatoryFramework } from '@/lib/types';
import styles from './detail.module.css';

const BASE_URL = 'https://stablecoinatlas.app';
const STALE_THRESHOLD_DAYS = 90;

const FLAG_MAP: Record<string, string> = {
    'singapore': '🇸🇬',
    'hong-kong': '🇭🇰',
    'japan': '🇯🇵',
    'uae': '🇦🇪',
    'european-union': '🇪🇺',
    'united-kingdom': '🇬🇧',
    'united-states': '🇺🇸',
};

function daysSince(dateStr: string): number {
    return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

function getStatusLabel(status: RegulatoryFramework['status']): string {
    switch (status) {
        case 'enforced': return 'Enforced';
        case 'in_force_transitional': return 'In Force – Transitional';
        case 'passed': return 'Passed';
        case 'proposed': return 'Proposed';
    }
}

function getStatusClass(status: RegulatoryFramework['status']): string {
    switch (status) {
        case 'enforced': return styles.statusEnforced;
        case 'in_force_transitional': return styles.statusTransitional;
        case 'passed': return styles.statusPassed;
        case 'proposed': return styles.statusProposed;
    }
}

export async function generateStaticParams() {
    return REGULATORY_FRAMEWORKS.map(f => ({ slug: f.jurisdiction_slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const framework = REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === slug);
    if (!framework) return { title: 'Not Found' };

    const canonicalUrl = `${BASE_URL}/regulations/${slug}`;
    return {
        title: `${framework.jurisdiction_name} Stablecoin Regulation: ${framework.framework_name} | Stablecoin Atlas`,
        description: framework.scope_summary,
        keywords: [
            `${framework.jurisdiction_name} stablecoin regulation`,
            framework.framework_name,
            ...framework.regulators,
            'stablecoin regulatory tracker',
        ],
        alternates: { canonical: canonicalUrl },
        openGraph: {
            title: `${framework.jurisdiction_name}: ${framework.framework_name}`,
            description: framework.scope_summary,
            type: 'article',
            url: canonicalUrl,
        },
    };
}

export default async function JurisdictionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const framework = REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === slug);
    if (!framework) notFound();

    const canonicalUrl = `${BASE_URL}/regulations/${slug}`;
    const isStale = daysSince(framework.next_review_at) > STALE_THRESHOLD_DAYS;
    const jurisdictionId = JURISDICTION_ID_MAP[slug];

    // Find stablecoins that are aligned with this jurisdiction
    const alignedStablecoins = STABLECOINS.filter(coin =>
        coin.regulatory_alignments?.some(ra => ra.jurisdiction_id === jurisdictionId)
    );

    // JSON-LD: Article
    const articleJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: `${framework.jurisdiction_name} Stablecoin Regulation: ${framework.framework_name}`,
        description: framework.scope_summary,
        url: canonicalUrl,
        author: { '@type': 'Organization', name: 'Stablecoin Atlas' },
        publisher: { '@type': 'Organization', name: 'Stablecoin Atlas', url: BASE_URL },
        dateModified: framework.next_review_at,
    };

    // JSON-LD: FAQ (requirements as FAQ)
    const faqJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
            { '@type': 'Question', name: `What are the reserve requirements under ${framework.framework_name}?`, acceptedAnswer: { '@type': 'Answer', text: framework.requirements.reserves } },
            { '@type': 'Question', name: `What are the redemption requirements under ${framework.framework_name}?`, acceptedAnswer: { '@type': 'Answer', text: framework.requirements.redemption } },
            { '@type': 'Question', name: `What are the licensing requirements under ${framework.framework_name}?`, acceptedAnswer: { '@type': 'Answer', text: framework.requirements.licensing } },
        ],
    };

    // JSON-LD: Breadcrumb
    const breadcrumbJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
            { '@type': 'ListItem', position: 2, name: 'Regulatory Tracker', item: `${BASE_URL}/regulations` },
            { '@type': 'ListItem', position: 3, name: framework.jurisdiction_name, item: canonicalUrl },
        ],
    };

    const allMilestones = [
        ...framework.milestones.map(m => ({ ...m, isDeadline: false })),
        ...framework.upcoming_deadlines.map(d => ({ ...d, source_type: 'secondary' as const, isDeadline: true })),
    ].sort((a, b) => a.date.localeCompare(b.date));

    return (
        <main className={styles.pageContainer}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

            {/* Staleness Banner */}
            {isStale && (
                <div className={styles.stalenessBanner} role="alert">
                    <span aria-hidden="true">⚠️</span>
                    This page is due for review. Data may not reflect the latest developments. Last verified: {framework.next_review_at}.
                </div>
            )}

            {/* Disclaimer */}
            <div className={styles.disclaimerBanner} role="note">
                <span>⚖️</span>
                <span><strong>Not legal advice.</strong> This page is informational only. Always verify against primary sources and consult qualified legal counsel before relying on this information.</span>
            </div>

            {/* Breadcrumb */}
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                <Link href="/regulations" className={styles.breadcrumbLink}>Regulatory Tracker</Link>
                <span className={styles.breadcrumbSeparator} aria-hidden="true">›</span>
                <span className={styles.breadcrumbCurrent}>{framework.jurisdiction_name}</span>
            </nav>

            {/* Hero */}
            <section className={styles.hero}>
                <div className={styles.heroMeta}>
                    <span className={styles.flagEmoji} aria-hidden="true">
                        {FLAG_MAP[slug] || '🌐'}
                    </span>
                    <div className={styles.heroText}>
                        <h1 className={styles.heroTitle}>{framework.jurisdiction_name}</h1>
                        <p className={styles.frameworkName}>{framework.framework_name}</p>
                    </div>
                </div>

                <div className={styles.heroBadgeRow}>
                    <span className={`${styles.statusBadge} ${getStatusClass(framework.status)}`}>
                        {getStatusLabel(framework.status)}
                    </span>
                    <span className={styles.lastVerified}>
                        Regulator(s): {framework.regulators.join(', ')}
                    </span>
                    <span className={styles.lastVerified}>
                        Next review: {framework.next_review_at}
                    </span>
                </div>

                <p className={styles.scopeSummary}>{framework.scope_summary}</p>

                <div className={styles.statusNote}>
                    {framework.status_note}
                </div>
            </section>

            {/* Requirements + Timeline */}
            <div className={styles.twoCol}>
                {/* Requirements Table */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>
                        📋 Key Requirements
                    </h2>
                    <table className={styles.reqTable} aria-label="Regulatory requirements">
                        <tbody>
                            <tr>
                                <th scope="row">Reserves</th>
                                <td>{framework.requirements.reserves}</td>
                            </tr>
                            <tr>
                                <th scope="row">Redemption</th>
                                <td>{framework.requirements.redemption}</td>
                            </tr>
                            <tr>
                                <th scope="row">Capital</th>
                                <td>{framework.requirements.capital}</td>
                            </tr>
                            <tr>
                                <th scope="row">Attestation</th>
                                <td>{framework.requirements.attestation}</td>
                            </tr>
                            <tr>
                                <th scope="row">Licensing</th>
                                <td>{framework.requirements.licensing}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Timeline */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>
                        📅 Timeline & Upcoming Deadlines
                    </h2>
                    {allMilestones.length > 0 ? (
                        <ul className={styles.timeline} aria-label="Regulatory timeline">
                            {allMilestones.map((item, i) => (
                                <li key={i} className={styles.timelineItem}>
                                    <div className={`${styles.timelineDot} ${item.isDeadline ? styles.timelineDotDeadline : ''}`} aria-hidden="true" />
                                    <div className={styles.timelineContent}>
                                        <div className={styles.timelineDate}>{item.date}{item.isDeadline ? ' ⏳' : ''}</div>
                                        <p className={styles.timelineEvent}>{item.event}</p>
                                        {'source_type' in item && (
                                            <a
                                                href={item.source_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`${styles.sourceTag} ${item.source_type === 'primary' ? styles.sourcePrimary : styles.sourceSecondary}`}
                                                aria-label={`Source: ${item.source_type}`}
                                            >
                                                {item.source_type}
                                            </a>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className={styles.emptyState}>No milestones recorded yet.</p>
                    )}
                </div>
            </div>

            {/* Licensed Issuers + Aligned Stablecoins */}
            <div className={styles.twoCol}>
                {/* Licensed Issuers */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>🏛️ Licensed / Approved Issuers</h2>
                    {framework.licensed_issuers.length > 0 ? (
                        <div className={styles.issuerList}>
                            {framework.licensed_issuers.map((issuer, i) => (
                                <div key={i} className={styles.issuerItem}>
                                    <div>
                                        {issuer.entity_page_slug ? (
                                            <Link href={`/stablecoins/${issuer.entity_page_slug}`} className={styles.issuerName} style={{ color: '#60a5fa', textDecoration: 'none' }}>
                                                {issuer.name} →
                                            </Link>
                                        ) : (
                                            <span className={styles.issuerName}>{issuer.name}</span>
                                        )}
                                        {issuer.note && (
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{issuer.note}</div>
                                        )}
                                    </div>
                                    <a href={issuer.source_url} target="_blank" rel="noopener noreferrer" className={styles.issuerDate} aria-label="Source">
                                        {issuer.license_date || 'View source'} ↗
                                    </a>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className={styles.emptyState}>No licensed issuers recorded yet.</p>
                    )}
                </div>

                {/* Aligned Stablecoins from Atlas */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>🪙 Aligned Stablecoins on Atlas</h2>
                    {alignedStablecoins.length > 0 ? (
                        <div className={styles.stablecoinLinks}>
                            {alignedStablecoins.map(coin => (
                                <Link key={coin.id} href={`/stablecoins/${coin.id}`} className={styles.stablecoinPill}>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{coin.name} ({coin.ticker})</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{coin.summary.slice(0, 80)}…</div>
                                    </div>
                                    <span className={styles.stablecoinCta}>View →</span>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className={styles.emptyState}>No stablecoins from the Atlas directory are currently aligned with this framework.</p>
                    )}
                </div>
            </div>

            {/* Primary Sources */}
            <div className={styles.card}>
                <h2 className={styles.cardTitle}>📚 Primary & Secondary Sources</h2>
                <ul className={styles.sourcesList}>
                    {framework.sources.map((src, i) => (
                        <li key={i} className={styles.sourcesItem}>
                            <a href={src} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>
                                <span aria-hidden="true">↗</span>
                                {src}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Back link */}
            <div style={{ paddingTop: '0.5rem' }}>
                <Link href="/regulations" style={{ color: '#60a5fa', textDecoration: 'none', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    ← Back to Regulatory Tracker
                </Link>
            </div>
        </main>
    );
}
