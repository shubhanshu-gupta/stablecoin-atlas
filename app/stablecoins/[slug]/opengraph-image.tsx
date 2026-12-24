import { COMPANIES, STABLECOINS } from '@/lib/data';
import { BRAND, Badge, OG_CONTENT_TYPE, OG_SIZE, OgFrame, Tone, coinLogo, longDate, renderOg } from '@/lib/og';
import { Stablecoin } from '@/lib/types';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Stablecoin profile: peg, issuer and regulatory status';

export function generateStaticParams() {
    return STABLECOINS.map(c => ({ slug: c.id }));
}

const PLACE: Record<string, string> = { us: 'US', eu: 'EU', uk: 'UK', uae: 'UAE', sg: 'Singapore', hk: 'Hong Kong', jp: 'Japan' };

/** One badge per jurisdiction the record assesses, coloured by status. */
function regulationBadges(c: Stablecoin): { label: string; tone: Tone }[] {
    const seen = new Set<string>();
    const out: { label: string; tone: Tone }[] = [];
    const order = { Aligned: 0, 'Under review': 1, 'Not aligned': 2 } as Record<string, number>;
    for (const r of [...c.regulatory_alignments].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9))) {
        if (seen.has(r.jurisdiction_id)) continue;
        const where = PLACE[r.jurisdiction_id] ?? r.jurisdiction_id.toUpperCase();
        if (r.status === 'Aligned') out.push({ label: `${where} aligned`, tone: 'green' });
        else if (r.status === 'Under review') out.push({ label: `${where}: under review`, tone: 'amber' });
        else if (r.status === 'Not aligned') out.push({ label: `${where}: not licensed`, tone: 'red' });
        else continue;
        seen.add(r.jurisdiction_id);
    }
    return out.length > 0 ? out.slice(0, 4) : [{ label: 'No licence recorded', tone: 'gray' }];
}

type Params = { slug: string };

export default async function Image({ params }: { params: Promise<Params> | Params }) {
    const { slug } = await params;
    const c = STABLECOINS.find(x => x.id === slug);
    if (!c) return renderOg(<OgFrame section="Stablecoin profile"><div style={{ display: 'flex', fontSize: 60 }}>Not found</div></OgFrame>);

    const issuer = COMPANIES.find(co => co.id === c.issuer_company_id)?.name ?? 'Unknown issuer';
    const logo = await coinLogo(c.ticker);
    const fact = (label: string, value: string) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: 22, color: BRAND.muted, letterSpacing: 1 }}>{label}</div>
            <div style={{ display: 'flex', fontSize: 34, color: '#fff', fontWeight: 700, marginTop: 4 }}>{value}</div>
        </div>
    );

    return renderOg(
        <OgFrame section="Stablecoin profile" footnote={`Verified ${longDate(c.last_verified_at)}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
                {logo && <img src={logo} width={128} height={128} style={{ borderRadius: 64 }} alt="" />}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', fontSize: 104, fontWeight: 700, color: '#fff', letterSpacing: -3, lineHeight: 1 }}>{c.ticker}</div>
                    <div style={{ display: 'flex', fontSize: 36, color: BRAND.muted, marginTop: 6 }}>{c.name}</div>
                </div>
            </div>
            <div style={{ display: 'flex', gap: 64, marginTop: 40 }}>
                {fact('PEG', c.peg_currency)}
                {fact('ISSUER', issuer)}
                {fact('TYPE', c.type)}
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 34, flexWrap: 'wrap' }}>
                {regulationBadges(c).map(b => <Badge key={b.label} tone={b.tone}>{b.label}</Badge>)}
            </div>
        </OgFrame>
    );
}
