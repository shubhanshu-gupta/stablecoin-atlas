import React from 'react';
import Link from 'next/link';
import { REGULATORY_FRAMEWORKS } from '@/lib/data';
import styles from './regulatory-pulse.module.css';

const FLAG_MAP: Record<string, string> = {
    'singapore': '🇸🇬',
    'hong-kong': '🇭🇰',
    'japan': '🇯🇵',
    'uae': '🇦🇪',
    'european-union': '🇪🇺',
    'united-kingdom': '🇬🇧',
    'united-states': '🇺🇸',
};

function getStatusLabel(status: string): string {
    switch (status) {
        case 'enforced': return 'Enforced';
        case 'in_force_transitional': return 'Transitional';
        case 'passed': return 'Passed';
        case 'proposed': return 'Proposed';
        default: return status;
    }
}

function getStatusClass(status: string, s: Record<string, string>): string {
    switch (status) {
        case 'enforced': return s.statusEnforced;
        case 'in_force_transitional': return s.statusTransitional;
        case 'passed': return s.statusPassed;
        default: return s.statusProposed;
    }
}

export function RegulatoryPulse() {
    // Collect all upcoming deadlines across all frameworks and sort by date
    const today = new Date().toISOString().split('T')[0];
    const upcomingDeadlines = REGULATORY_FRAMEWORKS
        .flatMap(f =>
            f.upcoming_deadlines
                .filter(d => d.date >= today)
                .map(d => ({ ...d, jurisdiction: f.jurisdiction_name, slug: f.jurisdiction_slug }))
        )
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 4);

    return (
        <section className={styles.section} id="regulatory-pulse" aria-label="Regulatory Pulse">
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Regulatory Pulse</h2>
                    <p className={styles.subtitle}>
                        Framework status across the Core 7 stablecoin jurisdictions.
                    </p>
                </div>
                <Link href="/regulations" className={styles.ctaBtn}>
                    Full Tracker →
                </Link>
            </div>

            {/* Status Grid */}
            <div className={styles.statusGrid}>
                {REGULATORY_FRAMEWORKS.map(f => (
                    <Link key={f.jurisdiction_slug} href={`/regulations/${f.jurisdiction_slug}`} className={styles.statusCard}>
                        <div className={styles.statusCardTop}>
                            <span className={styles.flag}>{FLAG_MAP[f.jurisdiction_slug] || '🌐'}</span>
                            <span className={`${styles.statusBadge} ${getStatusClass(f.status, styles)}`}>
                                {getStatusLabel(f.status)}
                            </span>
                        </div>
                        <div className={styles.statusJurisdiction}>{f.jurisdiction_name}</div>
                        <div className={styles.statusFramework}>{f.framework_name.split(' — ')[0].split('(')[0].trim()}</div>
                    </Link>
                ))}
            </div>

            {/* Upcoming Deadlines Strip */}
            {upcomingDeadlines.length > 0 && (
                <div className={styles.deadlinesBox}>
                    <div className={styles.deadlinesLabel}>⏳ Upcoming Deadlines</div>
                    <div className={styles.deadlinesList}>
                        {upcomingDeadlines.map((d, i) => (
                            <Link key={i} href={`/regulations/${d.slug}`} className={styles.deadlineItem}>
                                <span className={styles.deadlineDate}>{d.date}</span>
                                <span className={styles.deadlineFlag}>{FLAG_MAP[d.slug]}</span>
                                <span className={styles.deadlineEvent}>{d.event}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
