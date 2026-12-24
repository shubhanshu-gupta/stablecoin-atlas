import { STABLECOINS } from './data';
import { compareHref, orderIds } from './compareUrl';

/** Shown when /compare is opened with no selection. */
export const DEFAULT_COMPARE_IDS = ['usdc', 'usdt', 'pyusd'];

export const MAX_COMPARE = 5;

/** Alphabetical: the fixed order coins appear in within a pair URL (/compare/usdc-vs-usdt). */
export const COIN_ORDER = STABLECOINS.map((c) => c.id).sort();

/** Head-to-head pages worth linking and listing in the sitemap. */
export const FEATURED_COMPARISONS: string[][] = [
    ['usdc', 'usdt'],
    ['usdc', 'pyusd'],
    ['usdc', 'eurc'],
    ['usdc', 'rlusd'],
    ['usdc', 'usdg'],
    ['usdt', 'usde'],
    ['usds', 'dai'],
];

/** Valid, de-duplicated coin ids from a legacy `?coins=` value, in the order given, capped at MAX_COMPARE. */
export function parseCompareIds(param: string | string[] | undefined): string[] {
    if (typeof param !== 'string') return [];
    const valid = new Set(COIN_ORDER);
    const ids = param.split(',').map((s) => s.trim().toLowerCase()).filter((s) => valid.has(s));
    return [...new Set(ids)].slice(0, MAX_COMPARE);
}

export const coinCompareHref = (ids: string[]) => compareHref('/compare', ids, COIN_ORDER, 'coins');

/** Link to compare `id` against the default set, without repeating it. */
export function compareHrefFor(id: string): string {
    return coinCompareHref(orderIds([id, ...DEFAULT_COMPARE_IDS.filter((d) => d !== id)].slice(0, 3), COIN_ORDER));
}
