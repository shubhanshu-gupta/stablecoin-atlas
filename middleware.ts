import { NextRequest, NextResponse } from 'next/server';
import { COIN_ORDER } from '@/lib/compare';
import { DEFAULT_ORDER } from '@/lib/regulations';
import { orderIds, splitPair, PAIR_SEPARATOR } from '@/lib/compareUrl';

/**
 * One URL per comparison. Reordered, repeated or upper-case pair slugs are sent to the canonical
 * slug here, before the request reaches the (ISR-cached) pair pages, so a redirect is never cached
 * as a page. Unknown ids pass through and the page returns 404.
 */
export function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const isRegulation = pathname.startsWith('/regulations/compare/');
    const base = isRegulation ? '/regulations/compare' : '/compare';
    const order: readonly string[] = isRegulation ? DEFAULT_ORDER : COIN_ORDER;

    const raw = splitPair(pathname.slice(base.length + 1));
    if (raw.length === 0 || raw.some((id) => !order.includes(id))) return NextResponse.next();

    const ids = orderIds(raw, order);
    const target = ids.length >= 2
        ? `${base}/${ids.join(PAIR_SEPARATOR)}`
        : `${base}?${isRegulation ? 'j' : 'coins'}=${ids.join(',')}`;

    if (target === pathname) return NextResponse.next();
    return NextResponse.redirect(new URL(target, req.url), 308);
}

export const config = {
    matcher: ['/compare/:pair', '/regulations/compare/:pair'],
};
