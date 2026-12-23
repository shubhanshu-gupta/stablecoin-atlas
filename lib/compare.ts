import { STABLECOINS } from './data';

/** Shown when /compare is opened with no selection (we redirect so it gets its own URL). */
export const DEFAULT_COMPARE_IDS = ['usdc', 'usdt', 'pyusd'];

export const MAX_COMPARE = 5;

const ORDER = STABLECOINS.map((c) => c.id);
const VALID = new Set(ORDER);

/** Valid, de-duplicated coin ids from a `?coins=` value, in the order given, capped at MAX_COMPARE. */
export function parseCompareIds(param: string | string[] | undefined): string[] {
    if (typeof param !== 'string') return [];
    const ids = param.split(',').map((s) => s.trim().toLowerCase()).filter((s) => VALID.has(s));
    return [...new Set(ids)].slice(0, MAX_COMPARE);
}

/** One canonical order (the directory's), so "usdc,usdt" and "usdt,usdc" share a URL. */
export function canonicalCompareIds(ids: string[]): string[] {
    return [...new Set(ids)].filter((id) => VALID.has(id)).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
}

/** Link to compare `id` against the default set, without repeating it. */
export function compareHrefFor(id: string): string {
    const ids = [id, ...DEFAULT_COMPARE_IDS.filter((d) => d !== id)].slice(0, 3);
    return `/compare?coins=${ids.join(',')}`;
}
