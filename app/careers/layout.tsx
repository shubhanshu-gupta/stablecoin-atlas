import { Metadata } from 'next';

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
    title: 'Looking for a Stablecoin Job? Product, Engineering, Compliance and Policy Roles',
    description: 'Open product, engineering, compliance and policy roles at companies building stablecoins and stablecoin payment infrastructure.',
    alternates: { canonical: 'https://stablecoinatlas.app/careers' },
    openGraph: {
        title: 'Looking for a Stablecoin Job? Product, Engineering, Compliance and Policy Roles',
        description: 'Curated stablecoin roles across product, engineering, compliance and policy.',
        url: 'https://stablecoinatlas.app/careers',
        type: 'website',
    },
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
    return children;
}
