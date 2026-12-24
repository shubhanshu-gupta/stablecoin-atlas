// Titles, descriptions and FAQ answers built from page data, so they stay true as records change.
import { RegulatoryFramework, Stablecoin } from './types';
import { JURISDICTIONS } from './data';
import { STATUS_LABELS } from './regulations';
import { fitDescription, monthYear } from './seo';

// ─── Regulation pages ─────────────────────────────────────────────────────────

export function regulationTitle(f: RegulatoryFramework): string {
    return `${f.jurisdiction_name} Stablecoin Regulation: ${f.framework_short_name} Status (Verified ${monthYear(f.last_verified_at)})`;
}

export function regulationDescription(f: RegulatoryFramework): string {
    const effective = f.effective_date ? ` (effective ${f.effective_date})` : '';
    const n = f.licensed_issuers.length;
    const issuers = n === 0 ? 'No licensed issuers yet.' : `${n} licensed issuer${n === 1 ? '' : 's'}.`;
    return fitDescription(
        `${f.framework_short_name} in ${f.jurisdiction_name}: ${STATUS_LABELS[f.status]}${effective}. ${issuers} Reserve, redemption and licensing rules with sources.`
    );
}

/** Framework name for running text: "the GENIUS Act", "the Stablecoins Ordinance", but "MiCA". */
function inText(shortName: string): string {
    return /\s/.test(shortName) ? `the ${shortName}` : shortName;
}

/** The three FAQ answers come straight from the record: status, licensed issuers, reserve rules. */
export function regulationFaq(f: RegulatoryFramework): { question: string; answer: string }[] {
    const name = inText(f.framework_short_name);
    const effective = f.effective_date ? `, effective ${f.effective_date}` : '';
    const verdict = {
        enforced: 'Yes.',
        in_force_transitional: 'Partly: it is in force with transitional arrangements.',
        passed: 'Not yet in full.',
        proposed: 'No, it is still a proposal.',
    }[f.status];
    const issuers = f.licensed_issuers.length === 0
        ? `No issuers are recorded as licensed under ${name} yet.`
        : `Issuers recorded as licensed or approved: ${f.licensed_issuers
            .map(i => (i.license_date ? `${i.name}, licensed ${i.license_date}` : i.name))
            .join('; ')}.`;
    return [
        {
            question: `Is ${name} enforced in ${f.jurisdiction_name}?`,
            answer: `${verdict} Status: ${STATUS_LABELS[f.status]}${effective}. ${f.status_note}`,
        },
        { question: `Who is licensed under ${name}?`, answer: issuers },
        { question: `What are the reserve rules under ${name}?`, answer: `${f.requirements.reserves.replace(/\.?\s*$/, '.')}` },
    ];
}

// ─── Stablecoin pages ─────────────────────────────────────────────────────────

const PLACE: Record<string, string> = {
    us: 'the US', eu: 'the EU', uk: 'the UK', uae: 'the UAE', sg: 'Singapore', hk: 'Hong Kong', jp: 'Japan',
};
const place = (id: string) => PLACE[id] ?? JURISDICTIONS.find(j => j.id === id)?.country_or_region ?? id.toUpperCase();

function listPlaces(ids: string[]): string {
    const names = [...new Set(ids)].map(place);
    if (names.length <= 1) return names.join('');
    return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** "USDC (USD Coin)" style label without repeating a name that equals its ticker (e.g. USD1). */
export function coinLabel(c: Stablecoin): string {
    return c.name.toUpperCase() === c.ticker.toUpperCase() ? c.ticker : `${c.name} (${c.ticker})`;
}

export function stablecoinTitle(c: Stablecoin): string {
    return `Is ${coinLabel(c)} Regulated? Reserves, Attestation & Status`;
}

/** Answer-first: the regulatory answer, then attestations, from the record's own fields. */
export function stablecoinDescription(c: Stablecoin): string {
    const aligned = c.regulatory_alignments.filter(r => r.status === 'Aligned').map(r => r.jurisdiction_id);
    const notAligned = c.regulatory_alignments.filter(r => r.status === 'Not aligned').map(r => r.jurisdiction_id);
    const review = c.regulatory_alignments.filter(r => r.status === 'Under review').map(r => r.jurisdiction_id);

    let answer: string;
    if (aligned.length > 0) answer = `${c.ticker} is aligned with stablecoin rules in ${listPlaces(aligned)}.`;
    else if (review.length > 0) answer = `${c.ticker}'s status under rules in ${listPlaces(review)} is under review.`;
    else if (notAligned.length > 0) answer = `${c.ticker} is not licensed under stablecoin rules in ${listPlaces(notAligned)}.`;
    else answer = `No regulatory licence is recorded for ${c.ticker}.`;

    const provider = c.attestation_provider?.replace(/\s*\(.*\)\s*$/, '');
    const attest = c.attestation_frequency === 'not_disclosed'
        ? 'No independent attestations.'
        : `${c.attestation_frequency[0].toUpperCase()}${c.attestation_frequency.slice(1)} attestations${provider && provider.length <= 30 ? ` by ${provider}` : ''}.`;

    return fitDescription(`${answer} ${attest} Reserves, redemption and chain addresses.`);
}
