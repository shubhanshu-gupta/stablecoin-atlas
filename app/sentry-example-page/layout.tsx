import { Metadata } from 'next';

// Sentry's error-reporting test page: not content, so keep it out of search results.
export const metadata: Metadata = {
    title: 'Sentry Test Page',
    description: 'Internal page for testing Sentry error reporting.',
    robots: { index: false, follow: false },
};

export default function SentryExampleLayout({ children }: { children: React.ReactNode }) {
    return children;
}
