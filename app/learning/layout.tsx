import { Metadata } from 'next';

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
    title: 'How Do Stablecoins Work? A Four-Stage Learning Path',
    description: 'Learn how stablecoins work in four stages, from what backs a stablecoin to reserves, regulation and real-world use, with curated resources.',
    alternates: { canonical: 'https://stablecoinatlas.app/learning' },
    openGraph: {
        title: 'How Do Stablecoins Work? A Four-Stage Learning Path',
        description: 'Four structured stages, from curious beginner to confident practitioner.',
        url: 'https://stablecoinatlas.app/learning',
        type: 'website',
    },
};

export default function LearningLayout({ children }: { children: React.ReactNode }) {
    return children;
}
