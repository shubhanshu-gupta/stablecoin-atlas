import { Metadata } from 'next';

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
    title: 'Learn Stablecoins: A Structured Path from Beginner to Practitioner',
    description: 'Learn how stablecoins work in four structured stages, from the basics to reserves, regulation and real-world use, with curated resources at each step.',
    alternates: { canonical: 'https://stablecoinatlas.app/learning' },
    openGraph: {
        title: 'Learn Stablecoins | Stablecoin Atlas',
        description: 'Four structured stages, from curious beginner to confident practitioner.',
        url: 'https://stablecoinatlas.app/learning',
        type: 'website',
    },
};

export default function LearningLayout({ children }: { children: React.ReactNode }) {
    return children;
}
