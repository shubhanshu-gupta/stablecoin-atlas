import { Company, Jurisdiction, Regulator, Stablecoin, Corridor, RegulatoryFramework } from './types';
import seedData from '../seed-data.json';

export const JURISDICTIONS: Jurisdiction[] = [
    { id: 'sg', country_or_region: 'Singapore', flag_emoji: '🇸🇬' },
    { id: 'uk', country_or_region: 'United Kingdom', flag_emoji: '🇬🇧' },
    { id: 'us', country_or_region: 'United States', flag_emoji: '🇺🇸' },
    { id: 'eu', country_or_region: 'European Union', flag_emoji: '🇪🇺' },
    { id: 'hk', country_or_region: 'Hong Kong', flag_emoji: '🇭🇰' },
    { id: 'jp', country_or_region: 'Japan', flag_emoji: '🇯🇵' },
    { id: 'uae', country_or_region: 'United Arab Emirates', flag_emoji: '🇦🇪' },
];

export const JURISDICTION_SLUG_MAP: Record<string, string> = {
    sg: 'singapore',
    hk: 'hong-kong',
    jp: 'japan',
    uae: 'uae',
    eu: 'european-union',
    uk: 'united-kingdom',
    us: 'united-states',
};

export const JURISDICTION_ID_MAP: Record<string, string> = {
    'singapore': 'sg',
    'hong-kong': 'hk',
    'japan': 'jp',
    'uae': 'uae',
    'european-union': 'eu',
    'united-kingdom': 'uk',
    'united-states': 'us',
};

export const REGULATORY_FRAMEWORKS: RegulatoryFramework[] = seedData.frameworks as RegulatoryFramework[];

export const REGULATORS: Regulator[] = [
    { id: 'mas', name: 'Monetary Authority of Singapore', jurisdiction_id: 'sg', website_url: 'https://www.mas.gov.sg' },
    { id: 'fca', name: 'Financial Conduct Authority', jurisdiction_id: 'uk', website_url: 'https://www.fca.org.uk' },
    { id: 'nydfs', name: 'NYDFS', jurisdiction_id: 'us', website_url: 'https://www.dfs.ny.gov' },
];

export const COMPANIES: Company[] = [
    { id: 'circle', name: 'Circle', category: 'Issuer', jurisdiction_ids: ['us', 'sg', 'eu'], website_url: 'https://www.circle.com' },
    { id: 'paxos', name: 'Paxos', category: 'Issuer', jurisdiction_ids: ['us', 'sg', 'eu'], website_url: 'https://paxos.com' },
    { id: 'ripple', name: 'Ripple', category: 'Issuer', jurisdiction_ids: ['us', 'uae'], website_url: 'https://ripple.com' },
    { id: 'straitsx', name: 'StraitsX', category: 'Issuer', jurisdiction_ids: ['sg'], website_url: 'https://straitsx.com' },
    { id: 'tether', name: 'Tether', category: 'Issuer', jurisdiction_ids: [], website_url: 'https://tether.to' },
    { id: 'first_digital', name: 'First Digital', category: 'Issuer', jurisdiction_ids: [], website_url: 'https://firstdigitallabs.com' },
    { id: 'stasis', name: 'Stasis', category: 'Issuer', jurisdiction_ids: ['eu'], website_url: 'https://stasis.net' },
    { id: 'sky', name: 'Sky (formerly MakerDAO)', category: 'Issuer', jurisdiction_ids: [], website_url: 'https://sky.money' },
];

export const STABLECOINS: Stablecoin[] = [
    {
        id: 'usdc',
        coingecko_id: 'usd-coin',
        name: 'USD Coin',
        ticker: 'USDC',
        issuer_company_id: 'circle',
        peg_currency: 'USD',
        type: 'Fiat-Backed',
        summary: 'A fully reserved, fiat-backed stablecoin pegged to the US Dollar, issued by Circle.',
        badges: ['REGULATED_FRAMEWORK_ALIGNED', 'REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Held in cash and short-term US Treasuries at regulated financial institutions.',
        reserve_composition: [
            { asset_type: 'US Treasuries', percentage: 80, source_url: 'https://www.circle.com/en/transparency' },
            { asset_type: 'Cash', percentage: 20, source_url: 'https://www.circle.com/en/transparency' }
        ],
        attestation_frequency: 'monthly',
        latest_attestation_url: 'https://www.circle.com/en/transparency',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'Deloitte',
        redemption_policy_url: 'https://www.circle.com/en/legal/usdc-terms',
        redemption_policy_notes: '1:1 redemption available for registered businesses.',
        depeg_events: [
            { date: '2023-03-11', magnitude_pct: 12, notes: 'Silicon Valley Bank failure' }
        ],
        regulatory_alignments: [
            { jurisdiction_id: 'sg', framework: 'MAS Stablecoin Framework', status: 'Aligned', basis: 'Circle holds an MPI license from MAS.', last_reviewed_at: '2026-04-01' },
            { jurisdiction_id: 'eu', framework: 'MiCA EMT', status: 'Aligned', basis: 'Circle Mint France is an authorized EMI.', last_reviewed_at: '2026-04-01' }
        ],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', explorer_url: 'https://etherscan.io/token/0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' },
            { chain_name: 'Solana', contract_address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', explorer_url: 'https://solscan.io/token/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' }
        ],
        notable_events: [
            { date: '2023-09-06', action_type: 'Policy Change', summary: 'Circle announces USDC native issuance on Base mainnet.', evidence_url: 'https://www.circle.com/blog/usdc-now-available-natively-on-base' },
            { date: '2023-09-21', action_type: 'License', summary: 'Circle receives Major Payment Institution (MPI) licence from MAS.', evidence_url: 'https://www.mas.gov.sg/regulation/payments/major-payment-institutions' },
            { date: '2024-03-21', action_type: 'License', summary: 'Circle Mint France receives EMI authorisation under MiCA, enabling USDC as a regulated EMT in the EU.', evidence_url: 'https://www.circle.com/blog/circle-receives-emi-license-in-france' },
            { date: '2024-09-05', action_type: 'Chain Expansion', summary: "USDC natively launched on Arbitrum via Circle's CCTP.", evidence_url: 'https://www.circle.com/blog/usdc-now-available-natively-on-arbitrum' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'usdt',
        coingecko_id: 'tether',
        name: 'Tether USD',
        ticker: 'USDT',
        issuer_company_id: 'tether',
        peg_currency: 'USD',
        type: 'Fiat-Backed',
        summary: 'The largest fiat-backed stablecoin by market cap, issued by Tether.',
        badges: ['REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Backed by US Treasuries, reverse repo notes, money market funds, and other assets.',
        reserve_composition: [
            { asset_type: 'US Treasuries', percentage: 70 },
            { asset_type: 'Other', percentage: 30 }
        ],
        attestation_frequency: 'quarterly',
        latest_attestation_url: 'https://tether.to/en/transparency/',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'BDO Italia',
        redemption_policy_url: 'https://tether.to/en/legal/',
        redemption_policy_notes: 'Minimum redemption amount of $100k, subject to fees.',
        depeg_events: [],
        regulatory_alignments: [
            { jurisdiction_id: 'eu', framework: 'MiCA EMT', status: 'Unknown', basis: 'Awaiting clarity on EU compliance status.', last_reviewed_at: '2026-04-01' }
        ],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0xdac17f958d2ee523a2206206994597c13d831ec7', explorer_url: 'https://etherscan.io/token/0xdac17f958d2ee523a2206206994597c13d831ec7' },
            { chain_name: 'Tron', contract_address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', explorer_url: 'https://tronscan.org/#/token20/TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t' }
        ],
        notable_events: [
            { date: '2021-10-15', action_type: 'Chain Expansion', summary: 'Tether launches USDT on Avalanche C-Chain.', evidence_url: 'https://tether.to/en/tether-usd-usdt-now-available-on-avalanche/' },
            { date: '2023-06-10', action_type: 'Enforcement', summary: "CFTC and DOJ investigations into Tether's reserve practices cited in Binance settlement documents.", evidence_url: 'https://www.cftc.gov/PressRoom/PressReleases/8774-23' },
            { date: '2024-11-07', action_type: 'Attestation', summary: 'Tether publishes Q3 2024 attestation report showing $125B in reserves.', evidence_url: 'https://tether.to/en/transparency/' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'pyusd',
        coingecko_id: 'paypal-usd',
        name: 'PayPal USD',
        ticker: 'PYUSD',
        issuer_company_id: 'paxos',
        peg_currency: 'USD',
        type: 'Fiat-Backed',
        summary: 'A fiat-backed stablecoin issued by Paxos for PayPal, designed for payments.',
        badges: ['REGULATED_FRAMEWORK_ALIGNED', 'REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Fully backed by US dollar deposits, US Treasuries, and cash equivalents.',
        reserve_composition: [],
        attestation_frequency: 'monthly',
        latest_attestation_url: 'https://paxos.com/pyusd-transparency/',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'Withum',
        redemption_policy_url: 'https://paxos.com/pyusd-transparency/',
        redemption_policy_notes: '1:1 redemption through Paxos or PayPal interfaces.',
        depeg_events: [],
        regulatory_alignments: [
            { jurisdiction_id: 'us', framework: 'NYDFS BitLicense', status: 'Aligned', basis: 'Issued by Paxos, a NYDFS-regulated trust company.', last_reviewed_at: '2026-04-01' }
        ],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0x6c3ea9036406852006290770bedfcaba0e23a0e8', explorer_url: 'https://etherscan.io/token/0x6c3ea9036406852006290770bedfcaba0e23a0e8' },
            { chain_name: 'Solana', contract_address: '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZofHmWsZVA2', explorer_url: 'https://solscan.io/token/2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZofHmWsZVA2' }
        ],
        notable_events: [
            { date: '2023-08-07', action_type: 'Other', summary: 'PayPal announces PYUSD launch, the first stablecoin by a major US payments company.', evidence_url: 'https://newsroom.paypal-corp.com/2023-08-07-PayPal-Launches-U-S-Dollar-Stablecoin' },
            { date: '2024-05-29', action_type: 'Chain Expansion', summary: 'PYUSD launches natively on Solana, expanding beyond Ethereum.', evidence_url: 'https://newsroom.paypal-corp.com/2024-05-29-PayPal-USD-Launches-on-Solana' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'xsgd',
        coingecko_id: 'xsgd',
        name: 'XSGD',
        ticker: 'XSGD',
        issuer_company_id: 'straitsx',
        peg_currency: 'SGD',
        type: 'Fiat-Backed',
        summary: 'A stablecoin pegged to the Singapore Dollar, issued by StraitsX.',
        badges: ['REGULATED_FRAMEWORK_ALIGNED', 'REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Fully backed by Singapore Dollars held in regulated local banks.',
        reserve_composition: [
            { asset_type: 'Cash', percentage: 100 }
        ],
        attestation_frequency: 'monthly',
        latest_attestation_url: 'https://www.straitsx.com/transparency',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'RSM',
        redemption_policy_url: 'https://www.straitsx.com',
        redemption_policy_notes: '1:1 redemption through StraitsX platform.',
        depeg_events: [],
        regulatory_alignments: [
            { jurisdiction_id: 'sg', framework: 'MAS Stablecoin Framework', status: 'Aligned', basis: 'StraitsX is a Major Payment Institution licensed by MAS.', last_reviewed_at: '2026-04-01' }
        ],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0x70e8de73ce538da2beed35d14187f6959a8eca96', explorer_url: 'https://etherscan.io/token/0x70e8de73ce538da2beed35d14187f6959a8eca96' },
            { chain_name: 'Polygon', contract_address: '0xdc3326e71d45186f113a2f448984ca0e8d201995', explorer_url: 'https://polygonscan.com/token/0xdc3326e71d45186f113a2f448984ca0e8d201995' }
        ],
        notable_events: [
            { date: '2020-09-21', action_type: 'Other', summary: 'StraitsX launches XSGD, the first regulated SGD-pegged stablecoin.', evidence_url: 'https://straitsx.com' },
            { date: '2023-06-01', action_type: 'License', summary: 'StraitsX (Xfers) granted Major Payment Institution licence by MAS under the Payment Services Act.', evidence_url: 'https://www.mas.gov.sg/regulation/payments/major-payment-institutions' },
            { date: '2024-02-15', action_type: 'Chain Expansion', summary: 'XSGD expands to Polygon network, enabling lower-cost cross-border transfers.', evidence_url: 'https://straitsx.com' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'eurc',
        coingecko_id: 'euro-coin',
        name: 'EURC',
        ticker: 'EURC',
        issuer_company_id: 'circle',
        peg_currency: 'EUR',
        type: 'Fiat-Backed',
        summary: 'A euro-backed stablecoin issued by Circle.',
        badges: ['REGULATED_FRAMEWORK_ALIGNED', 'REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Backed 100% by euros held in euro-denominated banking accounts.',
        reserve_composition: [
            { asset_type: 'Cash', percentage: 100 }
        ],
        attestation_frequency: 'monthly',
        latest_attestation_url: 'https://www.circle.com/en/transparency',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'Deloitte',
        redemption_policy_url: 'https://www.circle.com/en/legal/eurc-terms',
        redemption_policy_notes: '1:1 redemption available for registered businesses.',
        depeg_events: [],
        regulatory_alignments: [
            { jurisdiction_id: 'eu', framework: 'MiCA EMT', status: 'Aligned', basis: 'Circle Mint France is an authorized EMI.', last_reviewed_at: '2026-04-01' }
        ],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0x1aBaEA1f7C830bD89Acc67eC4af516284b1bC33c', explorer_url: 'https://etherscan.io/token/0x1aBaEA1f7C830bD89Acc67eC4af516284b1bC33c' }
        ],
        notable_events: [
            { date: '2023-07-20', action_type: 'Other', summary: 'Circle launches EURC (formerly EUROC), a fully reserved euro stablecoin.', evidence_url: 'https://www.circle.com/blog/euro-coin-becomes-eurc' },
            { date: '2024-07-01', action_type: 'License', summary: 'EURC becomes MiCA-compliant as Circle Mint France authorised as EMI by ACPR.', evidence_url: 'https://www.circle.com/blog/circle-receives-emi-license-in-france' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'fdusd',
        coingecko_id: 'first-digital-usd',
        name: 'First Digital USD',
        ticker: 'FDUSD',
        issuer_company_id: 'first_digital',
        peg_currency: 'USD',
        type: 'Fiat-Backed',
        summary: 'A fiat-backed USD stablecoin issued in Hong Kong.',
        badges: ['REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Backed by high-quality cash and cash equivalent reserves.',
        reserve_composition: [],
        attestation_frequency: 'monthly',
        latest_attestation_url: 'https://firstdigitallabs.com',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'Prescient Assurance',
        redemption_policy_url: 'https://firstdigitallabs.com',
        redemption_policy_notes: '1:1 redemption via the First Digital Trust portal.',
        depeg_events: [],
        regulatory_alignments: [],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0xc5f0f7b66764f6ec8c8dff7ba683102295e16409', explorer_url: 'https://etherscan.io/token/0xc5f0f7b66764f6ec8c8dff7ba683102295e16409' }
        ],
        notable_events: [
            { date: '2022-06-01', action_type: 'Other', summary: 'First Digital launches FDUSD targeting institutional and exchange use in Asia.', evidence_url: 'https://firstdigitallabs.com' },
            { date: '2023-11-01', action_type: 'Attestation', summary: 'FDUSD publishes first independent attestation report from Prescient Assurance.', evidence_url: 'https://firstdigitallabs.com' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'eurs',
        coingecko_id: 'stasis-eurs',
        name: 'STASIS EURO',
        ticker: 'EURS',
        issuer_company_id: 'stasis',
        peg_currency: 'EUR',
        type: 'Fiat-Backed',
        summary: 'A euro-backed stablecoin with transparent daily account statements.',
        badges: ['REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Backed by euro reserves held in partner banks and institutions.',
        reserve_composition: [],
        attestation_frequency: 'not_disclosed',
        latest_attestation_url: 'https://stasis.net/transparency',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'BDO Malta',
        redemption_policy_url: 'https://stasis.net',
        redemption_policy_notes: 'Redeemable via STASIS wallet operations.',
        depeg_events: [],
        regulatory_alignments: [],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0xdb25f211ab05b1c97d595516f45794528a807ad8', explorer_url: 'https://etherscan.io/token/0xdb25f211ab05b1c97d595516f45794528a807ad8' }
        ],
        notable_events: [
            { date: '2018-04-01', action_type: 'Other', summary: 'STASIS launches EURS, one of the first euro-pegged stablecoins on Ethereum.', evidence_url: 'https://stasis.net' },
            { date: '2023-01-01', action_type: 'Attestation', summary: 'STASIS publishes attestation by BDO Malta confirming 1:1 euro backing.', evidence_url: 'https://stasis.net/transparency' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'gbpt',
        coingecko_id: 'tether-gbp',
        name: 'Tether GBP',
        ticker: 'GBPT',
        issuer_company_id: 'tether',
        peg_currency: 'GBP',
        type: 'Fiat-Backed',
        summary: 'A British Pound-pegged stablecoin issued by Tether.',
        badges: ['REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Backed by GBP-denominated assets and equivalents.',
        reserve_composition: [],
        attestation_frequency: 'quarterly',
        latest_attestation_url: 'https://tether.to/en/transparency/',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'BDO Italia',
        redemption_policy_url: 'https://tether.to/en/legal/',
        redemption_policy_notes: 'Minimum redemption amounts apply.',
        depeg_events: [],
        regulatory_alignments: [],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0x0000000000000000000000000000000000000000', explorer_url: 'https://etherscan.io/' } // Mock address
        ],
        notable_events: [
            { date: '2021-06-22', action_type: 'Other', summary: 'Tether launches GBPT, a British Pound-pegged stablecoin on Ethereum.', evidence_url: 'https://tether.to/en/tether-launches-gbpt-a-new-pound-sterling-denominated-stablecoin/' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'dai',
        coingecko_id: 'dai',
        name: 'DAI / USDS',
        ticker: 'DAI',
        issuer_company_id: 'sky',
        peg_currency: 'USD',
        type: 'CDP',
        summary: 'A decentralized, crypto-backed stablecoin managed by Sky (formerly MakerDAO).',
        badges: ['REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Over-collateralized by a diverse portfolio of crypto assets and real-world assets.',
        reserve_composition: [],
        attestation_frequency: 'not_disclosed',
        latest_attestation_url: null,
        latest_attestation_date: null,
        attestation_provider: null,
        redemption_policy_url: 'https://sky.money',
        redemption_policy_notes: 'Redemption occurs via the underlying CDP smart contracts.',
        depeg_events: [
            { date: '2023-03-11', magnitude_pct: 10, notes: 'Depeg mirroring USDC due to backing composition' }
        ],
        regulatory_alignments: [],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0x6b175474e89094c44da98b954eedeac495271d0f', explorer_url: 'https://etherscan.io/token/0x6b175474e89094c44da98b954eedeac495271d0f' }
        ],
        notable_events: [
            { date: '2017-12-17', action_type: 'Other', summary: 'MakerDAO launches DAI on Ethereum mainnet as the first decentralized stablecoin.', evidence_url: 'https://makerdao.com' },
            { date: '2022-11-18', action_type: 'Policy Change', summary: 'MakerDAO community votes to begin DAI rebranding effort to USDS under new Sky protocol.', evidence_url: 'https://sky.money' },
            { date: '2024-08-27', action_type: 'Policy Change', summary: 'MakerDAO rebrands to Sky; DAI officially rebranded to USDS for new mints.', evidence_url: 'https://sky.money' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        id: 'usdp',
        coingecko_id: 'paxos-standard',
        name: 'Pax Dollar',
        ticker: 'USDP',
        issuer_company_id: 'paxos',
        peg_currency: 'USD',
        type: 'Fiat-Backed',
        summary: 'A regulated USD-pegged stablecoin issued by Paxos.',
        badges: ['REGULATED_FRAMEWORK_ALIGNED', 'REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Fully backed by US dollar deposits and short-term US Treasuries.',
        reserve_composition: [],
        attestation_frequency: 'monthly',
        latest_attestation_url: 'https://paxos.com/usdp-transparency/',
        latest_attestation_date: '2026-03-31',
        attestation_provider: 'Withum',
        redemption_policy_url: 'https://paxos.com/usdp-transparency/',
        redemption_policy_notes: '1:1 redemption through Paxos platform.',
        depeg_events: [],
        regulatory_alignments: [
            { jurisdiction_id: 'us', framework: 'NYDFS BitLicense', status: 'Aligned', basis: 'Issued by Paxos, a NYDFS-regulated trust company.', last_reviewed_at: '2026-04-01' }
        ],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0x8e870d67f660d95d5be530380d0ec0bd388289e1', explorer_url: 'https://etherscan.io/token/0x8e870d67f660d95d5be530380d0ec0bd388289e1' }
        ],
        notable_events: [
            { date: '2018-09-26', action_type: 'License', summary: 'Paxos Standard Token (PAX, later USDP) launches as one of the first NYDFS-regulated stablecoins.', evidence_url: 'https://paxos.com' },
            { date: '2021-09-28', action_type: 'Policy Change', summary: 'Paxos renames PAX to Pax Dollar (USDP) to differentiate from the Paxos brand.', evidence_url: 'https://paxos.com/2021/09/28/pax-is-now-pax-dollar-usdp/' },
            { date: '2024-10-01', action_type: 'Attestation', summary: 'Paxos publishes monthly attestation confirming full 1:1 USD backing for USDP.', evidence_url: 'https://paxos.com/usdp-transparency/' },
        ],
        last_verified_at: '2026-04-20',
        created_at: '2026-04-01'
    },
    {
        // Sources: Paxos USDG docs (issuers, regulators, redemption, addresses), launch releases, transparency page.
        id: 'usdg',
        coingecko_id: 'global-dollar',
        name: 'Global Dollar',
        ticker: 'USDG',
        issuer_company_id: 'paxos',
        peg_currency: 'USD',
        type: 'Fiat-Backed',
        summary: 'A US dollar stablecoin issued by Paxos in Singapore under an MAS Major Payment Institution licence and in the EU under MiCA, distributed through the Global Dollar Network of partners.',
        badges: ['REGULATED_FRAMEWORK_ALIGNED', 'REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Backed 1:1 by US dollar deposits, short-duration US government securities and other cash equivalents, held in segregated accounts.',
        reserve_composition: [],
        attestation_frequency: 'monthly',
        latest_attestation_url: 'https://paxos.com/usdg-transparency',
        latest_attestation_date: '2026-10',
        attestation_provider: 'KPMG LLP (since Feb 2026; Enrome LLP before)',
        redemption_policy_url: 'https://docs.paxos.com/guides/stablecoin/usdg',
        redemption_policy_notes: 'Fully redeemable from Paxos one-to-one for US dollars (1 USDG = 1 USD) via the Paxos platform.',
        depeg_events: [],
        regulatory_alignments: [
            { jurisdiction_id: 'sg', framework: 'Payment Services Act — Major Payment Institution licence', status: 'Aligned', basis: 'Issued by Paxos Digital Singapore Pte. Ltd., a Major Payment Institution supervised by MAS.', evidence_url: 'https://docs.paxos.com/guides/stablecoin/usdg', last_reviewed_at: '2026-12-20' },
            { jurisdiction_id: 'eu', framework: 'MiCA (e-money token)', status: 'Aligned', basis: 'Issued in the EU by Paxos Issuance Europe Oy, supervised by FIN-FSA, in compliance with MiCA.', evidence_url: 'https://docs.paxos.com/guides/stablecoin/usdg', last_reviewed_at: '2026-12-20' },
        ],
        supported_chains: [
            { chain_name: 'Ethereum', contract_address: '0xe343167631d89B6Ffc58B88d6b7fB0228795491D', explorer_url: 'https://etherscan.io/token/0xe343167631d89B6Ffc58B88d6b7fB0228795491D', bridge_supported: true },
            { chain_name: 'Solana', contract_address: '2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH', explorer_url: 'https://solscan.io/token/2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH', bridge_supported: true },
            { chain_name: 'Arbitrum', contract_address: '0x004B506865409877C9fA29bfb1ebA929984B9bbC', explorer_url: 'https://arbiscan.io/token/0x004B506865409877C9fA29bfb1ebA929984B9bbC', bridge_supported: true },
            { chain_name: 'Ink', contract_address: '0xe343167631d89B6Ffc58B88d6b7fB0228795491D', explorer_url: 'https://explorer.inkonchain.com/token/0xe343167631d89B6Ffc58B88d6b7fB0228795491D', bridge_supported: true },
            { chain_name: 'Mantle', contract_address: '0x063C1d1ef6e9099Ce3E8e9AD5C6173d12C49C086', explorer_url: 'https://mantlescan.xyz/token/0x063C1d1ef6e9099Ce3E8e9AD5C6173d12C49C086', bridge_supported: true },
            { chain_name: 'Robinhood Chain', contract_address: '0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168', explorer_url: 'https://robinhoodchain.blockscout.com/token/0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168', bridge_supported: true },
            { chain_name: 'X Layer', contract_address: '0x4ae46a509F6b1D9056937BA4500cb143933D2dc8', explorer_url: 'https://web3.okx.com/explorer/xlayer/token/0x4ae46a509F6b1D9056937BA4500cb143933D2dc8', bridge_supported: true },
        ],
        notable_events: [
            { date: '2024-11-01', action_type: 'Other', summary: 'Paxos launches USDG, issued by Paxos Digital Singapore under its MAS Major Payment Institution licence; available first on Ethereum.', evidence_url: 'https://www.paxos.com/blog/paxos-introduces-global-dollar-usdg' },
            { date: '2025-07-01', action_type: 'License', summary: 'USDG launches in the EU, issued by Paxos Issuance Europe in compliance with MiCA; available on Solana, Ethereum and Ink.', evidence_url: 'https://www.paxos.com/newsroom/global-dollar-(usdg)-launches-in-the-eu' },
            { date: '2026-02-27', action_type: 'Attestation', summary: 'KPMG LLP takes over the monthly USDG reserve attestations from Enrome LLP.', evidence_url: 'https://paxos.com/usdg-transparency' },
        ],
        last_verified_at: '2026-12-20',
        created_at: '2026-12-20'
    },
    {
        // Sources: Ripple RLUSD docs (issuer, reserves, Deloitte, addresses, explorers), transparency page, NYDFS/DFSA/OCC coverage.
        id: 'rlusd',
        coingecko_id: 'ripple-usd',
        name: 'Ripple USD',
        ticker: 'RLUSD',
        issuer_company_id: 'ripple',
        peg_currency: 'USD',
        type: 'Fiat-Backed',
        summary: "A US dollar stablecoin for institutions, issued by Ripple's NYDFS-chartered trust company and live on the XRP Ledger, Ethereum and several Layer 2 networks.",
        badges: ['REGULATED_FRAMEWORK_ALIGNED', 'REDEMPTION_POLICY_DISCLOSED', 'ATTESTATION_OR_AUDIT_LINKED'],
        backing_description: 'Backed 1:1 by US Treasury bills with three months or less to maturity, government money market funds, overnight reverse repos and deposits at US-chartered banks, held in segregated reserve accounts under NYDFS stablecoin guidance.',
        reserve_composition: [],
        attestation_frequency: 'monthly',
        latest_attestation_url: 'https://ripple.com/products/stablecoin/transparency/',
        latest_attestation_date: '2026-10',
        attestation_provider: 'Deloitte',
        redemption_policy_url: 'https://docs.ripple.com/products/stablecoin/overview/rlusd',
        redemption_policy_notes: 'Redeemable 1:1 for US dollars. Direct minting and redemption are limited to enterprise institutions that pass Ripple\'s KYC/AML onboarding.',
        depeg_events: [],
        regulatory_alignments: [
            { jurisdiction_id: 'us', framework: 'NYDFS limited purpose trust charter', status: 'Aligned', basis: 'Issued by Standard Custody & Trust Company, LLC (Ripple Custody & Trust Co.), chartered and supervised by NYDFS; reserves follow NYDFS guidance on USD-backed stablecoins.', evidence_url: 'https://ripple.com/products/stablecoin/transparency/', last_reviewed_at: '2026-12-20' },
            { jurisdiction_id: 'us', framework: 'GENIUS Act / OCC', status: 'Under review', basis: 'OCC gave final approval to Ripple National Trust Bank on 26 Oct 2026 to manage RLUSD reserves. RLUSD is still issued by the NYDFS trust company; its status as a permitted issuer under the GENIUS Act (effective 18 Jan 2027) is not yet settled.', evidence_url: 'https://theblock.co/news/regulation/2026-10-26-ripple-gains-final-occ-approval-rlusd-431810', last_reviewed_at: '2026-12-20' },
            { jurisdiction_id: 'uae', framework: 'DFSA Recognised Crypto Token (DIFC)', status: 'Aligned', basis: 'Recognised by the Dubai Financial Services Authority on 3 Jun 2025 for use by DFSA-licensed firms in the DIFC.', evidence_url: 'https://ripple.com/ripple-press/rlusd-stablecoin-dfsa-approval/', last_reviewed_at: '2026-12-20' },
            { jurisdiction_id: 'jp', framework: 'Payment Services Act — electronic payment instruments', status: 'Aligned', basis: 'Distributed in Japan by SBI VC Trade, a registered electronic payment instruments exchange service provider.', evidence_url: 'https://www.fsa.go.jp/en/regulated/licensed/denshikessaisyudan.pdf', last_reviewed_at: '2026-12-20' },
        ],
        supported_chains: [
            { chain_name: 'XRP Ledger (issuer)', contract_address: 'rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De', explorer_url: 'https://livenet.xrpl.org/accounts/rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De' },
            { chain_name: 'Ethereum', contract_address: '0x8292bb45bf1ee4d140127049757c2e0ff06317ed', explorer_url: 'https://etherscan.io/token/0x8292bb45bf1ee4d140127049757c2e0ff06317ed' },
            { chain_name: 'Base', contract_address: '0x8d58c0c60b8d6b88fa98b291a646db34d0f98258', explorer_url: 'https://basescan.org/token/0x8d58c0c60b8d6b88fa98b291a646db34d0f98258' },
            { chain_name: 'Ink', contract_address: '0x8d58c0c60b8d6b88fa98b291a646db34d0f98258', explorer_url: 'https://explorer.inkonchain.com/address/0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258' },
            { chain_name: 'Optimism', contract_address: '0x8d58c0c60b8d6b88fa98b291a646db34d0f98258', explorer_url: 'https://explorer.optimism.io/token/0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258' },
            { chain_name: 'Robinhood Chain', contract_address: '0x8d58c0c60b8d6b88fa98b291a646db34d0f98258', explorer_url: 'https://robinhoodchain.blockscout.com/token/0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258' },
            { chain_name: 'Unichain', contract_address: '0x8d58c0c60b8d6b88fa98b291a646db34d0f98258', explorer_url: 'https://unichain.blockscout.com/address/0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258' },
            { chain_name: 'XRPL EVM Sidechain', contract_address: '0x8d58c0c60b8d6b88fa98b291a646db34d0f98258', explorer_url: 'https://explorer.xrplevm.org/address/0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258' },
        ],
        notable_events: [
            { date: '2024-12-10', action_type: 'License', summary: 'NYDFS gives final approval for RLUSD.', evidence_url: 'https://www.theblock.co/news/markets/2024-12-10-rlusd-ripples-stablecoin-gains-approval-from-new-yorks-dept-of-financial-services-330262' },
            { date: '2024-12-17', action_type: 'Other', summary: 'RLUSD launches, with initial listings on exchanges including Uphold, Bitstamp and Bitso.', evidence_url: 'https://www.fortune.com/crypto/2024/12/16/ripple-announces-launch-rlusd-stablecoin' },
            { date: '2025-06-03', action_type: 'License', summary: 'Dubai Financial Services Authority recognises RLUSD as a Recognised Crypto Token for use in the DIFC.', evidence_url: 'https://ripple.com/ripple-press/rlusd-stablecoin-dfsa-approval/' },
            { date: '2025-12-12', action_type: 'License', summary: 'OCC grants conditional approval for Ripple National Trust Bank.', evidence_url: 'https://occ.gov/news-issuances/news-releases/2025/nr-occ-2025-125.html' },
            { date: '2026-10-26', action_type: 'License', summary: 'OCC grants final approval for Ripple National Trust Bank, which can manage RLUSD reserves; issuance stays with the NYDFS trust company.', evidence_url: 'https://theblock.co/news/regulation/2026-10-26-ripple-gains-final-occ-approval-rlusd-431810' },
        ],
        last_verified_at: '2026-12-20',
        created_at: '2026-12-20'
    }
];

/** CoinGecko id → Atlas entity page slug. Market feeds (CoinGecko, DefiLlama's gecko_id) are matched through this. */
export const STABLECOIN_SLUG_BY_COINGECKO_ID: Record<string, string> = Object.fromEntries(
    STABLECOINS.map(c => [c.coingecko_id, c.id])
);

export const CORRIDORS: Corridor[] = [
    {
        id: 'sg-uk',
        source_jurisdiction_id: 'sg',
        target_jurisdiction_id: 'uk',
        description: 'Singapore to United Kingdom'
    },
    {
        id: 'us-uk',
        source_jurisdiction_id: 'us',
        target_jurisdiction_id: 'uk',
        description: 'United States to United Kingdom'
    },
    {
        id: 'uk-eu',
        source_jurisdiction_id: 'uk',
        target_jurisdiction_id: 'eu',
        description: 'United Kingdom to European Union'
    },
];
