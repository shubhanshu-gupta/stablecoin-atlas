import { Metadata } from 'next';

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
    title: 'Latest Stablecoin News and Regulatory Updates',
    description: 'The most important stablecoin news, regulatory updates and ecosystem changes, gathered from leading industry sources.',
    alternates: { canonical: 'https://stablecoinatlas.app/latest' },
    openGraph: {
        title: 'Latest Stablecoin News | Stablecoin Atlas',
        description: 'Stablecoin news, regulatory updates and ecosystem changes.',
        url: 'https://stablecoinatlas.app/latest',
        type: 'website',
    },
};

export default function LatestLayout({ children }: { children: React.ReactNode }) {
    return children;
}
