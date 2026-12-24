import React from 'react';
import Link from 'next/link';
import { REGULATORY_FRAMEWORKS } from '@/lib/data';
import { RegulatoryFramework } from '@/lib/types';
import {
    DEFAULT_ORDER,
    FEATURED_FRAMEWORK_COMPARISONS,
    MAX_FRAMEWORK_COMPARE,
    STATUS_LABELS,
    STATUS_CLASS_KEYS,
    flagFor,
    frameworkCompareHref,
    isStale,
    sourceHost,
    todayISO,
    upcomingDeadlines,
} from '@/lib/regulations';
import { orderIds } from '@/lib/compareUrl';
import FrameworkSelector from '@/components/regulations/FrameworkSelector';
import tableStyles from '@/components/compare/compare.module.css';
import styles from '@/app/regulations/compare/compare.module.css';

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

const shortName = (slug: string) => REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === slug)?.framework_short_name ?? slug;

/** The framework comparison page body, shared by /regulations/compare and /regulations/compare/[pair]. */
export default function FrameworkCompareView({ frameworks, heading }: { frameworks: RegulatoryFramework[]; heading: string }) {
    const today = todayISO();
    const options = [...REGULATORY_FRAMEWORKS]
        .sort((a, b) => DEFAULT_ORDER.indexOf(a.jurisdiction_slug) - DEFAULT_ORDER.indexOf(b.jurisdiction_slug))
        .map(f => ({ slug: f.jurisdiction_slug, label: `${f.jurisdiction_name} (${f.framework_short_name})`, flag: flagFor(f.jurisdiction_slug) }));

    return (
        <main className={styles.pageContainer}>

            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                <Link href="/regulations" className={styles.link}>Regulatory Tracker</Link>
                <span aria-hidden="true">›</span>
                <span className={styles.breadcrumbCurrent}>Compare Frameworks</span>
            </nav>

            <header>
                <h1 className={`${styles.title} text-gradient`}>
                    {heading}
                </h1>
                <p className={styles.subtitle}>
                    Side-by-side stablecoin requirements across jurisdictions. Every row links back to the full jurisdiction page and its sources.
                </p>
            </header>

            <div className={styles.disclaimerBanner} role="note">
                <span aria-hidden="true">⚖️</span>
                <span><strong>Not legal advice.</strong> Summaries simplify the underlying law. Verify against primary sources and consult qualified counsel before relying on them.</span>
            </div>

            <FrameworkSelector options={options} selectedSlugs={frameworks.map(f => f.jurisdiction_slug)} max={MAX_FRAMEWORK_COMPARE} />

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

            <nav className={styles.popular} aria-label="Popular comparisons">
                <span className={styles.muted}>Popular comparisons:</span>
                {FEATURED_FRAMEWORK_COMPARISONS.map(pair => (
                    <Link key={pair.join('-')} href={frameworkCompareHref(pair)} className={styles.link}>
                        {orderIds(pair, DEFAULT_ORDER).map(shortName).join(' vs ')}
                    </Link>
                ))}
            </nav>
        </main>
    );
}
