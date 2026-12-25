import Link from 'next/link';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { COMPANIES, STABLECOINS } from '@/lib/data';
import JsonLd from '@/components/JsonLd';
import { absoluteUrl, breadcrumbJsonLd, fitDescription, isoDateTime, latestDate, ORGANIZATION } from '@/lib/seo';
import styles from './page.module.css';

interface Props {
    params: Promise<{ id: string }>;
}

const coinsOf = (id: string) => STABLECOINS.filter(c => c.issuer_company_id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const company = COMPANIES.find((c) => c.id === id);
    if (!company) return { title: 'Not Found' };
    const tickers = coinsOf(id).map(c => c.ticker);
    const answer = tickers.length > 0
        ? `${company.name} issues ${tickers.join(', ')}.`
        : `No stablecoins on Stablecoin Atlas are issued by ${company.name}.`;
    return {
        title: `Which Stablecoins Does ${company.name} Issue?`,
        description: fitDescription(`${answer} Reserves, attestations and regulatory status for each, plus the jurisdictions where ${company.name} operates.`),
        alternates: { canonical: absoluteUrl(`/companies/${company.id}`) },
    };
}

export async function generateStaticParams() {
    return COMPANIES.map((company) => ({
        id: company.id,
    }));
}

export default async function CompanyPage({ params }: Props) {
    const { id } = await params;
    const company = COMPANIES.find((c) => c.id === id);

    if (!company) {
        notFound();
    }

    const companyCoins = coinsOf(id);
    const url = absoluteUrl(`/companies/${company.id}`);
    // dateModified = newest verification among this company's stablecoin records.
    const modified = latestDate(companyCoins.map(c => c.last_verified_at));

    return (
        <div className={styles.page}>
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'ProfilePage',
                name: `Which Stablecoins Does ${company.name} Issue?`,
                url,
                ...(modified ? { dateModified: isoDateTime(modified) } : {}),
                publisher: ORGANIZATION,
                mainEntity: { '@type': 'Organization', name: company.name, url: company.website_url },
            }} />
            <JsonLd data={breadcrumbJsonLd([
                { name: 'Companies', path: '/companies' },
                { name: company.name, path: `/companies/${company.id}` },
            ])} />
            <div className={styles.breadcrumb}>
                <Link href="/">Home</Link>
                <span>/</span>
                <Link href="/companies">Companies</Link>
                <span>/</span>
                <span className="text-white">{company.name}</span>
            </div>

            <header className={styles.header}>
                <div className={styles.titleGroup}>
                    <h1 className={`${styles.name} text-gradient`}>{company.name}</h1>
                    <div className={styles.meta}>
                        <span className={styles.badge}>{company.category}</span>
                        <span className="text-[var(--text-secondary)]">
                            {company.jurisdiction_ids.join(', ').toUpperCase()}
                        </span>
                    </div>
                </div>

                <a
                    href={company.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.websiteBtn}
                >
                    Visit Website
                </a>
            </header>

            <section className="mb-12">
                <h2 className={styles.sectionTitle}>Issued Stablecoins</h2>
                {companyCoins.length > 0 ? (
                    <div className={styles.grid}>
                        {companyCoins.map(coin => (
                            <div key={coin.id} className={styles.card}>
                                <h3 className={styles.coinName}>{coin.name} ({coin.ticker})</h3>
                                <div className={styles.coinMeta}>
                                    <span>Peg: {coin.peg_currency}</span>
                                    <span className={styles.tag}>{coin.type}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-[var(--text-secondary)]">No stablecoins listed.</p>
                )}
            </section>
        </div>
    );
}
