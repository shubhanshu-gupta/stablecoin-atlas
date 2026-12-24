import { MetadataRoute } from 'next';

// Crawlers named explicitly so their access is a deliberate choice, not a default.
// A crawler that matches a named group ignores the '*' group, so each group repeats the same disallows.
const NAMED_CRAWLERS = [
    'GPTBot',          // OpenAI
    'ClaudeBot',       // Anthropic
    'PerplexityBot',   // Perplexity
    'Google-Extended', // Google AI training / grounding (separate from Googlebot search)
    'Bingbot',         // Microsoft Bing
];

const DISALLOW = ['/api/', '/private/'];

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            ...NAMED_CRAWLERS.map(userAgent => ({ userAgent, allow: '/', disallow: DISALLOW })),
            { userAgent: '*', allow: '/', disallow: DISALLOW },
        ],
        sitemap: 'https://stablecoinatlas.app/sitemap.xml',
    };
}
