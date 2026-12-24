import { COMPANIES, STABLECOINS } from '@/lib/data';
import { COIN_ORDER, FEATURED_COMPARISONS } from '@/lib/compare';
import { orderIds, pairSlug, splitPair } from '@/lib/compareUrl';
import { BRAND, Badge, OG_CONTENT_TYPE, OG_SIZE, OgFrame, coinLogo, renderOg } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Stablecoin comparison: reserves, issuers and regulatory status side by side';

export function generateStaticParams() {
    return FEATURED_COMPARISONS.map(ids => ({ pair: pairSlug(ids, COIN_ORDER) }));
}

type Params = { pair: string };

export default async function Image({ params }: { params: Promise<Params> | Params }) {
    const { pair } = await params;
    const coins = orderIds(splitPair(pair), COIN_ORDER).map(id => STABLECOINS.find(c => c.id === id)!);
    const logos = await Promise.all(coins.map(c => coinLogo(c.ticker)));
    const compact = coins.length > 3;

    return renderOg(
        <OgFrame section="Stablecoin comparison" footnote="Reserves · attestations · regulation">
            <div style={{ display: 'flex', fontSize: compact ? 64 : 84, fontWeight: 700, color: '#fff', letterSpacing: -2 }}>
                {coins.map(c => c.ticker).join(' vs ')}
            </div>
            <div style={{ display: 'flex', gap: 22, marginTop: 36 }}>
                {coins.map((c, i) => {
                    const aligned = c.regulatory_alignments.filter(r => r.status === 'Aligned').length;
                    return (
                        <div key={c.id} style={{
                            display: 'flex', flexDirection: 'column', flex: 1,
                            padding: compact ? '18px 18px' : '24px 28px', borderRadius: 20,
                            border: `1px solid ${BRAND.border}`, background: 'rgba(255,255,255,0.04)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                {logos[i] && <img src={logos[i]!} width={compact ? 44 : 56} height={compact ? 44 : 56} style={{ borderRadius: 28 }} alt="" />}
                                <div style={{ display: 'flex', fontSize: compact ? 30 : 38, fontWeight: 700, color: '#fff' }}>{c.ticker}</div>
                            </div>
                            <div style={{ display: 'flex', fontSize: compact ? 20 : 24, color: BRAND.muted, marginTop: 12 }}>
                                {COMPANIES.find(co => co.id === c.issuer_company_id)?.name} · {c.peg_currency}
                            </div>
                            <div style={{ display: 'flex', marginTop: 16 }}>
                                {aligned > 0
                                    ? <Badge tone="green">{`${aligned} jurisdiction${aligned === 1 ? '' : 's'} aligned`}</Badge>
                                    : <Badge tone="gray">No licence recorded</Badge>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </OgFrame>
    );
}
