// Clean comparison URLs shared by both compare tools: /compare/usdc-vs-usdt and
// /regulations/compare/european-union-vs-united-states. Pure functions with no data import,
// so client components (the pickers) can build links without bundling the dataset.

export const PAIR_SEPARATOR = '-vs-';

/** Valid, de-duplicated ids in one fixed order, so a pair has exactly one URL. */
export function orderIds(ids: string[], order: readonly string[]): string[] {
    const known = new Set(order);
    return [...new Set(ids.map((id) => id.toLowerCase()))]
        .filter((id) => known.has(id))
        .sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

export function pairSlug(ids: string[], order: readonly string[]): string {
    return orderIds(ids, order).join(PAIR_SEPARATOR);
}

/** "usdc-vs-usdt" → ["usdc", "usdt"]; ids are matched case-insensitively. */
export function splitPair(slug: string): string[] {
    return decodeURIComponent(slug).toLowerCase().split(PAIR_SEPARATOR);
}

/**
 * Link for a selection: two or more items get the clean pair URL; zero or one stay on the
 * bare page as a query (a single item is not a comparison, so it gets no indexable URL).
 */
export function compareHref(base: string, ids: string[], order: readonly string[], queryKey: string): string {
    const ordered = orderIds(ids, order);
    return ordered.length >= 2 ? `${base}/${ordered.join(PAIR_SEPARATOR)}` : `${base}?${queryKey}=${ordered.join(',')}`;
}
