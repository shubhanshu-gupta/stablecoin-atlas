'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './entity.module.css';

interface NewsItem {
    title: string;
    link: string;
    pubDate: string;
    contentSnippet: string;
    source: string;
    isoDate: string;
}

interface Props {
    /** Match terms; an item matches if its title or snippet contains any of them as a whole word. */
    terms: string[];
    title?: string;
    /** Show a "See all on Latest" link under the list. */
    showLatestLink?: boolean;
}

function escapeRegExp(s: string): string {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatDate(pubDate: string): string {
    try {
        return new Date(pubDate).toLocaleDateString('en-GB', {
            month: 'short', day: 'numeric', year: 'numeric',
        });
    } catch {
        return pubDate;
    }
}

export default function RelatedNews({ terms, title = 'Related News', showLatestLink = false }: Props) {
    const [articles, setArticles] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const termsKey = terms.join('|');

    useEffect(() => {
        async function fetchNews() {
            try {
                const res = await fetch('/api/news');
                if (!res.ok) return;
                const data: NewsItem[] = await res.json();

                const termList = termsKey.split('|').filter(Boolean);
                if (termList.length === 0) return;
                const pattern = new RegExp(`\\b(${termList.map(escapeRegExp).join('|')})\\b`, 'i');
                const matched = data.filter((item) =>
                    pattern.test(`${item.title ?? ''} ${item.contentSnippet ?? ''}`)
                );

                // Sort newest first, take top 3
                matched.sort((a, b) =>
                    new Date(b.isoDate || 0).getTime() - new Date(a.isoDate || 0).getTime()
                );
                setArticles(matched.slice(0, 3));
            } catch {
                // Silent fail — section simply stays hidden
            } finally {
                setLoading(false);
            }
        }
        fetchNews();
    }, [termsKey]);

    if (loading || articles.length === 0) return null;

    return (
        <div className={styles.card}>
            <h2 className={styles.cardTitle}>
                <span>📰</span> {title}
            </h2>
            <ul className={styles.relatedNewsList}>
                {articles.map((item, idx) => (
                    <li key={idx} className={styles.relatedNewsItem}>
                        <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.relatedNewsLink}
                        >
                            <div className={styles.relatedNewsMeta}>
                                <span className={styles.relatedNewsSource}>{item.source}</span>
                                <time className={styles.relatedNewsDate}>{formatDate(item.pubDate)}</time>
                            </div>
                            <p className={styles.relatedNewsTitle}>{item.title}</p>
                        </a>
                    </li>
                ))}
            </ul>
            {showLatestLink && (
                <Link href="/latest" className={styles.link} style={{ fontSize: '0.8rem', marginTop: '0.75rem' }}>
                    See all on Latest →
                </Link>
            )}
        </div>
    );
}
