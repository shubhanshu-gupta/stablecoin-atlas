import { RegulatoryFramework } from './types';
import { compareHref } from './compareUrl';

export type FrameworkStatus = RegulatoryFramework['status'];

/** PRD: a jurisdiction page is stale once it is more than 90 days past its last verification. */
export const STALE_THRESHOLD_DAYS = 90;

/** Asia-first default ordering for the tracker. */
export const DEFAULT_ORDER = ['singapore', 'hong-kong', 'japan', 'uae', 'european-union', 'united-kingdom', 'united-states'];

export const STATUS_ORDER: FrameworkStatus[] = ['enforced', 'in_force_transitional', 'passed', 'proposed'];

/** Framework comparisons: up to 3 jurisdictions, in DEFAULT_ORDER within a pair URL. */
export const MAX_FRAMEWORK_COMPARE = 3;

/** Shown on /regulations/compare with no selection: targets the "GENIUS Act vs MiCA" query. */
export const DEFAULT_FRAMEWORK_SELECTION = ['european-union', 'united-states'];

/** Head-to-head pages worth linking and listing in the sitemap. */
export const FEATURED_FRAMEWORK_COMPARISONS: string[][] = [
    ['european-union', 'united-states'],
    ['united-kingdom', 'united-states'],
    ['european-union', 'united-kingdom'],
    ['singapore', 'hong-kong'],
    ['hong-kong', 'united-states'],
];

export const frameworkCompareHref = (slugs: string[]) =>
    compareHref('/regulations/compare', slugs, DEFAULT_ORDER, 'j');

export const FLAG_MAP: Record<string, string> = {
    'singapore': '🇸🇬',
    'hong-kong': '🇭🇰',
    'japan': '🇯🇵',
    'uae': '🇦🇪',
    'european-union': '🇪🇺',
    'united-kingdom': '🇬🇧',
    'united-states': '🇺🇸',
};

export const STATUS_LABELS: Record<FrameworkStatus, string> = {
    enforced: 'Enforced',
    in_force_transitional: 'In Force – Transitional',
    passed: 'Passed',
    proposed: 'Proposed',
};

/** CSS module class name for a status badge; each stylesheet defines these four. */
export const STATUS_CLASS_KEYS: Record<FrameworkStatus, string> = {
    enforced: 'statusEnforced',
    in_force_transitional: 'statusTransitional',
    passed: 'statusPassed',
    proposed: 'statusProposed',
};

export function flagFor(slug: string): string {
    return FLAG_MAP[slug] ?? '🌐';
}

export function daysSince(dateStr: string, now: number = Date.now()): number {
    return Math.floor((now - new Date(dateStr).getTime()) / 86_400_000);
}

export function isStale(framework: RegulatoryFramework, now: number = Date.now()): boolean {
    return daysSince(framework.last_verified_at, now) > STALE_THRESHOLD_DAYS;
}

/** Most recent verification date across all frameworks (YYYY-MM-DD). */
export function latestVerification(frameworks: RegulatoryFramework[]): string {
    const dates = frameworks.map(f => f.last_verified_at).sort();
    return dates[dates.length - 1] ?? '';
}

export interface UpcomingDeadline {
    date: string;
    event: string;
    source_url: string;
    jurisdiction: string;
    slug: string;
}

/**
 * Deadlines across all frameworks on or after `fromDate` (YYYY-MM-DD), soonest first.
 * `withinDays` limits how far ahead to look; `limit` caps the count.
 */
export function upcomingDeadlines(
    frameworks: RegulatoryFramework[],
    { fromDate, withinDays, limit }: { fromDate: string; withinDays?: number; limit?: number },
): UpcomingDeadline[] {
    let horizon: string | undefined;
    if (withinDays !== undefined) {
        const end = new Date(`${fromDate}T00:00:00Z`);
        end.setUTCDate(end.getUTCDate() + withinDays);
        horizon = end.toISOString().slice(0, 10);
    }
    const items = frameworks
        .flatMap(f => f.upcoming_deadlines.map(d => ({
            date: d.date,
            event: d.event,
            source_url: d.source_url,
            jurisdiction: f.jurisdiction_name,
            slug: f.jurisdiction_slug,
        })))
        .filter(d => d.date >= fromDate && (horizon === undefined || d.date <= horizon))
        .sort((a, b) => a.date.localeCompare(b.date));
    return limit === undefined ? items : items.slice(0, limit);
}

export function todayISO(): string {
    return new Date().toISOString().slice(0, 10);
}

export function sourceHost(url: string): string {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return url;
    }
}
