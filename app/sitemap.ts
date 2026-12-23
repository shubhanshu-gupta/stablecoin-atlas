import { MetadataRoute } from 'next';
import { STABLECOINS, REGULATORY_FRAMEWORKS, COMPANIES, CORRIDORS } from '@/lib/data';
import { DEFAULT_COMPARE_IDS, canonicalCompareIds } from '@/lib/compare';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://stablecoinatlas.app';

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        {
            url: `${baseUrl}/learning`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        // Corridor playbooks
        ...CORRIDORS.map((c) => ({
            url: `${baseUrl}/playbooks/${c.id}`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.7,
        })),
        // Companies
        {
            url: `${baseUrl}/companies`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        ...COMPANIES.map((c) => ({
            url: `${baseUrl}/companies/${c.id}`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        })),
        // Stablecoin comparison: the default view plus the most-searched head-to-head pairs
        ...[DEFAULT_COMPARE_IDS, ['usdc', 'usdt'], ['usdc', 'pyusd'], ['usdc', 'eurc'], ['usdc', 'rlusd'], ['usdg', 'usdc']].map((ids) => ({
            url: `${baseUrl}/compare?coins=${canonicalCompareIds(ids).join(',')}`,
            lastModified: new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        })),
        {
            url: `${baseUrl}/latest`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/playbooks`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/careers`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/about`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/terms`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/privacy`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/disclaimer`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
        // Stablecoin directory
        {
            url: `${baseUrl}/stablecoins`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        // Stablecoin entity pages
        ...STABLECOINS.map((coin) => ({
            url: `${baseUrl}/stablecoins/${coin.id}`,
            lastModified: new Date(coin.last_verified_at),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        })),
        // Regulatory tracker index
        {
            url: `${baseUrl}/regulations`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        // Framework comparison (default pairing targets "GENIUS Act vs MiCA")
        {
            url: `${baseUrl}/regulations/compare`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        // Regulatory tracker jurisdiction detail pages
        ...REGULATORY_FRAMEWORKS.map((f) => ({
            url: `${baseUrl}/regulations/${f.jurisdiction_slug}`,
            lastModified: new Date(f.last_verified_at),
            changeFrequency: 'weekly' as const,
            priority: 0.85,
        })),
    ];
}
