import { MetadataRoute } from 'next';
import { STABLECOINS, REGULATORY_FRAMEWORKS, COMPANIES, CORRIDORS } from '@/lib/data';
import { absoluteUrl, latestDate } from '@/lib/seo';
import { COIN_ORDER, FEATURED_COMPARISONS } from '@/lib/compare';
import { DEFAULT_ORDER, FEATURED_FRAMEWORK_COMPARISONS } from '@/lib/regulations';
import { pairSlug } from '@/lib/compareUrl';

type Entry = MetadataRoute.Sitemap[number];

/**
 * Built from the data source. lastModified comes from each record's last-verified date; pages
 * with no record behind them (learning, careers, legal pages…) carry no lastModified rather than
 * a made-up one. Only canonical, 200-status URLs belong here: no query strings, no redirects.
 */
export default function sitemap(): MetadataRoute.Sitemap {
    const coinDates = STABLECOINS.map(c => c.last_verified_at);
    const frameworkDates = REGULATORY_FRAMEWORKS.map(f => f.last_verified_at);
    const latestCoin = latestDate(coinDates);
    const latestFramework = latestDate(frameworkDates);

    const page = (path: string, lastVerified: string | undefined, changeFrequency: Entry['changeFrequency'], priority: number): Entry => ({
        url: absoluteUrl(path),
        ...(lastVerified ? { lastModified: new Date(lastVerified) } : {}),
        changeFrequency,
        priority,
    });

    return [
        page('/', latestDate([...coinDates, ...frameworkDates]), 'daily', 1),

        // Stablecoins
        page('/stablecoins', latestCoin, 'weekly', 0.9),
        ...STABLECOINS.map(c => page(`/stablecoins/${c.id}`, c.last_verified_at, 'weekly', 0.8)),
        page('/compare', latestCoin, 'weekly', 0.7),
        ...FEATURED_COMPARISONS.map(ids => page(
            `/compare/${pairSlug(ids, COIN_ORDER)}`,
            latestDate(STABLECOINS.filter(c => ids.includes(c.id)).map(c => c.last_verified_at)),
            'weekly',
            0.7,
        )),

        // Regulation
        page('/regulations', latestFramework, 'weekly', 0.9),
        page('/regulations/compare', latestFramework, 'weekly', 0.8),
        ...FEATURED_FRAMEWORK_COMPARISONS.map(slugs => page(
            `/regulations/compare/${pairSlug(slugs, DEFAULT_ORDER)}`,
            latestDate(REGULATORY_FRAMEWORKS.filter(f => slugs.includes(f.jurisdiction_slug)).map(f => f.last_verified_at)),
            'weekly',
            0.8,
        )),
        ...REGULATORY_FRAMEWORKS.map(f => page(`/regulations/${f.jurisdiction_slug}`, f.last_verified_at, 'weekly', 0.85)),

        // Companies: dated by the newest verification among the coins each one issues
        page('/companies', latestCoin, 'monthly', 0.6),
        ...COMPANIES.map(co => page(
            `/companies/${co.id}`,
            latestDate(STABLECOINS.filter(c => c.issuer_company_id === co.id).map(c => c.last_verified_at)),
            'monthly',
            0.6,
        )),

        // Guides, news and jobs (no per-record verification date)
        page('/learning', undefined, 'weekly', 0.8),
        page('/latest', undefined, 'daily', 0.8),
        page('/careers', undefined, 'daily', 0.7),
        page('/playbooks', undefined, 'monthly', 0.7),
        ...CORRIDORS.map(c => page(`/playbooks/${c.id}`, undefined, 'monthly', 0.7)),

        // About and legal
        page('/about', undefined, 'yearly', 0.4),
        page('/disclaimer', undefined, 'yearly', 0.3),
        page('/terms', undefined, 'yearly', 0.3),
        page('/privacy', undefined, 'yearly', 0.3),
    ];
}
