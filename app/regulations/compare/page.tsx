import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { REGULATORY_FRAMEWORKS } from '@/lib/data';
import { RegulatoryFramework } from '@/lib/types';
import {
    DEFAULT_ORDER,
    STATUS_LABELS,
    STATUS_CLASS_KEYS,
    flagFor,
    isStale,
    sourceHost,
    todayISO,
    upcomingDeadlines,
} from '@/lib/regulations';
import FrameworkSelector from '@/components/regulations/FrameworkSelector';
import tableStyles from '@/components/compare/compare.module.css';
import styles from './compare.module.css';

const BASE_URL = 'https://stablecoinatlas.app';
const MAX_SELECTED = 3;
/** Default pairing targets the "GENIUS Act vs MiCA" query from the PRD. */
const DEFAULT_SELECTION = ['united-states', 'european-union'];

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

/** Valid, de-duplicated slugs from `?j=`, capped at MAX_SELECTED, in the order given. */
function parseSelection(param: string | string[] | undefined): string[] {
    if (typeof param !== 'string') return DEFAULT_SELECTION;
    const valid = new Set(REGULATORY_FRAMEWORKS.map(f => f.jurisdiction_slug));
    const slugs = [...new Set(param.split(',').map(s => s.trim().toLowerCase()))].filter(s => valid.has(s));
    return slugs.slice(0, MAX_SELECTED);
}

function selectedFrameworks(slugs: string[]): RegulatoryFramework[] {
    return slugs
        .map(slug => REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === slug))
        .filter((f): f is RegulatoryFramework => Boolean(f));
}

/** Same set of jurisdictions in any order shares one canonical URL. */
function canonicalFor(slugs: string[]): string {
    const ordered = [...slugs].sort((a, b) => DEFAULT_ORDER.indexOf(a) - DEFAULT_ORDER.indexOf(b));
    return ordered.length > 0 ? `${BASE_URL}/regulations/compare?j=${ordered.join(',')}` : `${BASE_URL}/regulations/compare`;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    const slugs = parseSelection((await searchParams).j);
    const frameworks = selectedFrameworks(slugs);
    const canonical = canonicalFor(slugs);

    if (frameworks.length < 2) {
        return {
            title: 'Compare Stablecoin Regulatory Frameworks',
            description: 'Compare stablecoin regulation side by side: reserves, redemption, capital, attestation and licensing across the US, EU, UK, Singapore, Hong Kong, Japan and the UAE.',
            alternates: { canonical },
        };
    }

    const vs = frameworks.map(f => f.framework_short_name).join(' vs ');
    const where = frameworks.map(f => f.jurisdiction_name).join(', ');
    return {
        title: `${vs}: Stablecoin Rules Compared`,
        description: `Side-by-side comparison of ${vs} stablecoin requirements in ${where}: status, reserves, redemption, capital, attestation and licensing, with sources.`,
        alternates: { canonical },
        openGraph: { title: `${vs}: Stablecoin Rules Compared`, url: canonical, type: 'article' },
    };
}

interface Row {
    label: string;
    render: (f: RegulatoryFramework, today: string) => React.ReactNode;
}

const ROWS: Row[] = [
    {
        label: 'Status',
        render: f => (
            <span className={`${styles.statusBadge} ${styles[STATUS_CLASS_KEYS[f.status]]}`}>{STATUS_LABELS[f.status]}</span>
        ),
    },
    { label: 'Framework', render: f => f.framework_name },
    { label: 'Regulator(s)', render: f => f.regulators.join(', ') },
    {
        label: 'Effective date',
        render: f => (
            <>
                {f.effective_date ?? 'Not yet fixed'}
                {f.effective_date_note && <span className={styles.note}>{f.effective_date_note}</span>}
            </>
        ),
    },
    { label: 'Scope', render: f => f.scope_summary },
    { label: 'Reserves', render: f => f.requirements.reserves },
    { label: 'Redemption', render: f => f.requirements.redemption },
    { label: 'Capital', render: f => f.requirements.capital },
    { label: 'Attestation', render: f => f.requirements.attestation },
    { label: 'Licensing', render: f => f.requirements.licensing },
    {
        label: 'Licensed issuers',
        render: f =>
            f.licensed_issuers.length > 0 ? (
                <ul className={styles.issuerList}>
                    {f.licensed_issuers.map(i => (
                        <li key={i.name}>
                            {i.entity_page_slug ? <Link href={`/stablecoins/${i.entity_page_slug}`} className={styles.link}>{i.name}</Link> : i.name}
                        </li>
                    ))}
                </ul>
            ) : (
                <span className={styles.muted}>None yet</span>
            ),
    },
    {
        label: 'Next deadline',
        render: (f, today) => {
            const next = upcomingDeadlines([f], { fromDate: today, limit: 1 })[0];
            return next ? (
                <>
                    <span className={styles.deadlineDate}>{next.date}</span>
                    <span className={styles.note}>{next.event}</span>
                </>
            ) : (
                <span className={styles.muted}>None tracked</span>
            );
        },
    },
    {
        label: 'Requirements source',
        render: f => (
            <a href={f.requirements_source.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                {sourceHost(f.requirements_source.url)} ↗
                <span className={styles.note}>{f.requirements_source.source_type} source</span>
            </a>
        ),
    },
    {
        label: 'Last verified',
        render: f => (
            <span className={isStale(f) ? styles.stale : undefined}>
                {f.last_verified_at}
                {isStale(f) && <span className={styles.note}>Due for review</span>}
            </span>
        ),
    },
];

export default async function CompareFrameworksPage({ searchParams }: Props) {
    const slugs = parseSelection((await searchParams).j);
    const frameworks = selectedFrameworks(slugs);
    const today = todayISO();

    const options = [...REGULATORY_FRAMEWORKS]
        .sort((a, b) => DEFAULT_ORDER.indexOf(a.jurisdiction_slug) - DEFAULT_ORDER.indexOf(b.jurisdiction_slug))
        .map(f => ({ slug: f.jurisdiction_slug, label: `${f.jurisdiction_name} (${f.framework_short_name})`, flag: flagFor(f.jurisdiction_slug) }));

    const breadcrumbJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
            { '@type': 'ListItem', position: 2, name: 'Regulatory Tracker', item: `${BASE_URL}/regulations` },
            { '@type': 'ListItem', position: 3, name: 'Compare Frameworks', item: canonicalFor(slugs) },
        ],
    };

    return (
        <main className={styles.pageContainer}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                <Link href="/regulations" className={styles.link}>Regulatory Tracker</Link>
                <span aria-hidden="true">›</span>
                <span className={styles.breadcrumbCurrent}>Compare Frameworks</span>
            </nav>

            <header>
                <h1 className={`${styles.title} text-gradient`}>
                    {frameworks.length >= 2 ? frameworks.map(f => f.framework_short_name).join(' vs ') : 'Compare Frameworks'}
                </h1>
                <p className={styles.subtitle}>
                    Side-by-side stablecoin requirements across jurisdictions. Every row links back to the full jurisdiction page and its sources.
                </p>
            </header>

            <div className={styles.disclaimerBanner} role="note">
                <span aria-hidden="true">⚖️</span>
                <span><strong>Not legal advice.</strong> Summaries simplify the underlying law. Verify against primary sources and consult qualified counsel before relying on them.</span>
            </div>

            <FrameworkSelector options={options} selectedSlugs={slugs} max={MAX_SELECTED} />

            {frameworks.length === 0 ? (
                <div className={tableStyles.emptyState}>Pick at least one jurisdiction to start comparing.</div>
            ) : (
                <div className={tableStyles.tableWrapper}>
                    <table className={`${tableStyles.compareTable} ${styles.table}`} aria-label="Framework comparison">
                        <thead>
                            <tr>
                                <th className={tableStyles.stickyCol} scope="col"><span className={styles.srOnly}>Attribute</span></th>
                                {frameworks.map(f => (
                                    <th key={f.jurisdiction_slug} scope="col" className={styles.colHeader}>
                                        <Link href={`/regulations/${f.jurisdiction_slug}`} className={styles.colLink}>
                                            <span className={styles.colFlag} aria-hidden="true">{flagFor(f.jurisdiction_slug)}</span>
                                            <span className={styles.colName}>{f.jurisdiction_name}</span>
                                            <span className={styles.colShort}>{f.framework_short_name} →</span>
                                        </Link>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {ROWS.map(row => (
                                <tr key={row.label}>
                                    <th scope="row" className={`${tableStyles.stickyCol} ${tableStyles.rowLabel}`}>{row.label}</th>
                                    {frameworks.map(f => (
                                        <td key={f.jurisdiction_slug} className={styles.cell}>{row.render(f, today)}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}
