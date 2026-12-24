// /llms.txt (llmstxt.org format), generated from the same data as the pages so it never goes stale.
import { COMPANIES, CORRIDORS, JURISDICTIONS, REGULATORY_FRAMEWORKS, STABLECOINS } from '@/lib/data';
import { COIN_ORDER, FEATURED_COMPARISONS } from '@/lib/compare';
import { DEFAULT_ORDER, FEATURED_FRAMEWORK_COMPARISONS, STATUS_LABELS } from '@/lib/regulations';
import { orderIds, pairSlug } from '@/lib/compareUrl';
import { absoluteUrl, latestDate } from '@/lib/seo';
import { coinLabel, stablecoinDescription } from '@/lib/seoContent';
import { longDate } from '@/lib/og';

export const dynamic = 'force-static';

const link = (name: string, path: string, summary: string) => `- [${name}](${absoluteUrl(path)}): ${summary}`;

function build(): string {
    const verified = latestDate([...STABLECOINS, ...REGULATORY_FRAMEWORKS].map(r => r.last_verified_at));
    const frameworks = [...REGULATORY_FRAMEWORKS].sort((a, b) => DEFAULT_ORDER.indexOf(a.jurisdiction_slug) - DEFAULT_ORDER.indexOf(b.jurisdiction_slug));
    const coins = [...STABLECOINS].sort((a, b) => a.ticker.localeCompare(b.ticker));
    const ticker = (id: string) => STABLECOINS.find(c => c.id === id)?.ticker ?? id;
    const shortName = (slug: string) => REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === slug)?.framework_short_name ?? slug;
    const place = (id: string) => JURISDICTIONS.find(j => j.id === id)?.country_or_region ?? id.toUpperCase();

    const regulation = frameworks.map(f => {
        const n = f.licensed_issuers.length;
        const effective = f.effective_date ? `, effective ${f.effective_date}` : '';
        return link(
            `${f.jurisdiction_name}: ${f.framework_short_name}`,
            `/regulations/${f.jurisdiction_slug}`,
            `${STATUS_LABELS[f.status]}${effective}; ${n === 0 ? 'no licensed issuers yet' : `${n} licensed issuer${n === 1 ? '' : 's'}`}; regulators: ${f.regulators.join(', ')}. Verified ${longDate(f.last_verified_at)}.`,
        );
    });

    const lines = [
        '# Stablecoin Atlas',
        '',
        '> A source-linked reference on stablecoins: which ones are regulated and where, what backs them, how they are attested and redeemed, and where stablecoin rules stand in seven major jurisdictions.',
        '',
        `Stablecoin Atlas profiles ${STABLECOINS.length} stablecoins from ${COMPANIES.length} issuers and tracks stablecoin regulation in ${frameworks.length} jurisdictions. Records carry a last-verified date and link to primary sources (regulators, legislation, issuer disclosures) or clearly labelled secondary ones. Data last verified ${verified ? longDate(verified) : 'recently'}. Content is informational only and is not legal, financial or investment advice.`,
        '',
        '## Key sections',
        link('Regulation tracker', '/regulations', `Status, requirements, deadlines and sources for stablecoin frameworks in ${frameworks.map(f => f.jurisdiction_name).join(', ')}.`),
        link('Stablecoin directory', '/stablecoins', 'Every profiled stablecoin with issuer, reserve backing, attestation practice, regulatory alignment and chain support.'),
        link('Compare stablecoins', '/compare', 'Side-by-side reserves, attestations, redemption and regulatory status for up to five stablecoins.'),
        link('Compare regulatory frameworks', '/regulations/compare', 'Side-by-side status, reserve, redemption, capital and licensing rules for up to three jurisdictions.'),
        link('Issuers', '/companies', 'The companies behind each stablecoin and where they operate.'),
        link('Latest', '/latest', 'Stablecoin news and regulatory updates, gathered hourly from industry sources.'),
        '',
        `## Regulation pages (${frameworks.length} jurisdictions)`,
        ...regulation,
        '',
        '## Stablecoin profiles',
        ...coins.map(c => link(coinLabel(c), `/stablecoins/${c.id}`, stablecoinDescription(c))),
        '',
        '## Comparisons',
        ...FEATURED_COMPARISONS.map(ids => {
            const ordered = orderIds(ids, COIN_ORDER);
            return link(ordered.map(ticker).join(' vs '), `/compare/${pairSlug(ids, COIN_ORDER)}`, 'Reserves, attestations, redemption and regulatory status side by side.');
        }),
        ...FEATURED_FRAMEWORK_COMPARISONS.map(slugs => {
            const ordered = orderIds(slugs, DEFAULT_ORDER);
            return link(ordered.map(shortName).join(' vs '), `/regulations/compare/${pairSlug(slugs, DEFAULT_ORDER)}`, `Stablecoin rules in ${ordered.map(s => REGULATORY_FRAMEWORKS.find(f => f.jurisdiction_slug === s)!.jurisdiction_name).join(' and ')} side by side.`);
        }),
        '',
        '## Guides',
        link('Learning path', '/learning', 'How stablecoins work, in four stages from basics to reserves, regulation and real-world use.'),
        link('Corridor playbooks', '/playbooks', 'Step-by-step guides for sending money abroad with stablecoins.'),
        ...CORRIDORS.map(c => link(
            `${place(c.source_jurisdiction_id)} to ${place(c.target_jurisdiction_id)}`,
            `/playbooks/${c.id}`,
            `Which regulated stablecoin to use, how to convert at each end, and a safety checklist.`,
        )),
        link('Careers', '/careers', 'Open product, engineering, compliance and policy roles at stablecoin companies.'),
        '',
        '## Optional',
        link('About', '/about', 'What Stablecoin Atlas is and how it works.'),
        link('Disclaimer', '/disclaimer', 'Not investment, financial or legal advice.'),
        link('Sitemap', '/sitemap.xml', 'Every page with its last-verified date.'),
        '',
    ];
    return lines.join('\n');
}

export function GET() {
    return new Response(build(), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
}
