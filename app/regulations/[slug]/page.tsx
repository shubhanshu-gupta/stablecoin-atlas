import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import { REGULATORY_FRAMEWORKS, STABLECOINS, JURISDICTION_ID_MAP } from '@/lib/data';
import { SourceType } from '@/lib/types';
import {
    STATUS_LABELS,
    STATUS_CLASS_KEYS,
    STALE_THRESHOLD_DAYS,
    flagFor,
    frameworkCompareHref,
    isStale,
    sourceHost,
} from '@/lib/regulations';
import RelatedNews from '@/components/stablecoin/RelatedNews';
import { regulationTitle, regulationDescription, regulationFaq } from '@/lib/seoContent';
import styles from './detail.module.css';

const BASE_URL = 'https://stablecoinatlas.app';

// Staleness depends on today's date, so re-render daily rather than freezing it at build time.
export const revalidate = 86400;

const REQUIREMENT_ROWS = [
    { key: 'reserves', label: 'Reserves' },
    { key: 'redemption', label: 'Redemption' },
    { key: 'capital', label: 'Capital' },
    { key: 'attestation', label: 'Attestation' },
    { key: 'licensing', label: 'Licensing' },
] as const;

function SourceTag({ url, type }: { url: string; type: SourceType }) {
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.sourceTag} ${type === 'primary' ? styles.sourcePrimary : styles.sourceSecondary}`}
            title={url}
        >
            {type} source ↗
        </a>
    );
}

export async function generateStaticParams() {
    return REGULATORY_FRAMEWORKS.map(f => ({ slug: f.jurisdiction_slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const framework = REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === slug);
    if (!framework) return { title: 'Not Found' };

    const canonicalUrl = `${BASE_URL}/regulations/${slug}`;
    const description = regulationDescription(framework);
    return {
        title: regulationTitle(framework),
        description,
        keywords: [
            `${framework.jurisdiction_name} stablecoin regulation`,
            framework.framework_name,
            ...framework.regulators,
            'stablecoin regulatory tracker',
        ],
        alternates: { canonical: canonicalUrl },
        openGraph: {
            title: `${framework.jurisdiction_name}: ${framework.framework_name}`,
            description,
            type: 'article',
            url: canonicalUrl,
            modifiedTime: framework.last_verified_at,
        },
    };
}

export default async function JurisdictionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const framework = REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === slug);
    if (!framework) notFound();

    const canonicalUrl = `${BASE_URL}/regulations/${slug}`;
    const stale = isStale(framework);
    const jurisdictionId = JURISDICTION_ID_MAP[slug];

    // Stablecoins on the Atlas assessed as Aligned for this jurisdiction (not Unknown / Under review)
    const alignedStablecoins = STABLECOINS.filter(coin =>
        coin.regulatory_alignments?.some(ra => ra.jurisdiction_id === jurisdictionId && ra.status === 'Aligned')
    );

    const articleJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        // Short framework name keeps the headline under Google's 110-character Article limit.
        headline: regulationTitle(framework),
        description: framework.scope_summary,
        url: canonicalUrl,
        author: { '@type': 'Organization', name: 'Stablecoin Atlas' },
        publisher: { '@type': 'Organization', name: 'Stablecoin Atlas', url: BASE_URL },
        // First published = the record's oldest change-log entry.
        datePublished: [...framework.changelog.map(c => c.date), framework.last_verified_at].sort()[0],
        dateModified: framework.last_verified_at,
    };

    // Three questions answered from the record: is it enforced, who is licensed, what are the reserve rules.
    const faqJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: regulationFaq(framework).map(q => ({
            '@type': 'Question',
            name: q.question,
            acceptedAnswer: { '@type': 'Answer', text: q.answer },
        })),
    };

    const breadcrumbJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
            { '@type': 'ListItem', position: 2, name: 'Regulatory Tracker', item: `${BASE_URL}/regulations` },
            { '@type': 'ListItem', position: 3, name: framework.jurisdiction_name, item: canonicalUrl },
        ],
    };

    // Deadlines stay in the timeline after they pass, but stop being labelled "Upcoming".
    const today = new Date().toISOString().slice(0, 10);
    const timeline = [
        ...framework.milestones.map(m => ({ ...m, isUpcoming: false, isPastDeadline: false })),
        ...framework.upcoming_deadlines.map(d => ({ ...d, isUpcoming: d.date >= today, isPastDeadline: d.date < today })),
    ].sort((a, b) => a.date.localeCompare(b.date));

    return (
        <main className={styles.pageContainer}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

            {stale && (
                <div className={styles.stalenessBanner} role="alert">
                    <span aria-hidden="true">⚠️</span>
                    This page is due for review. It was last verified on {framework.last_verified_at}, more than {STALE_THRESHOLD_DAYS} days ago, and may not reflect the latest developments.
                </div>
            )}

            <div className={styles.disclaimerBanner} role="note">
                <span>⚖️</span>
                <span><strong>Not legal advice.</strong> This page is informational only. Always verify against primary sources and consult qualified legal counsel before relying on this information.</span>
            </div>

            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                <Link href="/regulations" className={styles.breadcrumbLink}>Regulatory Tracker</Link>
                <span className={styles.breadcrumbSeparator} aria-hidden="true">›</span>
                <span className={styles.breadcrumbCurrent}>{framework.jurisdiction_name}</span>
            </nav>

            {/* Hero */}
            <section className={styles.hero}>
                <div className={styles.heroMeta}>
                    <span className={styles.flagEmoji} aria-hidden="true">{flagFor(slug)}</span>
                    <div className={styles.heroText}>
                        <h1 className={styles.heroTitle}>{framework.jurisdiction_name}</h1>
                        <p className={styles.frameworkName}>{framework.framework_name}</p>
                    </div>
                </div>

                <div className={styles.heroBadgeRow}>
                    <span className={`${styles.statusBadge} ${styles[STATUS_CLASS_KEYS[framework.status]]}`}>
                        {STATUS_LABELS[framework.status]}
                    </span>
                    <span className={styles.lastVerified}>Regulator(s): {framework.regulators.join(', ')}</span>
                    <Link
                        href={frameworkCompareHref([slug, slug === 'united-states' ? 'european-union' : 'united-states'])}
                        className={styles.compareLink}
                    >
                        Compare with other frameworks →
                    </Link>
                </div>

                <dl className={styles.factGrid}>
                    <div>
                        <dt>Effective date</dt>
                        <dd>
                            {framework.effective_date ?? 'Not yet fixed'}
                            {framework.effective_date_note && (
                                <span className={styles.factNote}>{framework.effective_date_note}</span>
                            )}
                        </dd>
                    </div>
                    <div>
                        <dt>Last verified</dt>
                        <dd className={stale ? styles.factStale : undefined}>{framework.last_verified_at}</dd>
                    </div>
                    <div>
                        <dt>Next review</dt>
                        <dd>{framework.next_review_at}</dd>
                    </div>
                </dl>

                <p className={styles.scopeSummary}>{framework.scope_summary}</p>

                <div className={styles.statusNote}>{framework.status_note}</div>
            </section>

            {/* What changed */}
            {framework.changelog.length > 0 && (
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>🔄 What Changed</h2>
                    <ol className={styles.changelog}>
                        {framework.changelog.map(entry => (
                            <li key={entry.date} className={styles.changelogItem}>
                                <time className={styles.changelogDate} dateTime={entry.date}>{entry.date}</time>
                                <p className={styles.changelogSummary}>{entry.summary}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            )}

            {/* Parallel regimes (e.g. UAE) */}
            {framework.regimes && framework.regimes.length > 0 && (
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>🧭 Regimes in {framework.jurisdiction_name}</h2>
                    <p className={styles.cardIntro}>
                        {framework.jurisdiction_name} runs {framework.regimes.length} parallel stablecoin regimes. Which one applies depends on where and how a token is issued.
                    </p>
                    <div className={styles.regimeGrid}>
                        {framework.regimes.map(r => (
                            <div key={r.name} className={styles.regimeCard}>
                                <div className={styles.regimeName}>{r.name}</div>
                                <div className={styles.regimeRegulator}>{r.regulator}</div>
                                <p className={styles.regimeScope}>{r.scope}</p>
                                <SourceTag url={r.source_url} type={r.source_type} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Requirements + Timeline */}
            <div className={styles.twoCol}>
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>📋 Key Requirements</h2>
                    <table className={styles.reqTable} aria-label="Regulatory requirements">
                        <tbody>
                            {REQUIREMENT_ROWS.map(row => (
                                <tr key={row.key}>
                                    <th scope="row">{row.label}</th>
                                    <td>{framework.requirements[row.key]}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className={styles.reqSource}>
                        Source for requirements: <SourceTag url={framework.requirements_source.url} type={framework.requirements_source.source_type} />
                        <span className={styles.reqSourceHost}>{sourceHost(framework.requirements_source.url)}</span>
                    </div>
                </div>

                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>📅 Timeline & Upcoming Deadlines</h2>
                    {timeline.length > 0 ? (
                        <ul className={styles.timeline} aria-label="Regulatory timeline">
                            {timeline.map((item, i) => (
                                <li key={i} className={styles.timelineItem}>
                                    <div className={`${styles.timelineDot} ${item.isUpcoming ? styles.timelineDotDeadline : ''}`} aria-hidden="true" />
                                    <div className={styles.timelineContent}>
                                        <div className={styles.timelineDate}>
                                            {item.date}
                                            {item.isUpcoming && ' · Upcoming'}
                                            {item.isPastDeadline && ' · Deadline passed'}
                                        </div>
                                        <p className={styles.timelineEvent}>{item.event}</p>
                                        <SourceTag url={item.source_url} type={item.source_type} />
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
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>🏛️ Licensed / Approved Issuers</h2>
                    {framework.licensed_issuers.length > 0 ? (
                        <div className={styles.issuerList}>
                            {framework.licensed_issuers.map((issuer, i) => (
                                <div key={i} className={styles.issuerItem}>
                                    <div>
                                        {issuer.entity_page_slug ? (
                                            <Link href={`/stablecoins/${issuer.entity_page_slug}`} className={`${styles.issuerName} ${styles.issuerLink}`}>
                                                {issuer.name} →
                                            </Link>
                                        ) : (
                                            <span className={styles.issuerName}>{issuer.name}</span>
                                        )}
                                        {issuer.note && <div className={styles.issuerNote}>{issuer.note}</div>}
                                    </div>
                                    <a href={issuer.source_url} target="_blank" rel="noopener noreferrer" className={styles.issuerDate} aria-label={`Source for ${issuer.name}`}>
                                        {issuer.license_date || 'View source'} ↗
                                    </a>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className={styles.emptyState}>No licensed issuers recorded yet.</p>
                    )}
                </div>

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

            {/* Sources */}
            <div className={styles.card}>
                <h2 className={styles.cardTitle}>📚 Sources</h2>
                <p className={styles.cardIntro}>
                    <span className={`${styles.sourceTag} ${styles.sourcePrimary}`}>primary</span> regulator, legislature or government
                    {' · '}
                    <span className={`${styles.sourceTag} ${styles.sourceSecondary}`}>secondary</span> law firm, press or research
                </p>
                <ul className={styles.sourcesList}>
                    {[...framework.sources]
                        .sort((a, b) => (a.source_type === b.source_type ? 0 : a.source_type === 'primary' ? -1 : 1))
                        .map(src => (
                            <li key={src.url} className={styles.sourcesItem}>
                                <span className={`${styles.sourceTag} ${src.source_type === 'primary' ? styles.sourcePrimary : styles.sourceSecondary}`}>
                                    {src.source_type}
                                </span>
                                <a href={src.url} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>
                                    {src.url} ↗
                                </a>
                            </li>
                        ))}
                </ul>
            </div>

            {/* Related Latest items (hidden when nothing matches) */}
            <RelatedNews
                terms={framework.news_keywords}
                title={`Latest on ${framework.jurisdiction_name}`}
                showLatestLink
            />

            <div style={{ paddingTop: '0.5rem' }}>
                <Link href="/regulations" style={{ color: '#60a5fa', textDecoration: 'none', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    ← Back to Regulatory Tracker
                </Link>
            </div>
        </main>
    );
}
