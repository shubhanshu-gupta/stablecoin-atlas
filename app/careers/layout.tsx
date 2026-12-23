import { Metadata } from 'next';

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
    title: 'Stablecoin Jobs: Product, Engineering, Compliance and Policy Roles',
    description: 'Curated job openings across product, engineering, compliance and policy at companies building in the stablecoin ecosystem.',
    alternates: { canonical: 'https://stablecoinatlas.app/careers' },
    openGraph: {
        title: 'Stablecoin Jobs | Stablecoin Atlas',
        description: 'Curated stablecoin roles across product, engineering, compliance and policy.',
        url: 'https://stablecoinatlas.app/careers',
        type: 'website',
    },
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
    return children;
}
