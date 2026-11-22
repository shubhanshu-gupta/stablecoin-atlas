'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import styles from './regulations.module.css';
import { RegulatoryFramework } from '@/lib/types';
import { DEFAULT_ORDER, STATUS_ORDER, STATUS_LABELS, STATUS_CLASS_KEYS, flagFor, UpcomingDeadline } from '@/lib/regulations';

interface Props {
    frameworks: RegulatoryFramework[];
    /** Slugs past the staleness threshold, computed on the server so render stays deterministic. */
    staleSlugs: string[];
    /** Deadlines within the window, computed on the server. */
    deadlines: UpcomingDeadline[];
    deadlineWindowDays: number;
}

type SortKey = 'default' | 'status' | 'jurisdiction';

function StatusBadge({ status }: { status: RegulatoryFramework['status'] }) {
    return (
        <span className={`${styles.statusBadge} ${styles[STATUS_CLASS_KEYS[status]]}`}>
            {STATUS_LABELS[status]}
        </span>
    );
}

function issuerSummary(f: RegulatoryFramework): string | null {
    if (f.licensed_issuers.length === 0) return null;
    const names = f.licensed_issuers.slice(0, 2).map(i => i.name).join(', ');
    const more = f.licensed_issuers.length - 2;
    return more > 0 ? `${names} +${more}` : names;
}

export default function RegulationsClient({ frameworks, staleSlugs, deadlines, deadlineWindowDays }: Props) {
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<SortKey>('default');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
    const stale = useMemo(() => new Set(staleSlugs), [staleSlugs]);

    const handleSort = (col: 'status' | 'jurisdiction') => {
        if (sortBy === col) {
            setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortBy(col);
            setSortDir('asc');
        }
    };

    const filtered = useMemo(() => {
        let result = [...frameworks];
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(f =>
                f.jurisdiction_name.toLowerCase().includes(q) ||
                f.framework_name.toLowerCase().includes(q) ||
                f.regulators.some(r => r.toLowerCase().includes(q))
            );
        }

        result.sort((a, b) => {
            if (sortBy === 'status') {
                const diff = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
                return sortDir === 'asc' ? diff : -diff;
            }
            if (sortBy === 'jurisdiction') {
                const diff = a.jurisdiction_name.localeCompare(b.jurisdiction_name);
                return sortDir === 'asc' ? diff : -diff;
            }
            return DEFAULT_ORDER.indexOf(a.jurisdiction_slug) - DEFAULT_ORDER.indexOf(b.jurisdiction_slug);
        });

        return result;
    }, [frameworks, search, sortBy, sortDir]);

    const sortIcon = (col: 'status' | 'jurisdiction') => {
        if (sortBy !== col) return '↕';
        return sortDir === 'asc' ? '↑' : '↓';
    };

    const verified = (f: RegulatoryFramework) => (
        <span className={stale.has(f.jurisdiction_slug) ? styles.verifiedStale : undefined}>
            {f.last_verified_at}
            {stale.has(f.jurisdiction_slug) && <span className={styles.staleTag}>Due for review</span>}
        </span>
    );

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={`${styles.title} text-gradient`}>Regulatory Tracker</h1>
                <p className={styles.subtitle}>
                    Status and requirements for the Core 7 stablecoin jurisdictions. Updated weekly alongside newsletter research.
                </p>

                <div className={styles.disclaimerBanner} role="note">
                    <span className={styles.disclaimerIcon}>⚖️</span>
                    <span>
                        <strong>Not legal advice.</strong> This tracker is for informational purposes only. Regulatory frameworks change frequently — always verify against primary sources and consult qualified legal counsel before relying on this data for business decisions.
                    </span>
                </div>
            </header>

            <section className={styles.deadlinesStrip} aria-label={`Deadlines in the next ${deadlineWindowDays} days`}>
                <div className={styles.deadlinesHeader}>
                    <h2 className={styles.deadlinesTitle}>⏳ Next {deadlineWindowDays} days</h2>
                    <Link href="/regulations/compare" className={styles.compareLink}>Compare frameworks →</Link>
                </div>
                {deadlines.length > 0 ? (
                    <ul className={styles.deadlinesList}>
                        {deadlines.map(d => (
                            <li key={`${d.slug}-${d.date}-${d.event}`}>
                                <Link href={`/regulations/${d.slug}`} className={styles.deadlineItem}>
                                    <time className={styles.deadlineDate} dateTime={d.date}>{d.date}</time>
                                    <span className={styles.deadlineJurisdiction}>
                                        {flagFor(d.slug)} {d.jurisdiction}
                                    </span>
                                    <span className={styles.deadlineEvent}>{d.event}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className={styles.deadlinesEmpty}>No tracked deadlines in the next {deadlineWindowDays} days.</p>
                )}
            </section>

            <div className={styles.controls}>
                <input
                    id="regulation-search"
                    type="text"
                    placeholder="Search by jurisdiction, framework, or regulator..."
                    className={styles.searchInput}
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    aria-label="Search regulations"
                />
                <select
                    className={styles.select}
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value as SortKey)}
                    aria-label="Sort by"
                >
                    <option value="default">Asia-First (Default)</option>
                    <option value="status">Sort by Status</option>
                    <option value="jurisdiction">Sort by Jurisdiction</option>
                </select>
            </div>

            {/* Desktop Table */}
            <div className={styles.tableWrapper}>
                <table className={styles.table} aria-label="Regulatory frameworks comparison table">
                    <thead>
                        <tr>
                            <th>
                                <button className={styles.sortableHeader} onClick={() => handleSort('jurisdiction')} aria-label="Sort by jurisdiction">
                                    Jurisdiction {sortIcon('jurisdiction')}
                                </button>
                            </th>
                            <th>Framework</th>
                            <th>Regulator(s)</th>
                            <th>
                                <button className={styles.sortableHeader} onClick={() => handleSort('status')} aria-label="Sort by status">
                                    Status {sortIcon('status')}
                                </button>
                            </th>
                            <th>Effective</th>
                            <th>Licensed Issuers</th>
                            <th>Last Verified</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(f => (
                            <tr key={f.jurisdiction_slug}>
                                <td>
                                    <Link href={`/regulations/${f.jurisdiction_slug}`} className={styles.tableJurisdiction}>
                                        <span className={styles.flag}>{flagFor(f.jurisdiction_slug)}</span>
                                        {f.jurisdiction_name}
                                    </Link>
                                </td>
                                <td>
                                    <Link href={`/regulations/${f.jurisdiction_slug}`} className={styles.frameworkLink}>
                                        {f.framework_name}
                                    </Link>
                                </td>
                                <td className={styles.mutedCell}>{f.regulators.join(', ')}</td>
                                <td><StatusBadge status={f.status} /></td>
                                <td className={styles.dateCell} title={f.effective_date_note}>
                                    {f.effective_date ?? <span className={styles.emptyValue}>Not fixed</span>}
                                </td>
                                <td className={styles.smallCell}>
                                    {issuerSummary(f) ?? <span className={styles.emptyValue}>None yet</span>}
                                </td>
                                <td className={styles.dateCell}>{verified(f)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className={styles.cardGrid}>
                {filtered.map(f => (
                    <Link href={`/regulations/${f.jurisdiction_slug}`} key={f.jurisdiction_slug} className={styles.card}>
                        <div className={styles.cardHeader}>
                            <div className={styles.cardTitle}>
                                <span>{flagFor(f.jurisdiction_slug)}</span>
                                {f.jurisdiction_name}
                            </div>
                            <StatusBadge status={f.status} />
                        </div>
                        <div className={styles.cardRow}>
                            <span className={styles.cardLabel}>Framework</span>
                            <span className={styles.cardValue}>{f.framework_name}</span>
                        </div>
                        <div className={styles.cardRow}>
                            <span className={styles.cardLabel}>Regulator(s)</span>
                            <span className={styles.cardValue}>{f.regulators.slice(0, 2).join(', ')}</span>
                        </div>
                        <div className={styles.cardRow}>
                            <span className={styles.cardLabel}>Effective</span>
                            <span className={styles.cardValue}>{f.effective_date ?? 'Not fixed'}</span>
                        </div>
                        <div className={styles.cardRow}>
                            <span className={styles.cardLabel}>Licensed Issuers</span>
                            <span className={styles.cardValue}>{f.licensed_issuers.length || '—'}</span>
                        </div>
                        <div className={styles.cardRow}>
                            <span className={styles.cardLabel}>Last Verified</span>
                            <span className={styles.cardValue}>{verified(f)}</span>
                        </div>
                    </Link>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className={styles.emptyResults}>No frameworks match your search.</div>
            )}
        </div>
    );
}
