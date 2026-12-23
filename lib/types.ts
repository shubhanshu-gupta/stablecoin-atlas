export type Jurisdiction = {
    id: string;
    country_or_region: string; // e.g., 'Singapore', 'European Union'
    flag_emoji: string;
    notes?: string;
};

export type Regulator = {
    id: string;
    name: string; // e.g., 'MAS', 'FCA'
    jurisdiction_id: string;
    website_url: string;
};

export type Company = {
    id: string;
    name: string; // e.g., 'Circle', 'Paxos'
    logo_url?: string;
    category: 'Issuer' | 'Exchange' | 'Custodian' | 'Infrastructure';
    jurisdiction_ids: string[];
    website_url: string;
};

export type DepegEvent = {
    date: string; // YYYY-MM-DD
    magnitude_pct: number;
    notes: string;
};

export type NotableEvent = {
    date: string; // YYYY-MM-DD
    action_type: 'License' | 'Chain Expansion' | 'Attestation' | 'Enforcement' | 'Policy Change' | 'Other';
    summary: string; // One-line description
    evidence_url?: string;
};

export type RegulatoryAlignment = {
    jurisdiction_id: string;
    framework: string;
    /** 'Not aligned' = issuer or regulator documents show the coin is outside this regime. */
    status: 'Aligned' | 'Under review' | 'Not aligned' | 'Not applicable' | 'Unknown';
    basis: string;
    evidence_url?: string;
    last_reviewed_at: string;
};

export type SupportedChain = {
    chain_name: string;
    contract_address: string;
    explorer_url: string;
    bridge_supported?: boolean;
};

export type ReserveAsset = {
    asset_type: string;
    percentage: number;
    source_url?: string;
};

export type Stablecoin = {
    id: string;
    name: string; // e.g., 'USDC', 'XSGD'
    ticker: string;
    /** CoinGecko id; also how DefiLlama data (which carries gecko_id) is matched to this page. */
    coingecko_id: string;
    issuer_company_id: string;
    peg_currency: 'USD' | 'EUR' | 'SGD' | 'GBP' | 'Other';
    /** 'Synthetic' = dollar value kept by hedged crypto positions rather than cash reserves (e.g. USDe). */
    type: 'Fiat-Backed' | 'Algorithmic' | 'Commodity-Backed' | 'CDP' | 'Synthetic';
    summary: string;
    badges: string[]; // e.g., 'REGULATED_FRAMEWORK_ALIGNED', 'REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'
    
    // Zone 2
    backing_description: string;
    reserve_composition: ReserveAsset[];
    attestation_frequency: 'monthly' | 'quarterly' | 'annual' | 'not_disclosed';
    latest_attestation_url: string | null;
    latest_attestation_date: string | null;
    attestation_provider: string | null;
    redemption_policy_url: string | null;
    redemption_policy_notes: string;
    depeg_events: DepegEvent[];
    
    // Zone 3
    regulatory_alignments: RegulatoryAlignment[];
    
    // Zone 4
    supported_chains: SupportedChain[];
    
    // Zone 6
    notable_events: NotableEvent[];

    last_verified_at: string;
    created_at: string;
};

export type Corridor = {
    id: string;
    source_jurisdiction_id: string;
    target_jurisdiction_id: string;
    description: string; // e.g., 'Singapore to UK'
};

/** primary = regulator / legislature / government; secondary = law firm, press, research. */
export type SourceType = 'primary' | 'secondary';

export interface RegulatorySource {
    url: string;
    source_type: SourceType;
}

export interface RegulatoryMilestone {
    date: string;
    event: string;
    source_url: string;
    source_type: SourceType;
}

export interface RegulatoryDeadline {
    date: string;
    event: string;
    source_url: string;
    source_type: SourceType;
}

/** One editorial update to a framework record, shown in the "What changed" feed. */
export interface RegulatoryChange {
    date: string;
    summary: string;
}

/** A parallel sub-regime within one jurisdiction (e.g. UAE: CBUAE / VARA / ADGM). */
export interface RegulatoryRegime {
    name: string;
    regulator: string;
    scope: string;
    source_url: string;
    source_type: SourceType;
}

export interface LicensedIssuer {
    name: string;
    entity_page_slug: string | null;
    license_date: string | null;
    source_url: string;
    note?: string;
}

export interface RegulatoryFrameworkRequirements {
    reserves: string;
    redemption: string;
    capital: string;
    attestation: string;
    licensing: string;
}

export interface RegulatoryFramework {
    jurisdiction_slug: string;
    jurisdiction_name: string;
    framework_name: string;
    /** Short label for titles and comparisons, e.g. "GENIUS Act", "MiCA". */
    framework_short_name: string;
    regulators: string[];
    status: 'proposed' | 'passed' | 'in_force_transitional' | 'enforced';
    status_note: string;
    /** Date the framework took (or takes) effect; null when not yet fixed. */
    effective_date: string | null;
    effective_date_note?: string;
    scope_summary: string;
    requirements: RegulatoryFrameworkRequirements;
    /** Source backing the requirements table. */
    requirements_source: RegulatorySource;
    regimes?: RegulatoryRegime[];
    milestones: RegulatoryMilestone[];
    upcoming_deadlines: RegulatoryDeadline[];
    licensed_issuers: LicensedIssuer[];
    sources: RegulatorySource[];
    /** Terms used to match Latest news items to this jurisdiction. */
    news_keywords: string[];
    /** Editorial change log, newest first. */
    changelog: RegulatoryChange[];
    /** When an editor last checked this record against its sources. Drives staleness. */
    last_verified_at: string;
    /** When the next scheduled review is due. */
    next_review_at: string;
}
