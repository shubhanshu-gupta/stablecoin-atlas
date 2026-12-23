import React from 'react';
import Link from 'next/link';
import styles from './entity.module.css';
import { Stablecoin } from '@/lib/types';
import { JURISDICTION_SLUG_MAP } from '@/lib/data';

export default function RegulatoryAlignment({ stablecoin }: { stablecoin: Stablecoin }) {
    if (!stablecoin.regulatory_alignments || stablecoin.regulatory_alignments.length === 0) {
        return null;
    }

    return (
        <div className={styles.card}>
            <h2 className={styles.cardTitle}>
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
                Regulatory Alignment
            </h2>

            <div className={styles.jurisdictionGrid}>
                {stablecoin.regulatory_alignments.map((reg, index) => (
                    <div key={index} className={styles.regCard}>
                        <div className={styles.regCardHeader}>
                            <Link href={`/regulations/${JURISDICTION_SLUG_MAP[reg.jurisdiction_id] || reg.jurisdiction_id}`} className={styles.jurisdictionLink}>
                                <div className={styles.jurisdictionName}>
                                    {reg.jurisdiction_id.toUpperCase()} <span aria-hidden="true" style={{ fontSize: '0.75rem', opacity: 0.6 }}>&rarr;</span>
                                </div>
                            </Link>
                            <span className={`${styles.statusBadge} ${reg.status === 'Aligned' ? styles.statusAligned : reg.status === 'Not aligned' ? styles.statusNotAligned : styles.statusUnknown}`}>
                                {reg.status}
                            </span>
                        </div>
                        <div className={styles.regBasis}>
                            {reg.basis}
                        </div>
                        <div className={styles.regFramework}>
                            {reg.framework} &bull; Last reviewed: {reg.last_reviewed_at}
                        </div>
                    </div>
                ))}
            </div>

            <div className={styles.cautionNote} style={{ marginTop: '1rem', background: 'transparent', border: 'none', padding: '0', color: 'var(--text-secondary)' }}>
                Regulatory status reflects Atlas editorial assessment and may not reflect current legal status. Verify directly with the relevant regulatory body.
            </div>
        </div>
    );
}
