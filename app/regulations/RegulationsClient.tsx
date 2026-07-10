'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import styles from './regulations.module.css';
import { RegulatoryFramework } from '@/lib/types';

interface Props {
    frameworks: RegulatoryFramework[];
}

const STATUS_ORDER = ['enforced', 'in_force_transitional', 'passed', 'proposed'];
const DEFAULT_ORDER = ['singapore', 'hong-kong', 'japan', 'uae', 'european-union', 'united-kingdom', 'united-states'];

const FLAG_MAP: Record<string, string> = {
    'singapore': '🇸🇬',
    'hong-kong': '🇭🇰',
    'japan': '🇯🇵',
    'uae': '🇦🇪',
    'european-union': '🇪🇺',
    'united-kingdom': '🇬🇧',
    'united-states': '🇺🇸',
};

function getStatusLabel(status: RegulatoryFramework['status']): string {
    switch (status) {
        case 'enforced': return 'Enforced';
        case 'in_force_transitional': return 'In Force – Transitional';
        case 'passed': return 'Passed';
        case 'proposed': return 'Proposed';
    }
}

function getStatusClass(status: RegulatoryFramework['status'], s: Record<string, string>): string {
    switch (status) {
        case 'enforced': return s.statusEnforced;
        case 'in_force_transitional': return s.statusTransitional;
        case 'passed': return s.statusPassed;
        case 'proposed': return s.statusProposed;
    }
}

export default function RegulationsClient({ frameworks }: Props) {
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<'default' | 'status' | 'jurisdiction'>('default');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

    const handleSort = (col: 'status' | 'jurisdiction') => {
        if (sortBy === col) {
            setSortDir(d => d === 'asc' ? 'desc' : 'asc');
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
            // default: Asia-first ordering
            return DEFAULT_ORDER.indexOf(a.jurisdiction_slug) - DEFAULT_ORDER.indexOf(b.jurisdiction_slug);
        });

        return result;
    }, [frameworks, search, sortBy, sortDir]);

    const sortIcon = (col: 'status' | 'jurisdiction') => {
        if (sortBy !== col) return '↕';
        return sortDir === 'asc' ? '↑' : '↓';
    };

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
                    onChange={e => setSortBy(e.target.value as 'default' | 'status' | 'jurisdiction')}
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
                                <button
                                    className={styles.sortableHeader}
                                    onClick={() => handleSort('jurisdiction')}
                                    aria-label="Sort by jurisdiction"
                                >
                                    Jurisdiction {sortIcon('jurisdiction')}
                                </button>
                            </th>
                            <th>Framework</th>
                            <th>Regulator(s)</th>
                            <th>
                                <button
                                    className={styles.sortableHeader}
                                    onClick={() => handleSort('status')}
                                    aria-label="Sort by status"
                                >
                                    Status {sortIcon('status')}
                                </button>
                            </th>
                            <th>Licensed Issuers</th>
                            <th>Last Verified</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(f => (
                            <tr key={f.jurisdiction_slug}>
                                <td>
                                    <Link href={`/regulations/${f.jurisdiction_slug}`} className={styles.tableJurisdiction}>
                                        <span className={styles.flag}>{FLAG_MAP[f.jurisdiction_slug] || '🌐'}</span>
                                        {f.jurisdiction_name}
                                    </Link>
                                </td>
                                <td>
                                    <Link href={`/regulations/${f.jurisdiction_slug}`} className={styles.frameworkLink}>
                                        {f.framework_name}
                                    </Link>
                                </td>
                                <td style={{ color: 'var(--text-secondary)' }}>
                                    {f.regulators.join(', ')}
                                </td>
                                <td>
                                    <span className={`${styles.statusBadge} ${getStatusClass(f.status, styles)}`}>
                                        {getStatusLabel(f.status)}
                                    </span>
                                </td>
                                <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                    {f.licensed_issuers.length > 0
                                        ? f.licensed_issuers.slice(0, 2).map(i => i.name).join(', ') +
                                          (f.licensed_issuers.length > 2 ? ` +${f.licensed_issuers.length - 2}` : '')
                                        : <span style={{ fontStyle: 'italic', opacity: 0.6 }}>None yet</span>
                                    }
                                </td>
                                <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                                    {f.next_review_at}
                                </td>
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
                                <span>{FLAG_MAP[f.jurisdiction_slug] || '🌐'}</span>
                                {f.jurisdiction_name}
                            </div>
                            <span className={`${styles.statusBadge} ${getStatusClass(f.status, styles)}`}>
                                {getStatusLabel(f.status)}
                            </span>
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
                            <span className={styles.cardLabel}>Licensed Issuers</span>
                            <span className={styles.cardValue}>
                                {f.licensed_issuers.length > 0
                                    ? f.licensed_issuers.length
                                    : '—'}
                            </span>
                        </div>
                        <div className={styles.cardRow}>
                            <span className={styles.cardLabel}>Last Verified</span>
                            <span className={styles.cardValue}>{f.next_review_at}</span>
                        </div>
                    </Link>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className={styles.emptyResults}>
                    No frameworks match your search.
                </div>
            )}
        </div>
    );
}
