import { COMPANIES, REGULATORY_FRAMEWORKS, STABLECOINS } from '@/lib/data';
import { latestDate } from '@/lib/seo';
import { BRAND, OG_CONTENT_TYPE, OG_SIZE, OgFrame, longDate, renderOg } from '@/lib/og';

// Default preview for the homepage and every section page without its own image.
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Stablecoin Atlas: stablecoin regulation, reserves and market data';

export default async function Image() {
    const verified = latestDate([...STABLECOINS, ...REGULATORY_FRAMEWORKS].map(r => r.last_verified_at));
    const stat = (value: string, label: string) => (
        <div style={{ display: 'flex', flexDirection: 'column', padding: '16px 28px', borderRadius: 20, border: `1px solid ${BRAND.border}`, background: 'rgba(255,255,255,0.04)' }}>
            <div style={{ display: 'flex', fontSize: 44, fontWeight: 700, color: '#fff' }}>{value}</div>
            <div style={{ display: 'flex', fontSize: 22, color: BRAND.muted }}>{label}</div>
        </div>
    );

    return renderOg(
        <OgFrame footnote={verified ? `Verified ${longDate(verified)}` : undefined}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', fontSize: 58, fontWeight: 700, color: '#fff', letterSpacing: -2, lineHeight: 1.1 }}>
                    Stablecoin regulation, reserves and market data
                </div>
                <div style={{ display: 'flex', fontSize: 28, color: BRAND.muted, marginTop: 14 }}>
                    Which stablecoins are regulated, what backs them, and where the rules stand.
                </div>
            </div>
            <div style={{ display: 'flex', gap: 22, marginTop: 34 }}>
                {stat(String(STABLECOINS.length), 'stablecoins profiled')}
                {stat(String(REGULATORY_FRAMEWORKS.length), 'jurisdictions tracked')}
                {stat(String(COMPANIES.length), 'issuers profiled')}
            </div>
        </OgFrame>
    );
}
