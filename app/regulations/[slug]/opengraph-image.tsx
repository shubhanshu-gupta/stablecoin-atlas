import { REGULATORY_FRAMEWORKS } from '@/lib/data';
import { STATUS_LABELS, flagFor } from '@/lib/regulations';
import { BRAND, Badge, OG_CONTENT_TYPE, OG_SIZE, OgFrame, STATUS_TONE, longDate, renderOg } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Stablecoin regulation status, licensed issuers and verification date';

export function generateStaticParams() {
    return REGULATORY_FRAMEWORKS.map(f => ({ slug: f.jurisdiction_slug }));
}

type Params = { slug: string };

export default async function Image({ params }: { params: Promise<Params> | Params }) {
    const { slug } = await params;
    const f = REGULATORY_FRAMEWORKS.find(x => x.jurisdiction_slug === slug);
    if (!f) return renderOg(<OgFrame section="Regulation tracker"><div style={{ display: 'flex', fontSize: 60 }}>Not found</div></OgFrame>);

    const n = f.licensed_issuers.length;
    const issuers = n === 0 ? 'No licensed issuers yet' : `${n} licensed issuer${n === 1 ? '' : 's'}`;

    return renderOg(
        <OgFrame section="Stablecoin regulation tracker" footnote={`Verified ${longDate(f.last_verified_at)}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
                <div style={{ display: 'flex', fontSize: 132, lineHeight: 1 }}>{flagFor(f.jurisdiction_slug)}</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', fontSize: f.jurisdiction_name.length > 16 ? 66 : 80, fontWeight: 700, color: '#fff', letterSpacing: -2, lineHeight: 1.05 }}>
                        {f.jurisdiction_name}
                    </div>
                    <div style={{ display: 'flex', fontSize: 34, color: BRAND.muted, marginTop: 8 }}>{f.framework_short_name}</div>
                </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 46 }}>
                <Badge tone={STATUS_TONE[f.status]} size="lg">{STATUS_LABELS[f.status].toUpperCase()}</Badge>
                <div style={{ display: 'flex', fontSize: 34, color: BRAND.foreground }}>{issuers}</div>
            </div>
        </OgFrame>
    );
}
