import { REGULATORY_FRAMEWORKS } from '@/lib/data';
import { DEFAULT_ORDER, FEATURED_FRAMEWORK_COMPARISONS, STATUS_LABELS, flagFor } from '@/lib/regulations';
import { orderIds, pairSlug, splitPair } from '@/lib/compareUrl';
import { BRAND, Badge, OG_CONTENT_TYPE, OG_SIZE, OgFrame, STATUS_TONE, longDate, renderOg } from '@/lib/og';
import { latestDate } from '@/lib/seo';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Stablecoin regulation compared side by side: status, licensed issuers and rules';

export function generateStaticParams() {
    return FEATURED_FRAMEWORK_COMPARISONS.map(slugs => ({ pair: pairSlug(slugs, DEFAULT_ORDER) }));
}

type Params = { pair: string };

export default async function Image({ params }: { params: Promise<Params> | Params }) {
    const { pair } = await params;
    const frameworks = orderIds(splitPair(pair), DEFAULT_ORDER)
        .map(s => REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === s))
        .filter(f => f !== undefined);
    const verified = latestDate(frameworks.map(f => f.last_verified_at));
    const three = frameworks.length > 2;

    return renderOg(
        <OgFrame section="Regulation comparison" footnote={verified ? `Verified ${longDate(verified)}` : undefined}>
            <div style={{ display: 'flex', fontSize: three ? 56 : 68, fontWeight: 700, color: '#fff', letterSpacing: -2, lineHeight: 1.1 }}>
                {frameworks.map(f => f.framework_short_name).join(' vs ')}
            </div>
            <div style={{ display: 'flex', gap: 22, marginTop: 34 }}>
                {frameworks.map(f => {
                    const n = f.licensed_issuers.length;
                    return (
                        <div key={f.jurisdiction_slug} style={{
                            display: 'flex', flexDirection: 'column', flex: 1, padding: '22px 26px', borderRadius: 20,
                            border: `1px solid ${BRAND.border}`, background: 'rgba(255,255,255,0.04)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                <div style={{ display: 'flex', fontSize: 52, lineHeight: 1 }}>{flagFor(f.jurisdiction_slug)}</div>
                                <div style={{ display: 'flex', fontSize: three ? 26 : 32, fontWeight: 700, color: '#fff' }}>{f.jurisdiction_name}</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 18 }}>
                                <Badge tone={STATUS_TONE[f.status]}>{STATUS_LABELS[f.status].toUpperCase()}</Badge>
                                <div style={{ display: 'flex', fontSize: 22, color: BRAND.muted }}>
                                    {n === 0 ? 'No licensed issuers yet' : `${n} licensed issuer${n === 1 ? '' : 's'}`}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </OgFrame>
    );
}
