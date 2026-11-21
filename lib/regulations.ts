import { RegulatoryFramework } from './types';

export type FrameworkStatus = RegulatoryFramework['status'];

/** PRD: a jurisdiction page is stale once it is more than 90 days past its last verification. */
export const STALE_THRESHOLD_DAYS = 90;

/** Asia-first default ordering for the tracker. */
export const DEFAULT_ORDER = ['singapore', 'hong-kong', 'japan', 'uae', 'european-union', 'united-kingdom', 'united-states'];

export const STATUS_ORDER: FrameworkStatus[] = ['enforced', 'in_force_transitional', 'passed', 'proposed'];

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

export function sourceHost(url: string): string {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return url;
    }
}
