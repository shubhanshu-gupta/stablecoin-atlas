// Shared helpers for metadata and JSON-LD. One place for the site URL and the rules every page follows.

export const SITE_URL = 'https://stablecoinatlas.app';
export const SITE_NAME = 'Stablecoin Atlas';

/** Search engines show roughly this many characters of a meta description. */
export const MAX_DESCRIPTION = 155;

/** Absolute URL for a site path, with no query string (canonicals and JSON-LD use this). */
export function absoluteUrl(path: string): string {
    const clean = path.split('?')[0].split('#')[0];
    return clean === '/' || clean === '' ? SITE_URL : `${SITE_URL}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

/**
 * Fit a description within MAX_DESCRIPTION. Prefers ending at a sentence, then at a word;
 * data-built descriptions use this so a long record can never produce an over-length tag.
 */
export function fitDescription(text: string, max: number = MAX_DESCRIPTION): string {
    const t = text.replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    const cut = t.slice(0, max);
    const sentenceEnd = cut.lastIndexOf('. ');
    if (sentenceEnd > max * 0.6) return cut.slice(0, sentenceEnd + 1);
    const wordEnd = cut.lastIndexOf(' ', max - 1);
    return `${cut.slice(0, wordEnd > 0 ? wordEnd : max - 1).replace(/[,;:\s]+$/, '')}…`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-11-22" → "Nov 2026". */
export function monthYear(isoDate: string): string {
    const [y, m] = isoDate.split('-');
    return `${MONTHS[Number(m) - 1]} ${y}`;
}

/** Latest of a list of YYYY-MM-DD dates (string compare is safe for ISO dates). */
export function latestDate(dates: (string | null | undefined)[]): string | undefined {
    const sorted = dates.filter((d): d is string => Boolean(d)).sort();
    return sorted[sorted.length - 1];
}

/**
 * "2026-04-20" → "2026-04-20T00:00:00+00:00". Google's ProfilePage rich result rejects
 * date-only values for dateCreated/dateModified ("Invalid datetime value").
 */
export function isoDateTime(isoDate: string): string {
    return isoDate.includes('T') ? isoDate : `${isoDate}T00:00:00+00:00`;
}

export interface Crumb {
    name: string;
    path: string;
}

/** schema.org BreadcrumbList; always starts at Home. */
export function breadcrumbJsonLd(crumbs: Crumb[]) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.name,
            item: absoluteUrl(c.path),
        })),
    };
}

export const ORGANIZATION = {
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
} as const;
