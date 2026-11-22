'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import styles from '@/components/compare/compare.module.css';

interface FrameworkSelectorProps {
    options: { slug: string; label: string; flag: string }[];
    selectedSlugs: string[];
    max: number;
}

export default function FrameworkSelector({ options, selectedSlugs, max }: FrameworkSelectorProps) {
    const router = useRouter();

    const toggle = (slug: string) => {
        let next = selectedSlugs.includes(slug)
            ? selectedSlugs.filter(s => s !== slug)
            : [...selectedSlugs, slug];
        if (next.length > max) next = next.slice(next.length - max); // drop the oldest pick
        const query = next.length > 0 ? `?j=${next.join(',')}` : '';
        router.push(`/regulations/compare${query}`, { scroll: false });
    };

    return (
        <div className={styles.selectorContainer}>
            <p className={styles.selectorLabel}>Pick up to {max} jurisdictions to compare:</p>
            <div className={styles.pillGroup}>
                {options.map(o => {
                    const selected = selectedSlugs.includes(o.slug);
                    return (
                        <button
                            key={o.slug}
                            type="button"
                            onClick={() => toggle(o.slug)}
                            className={`${styles.pill} ${selected ? styles.pillSelected : ''}`}
                            aria-pressed={selected}
                        >
                            {o.flag} {o.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
