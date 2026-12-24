import { Metadata } from 'next';

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
    title: "What's New in Stablecoins? Latest News and Regulatory Updates",
    description: 'The latest stablecoin news and regulatory updates, gathered hourly from CoinDesk, The Block, Cointelegraph, Decrypt, PYMNTS and PaymentsJournal.',
    alternates: { canonical: 'https://stablecoinatlas.app/latest' },
    openGraph: {
        title: "What's New in Stablecoins? Latest News and Regulatory Updates",
        description: 'Stablecoin news and regulatory updates, gathered hourly from leading industry sources.',
        url: 'https://stablecoinatlas.app/latest',
        type: 'website',
    },
};

export default function LatestLayout({ children }: { children: React.ReactNode }) {
    return children;
}
