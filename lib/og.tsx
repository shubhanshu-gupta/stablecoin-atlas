// Shared pieces for the 1200x630 social preview images (opengraph-image.tsx / twitter-image.tsx).
// Rendered by next/og (Satori): only flexbox layout, inline styles, and every multi-child div needs display:flex.
import { readFile } from 'fs/promises';
import path from 'path';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import { flagImage } from './ogFlags';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

/** Brand tokens from app/globals.css. */
export const BRAND = {
    primary: '#6366f1',
    secondary: '#06b6d4',
    accent: '#f43f5e',
    background: '#0a0a0a',
    surface: '#171717',
    border: 'rgba(255,255,255,0.10)',
    foreground: '#ededed',
    muted: '#a1a1aa',
};

/** Same palette as the site's status badges. */
export const TONE = {
    green: { fg: '#4ade80', bg: 'rgba(34,197,94,0.14)', border: 'rgba(34,197,94,0.45)' },
    blue: { fg: '#60a5fa', bg: 'rgba(59,130,246,0.14)', border: 'rgba(59,130,246,0.45)' },
    purple: { fg: '#a78bfa', bg: 'rgba(139,92,246,0.14)', border: 'rgba(139,92,246,0.45)' },
    amber: { fg: '#fbbf24', bg: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.45)' },
    red: { fg: '#f87171', bg: 'rgba(239,68,68,0.14)', border: 'rgba(239,68,68,0.45)' },
    gray: { fg: '#d4d4d8', bg: 'rgba(161,161,170,0.12)', border: 'rgba(161,161,170,0.35)' },
};
export type Tone = keyof typeof TONE;

/** Regulation status → badge colour, matching the tracker's status pills. */
export const STATUS_TONE: Record<string, Tone> = {
    enforced: 'green',
    in_force_transitional: 'purple',
    passed: 'blue',
    proposed: 'amber',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-11-22" → "22 Nov 2026". */
export function longDate(iso: string): string {
    const [y, m, d] = iso.split('-');
    return d ? `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}` : `${MONTHS[Number(m) - 1]} ${y}`;
}

/** Coin logo from public/images/coins as a data URI, or null if there isn't one. */
export async function coinLogo(ticker: string): Promise<string | null> {
    try {
        const file = await readFile(path.join(process.cwd(), 'public', 'images', 'coins', `${ticker.toLowerCase()}.png`));
        return `data:image/png;base64,${file.toString('base64')}`;
    } catch {
        return null;
    }
}

export function Badge({ children, tone, size = 'md' }: { children: ReactNode; tone: Tone; size?: 'md' | 'lg' }) {
    const t = TONE[tone];
    const lg = size === 'lg';
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            padding: lg ? '14px 30px' : '8px 18px',
            borderRadius: 999,
            border: `2px solid ${t.border}`,
            background: t.bg,
            color: t.fg,
            fontSize: lg ? 40 : 24,
            fontWeight: 700,
            letterSpacing: lg ? 2 : 0.5,
        }}>
            {children}
        </div>
    );
}

function LogoMark({ size = 52 }: { size?: number }) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: size,
            height: size,
            flexShrink: 0,
            borderRadius: size * 0.25,
            background: BRAND.primary,
            color: '#fff',
            fontSize: size * 0.55,
            fontWeight: 700,
        }}>
            S
        </div>
    );
}

/** Branded frame: logo + section label on top, content in the middle, domain and a note at the bottom. */
export function OgFrame({ section, footnote, children }: { section?: string; footnote?: string; children: ReactNode }) {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            height: '100%',
            padding: '56px 72px',
            backgroundColor: BRAND.background,
            backgroundImage: 'radial-gradient(circle at 88% 0%, rgba(99,102,241,0.30), transparent 55%), radial-gradient(circle at 0% 100%, rgba(6,182,212,0.16), transparent 50%)',
            color: BRAND.foreground,
            fontFamily: 'sans-serif',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <LogoMark />
                    <div style={{ display: 'flex', fontSize: 32, fontWeight: 700, color: '#fff' }}>Stablecoin Atlas</div>
                </div>
                {section && <div style={{ display: 'flex', fontSize: 26, color: BRAND.muted, letterSpacing: 1 }}>{section}</div>}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center' }}>
                {children}
            </div>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: `1px solid ${BRAND.border}`,
                paddingTop: 24,
                fontSize: 26,
                color: BRAND.muted,
            }}>
                <div style={{ display: 'flex', color: BRAND.secondary, fontWeight: 700 }}>stablecoinatlas.app</div>
                {footnote && <div style={{ display: 'flex' }}>{footnote}</div>}
            </div>
        </div>
    );
}

/**
 * Renders with no network access: the font is bundled with next/og, and flags come from lib/ogFlags.
 * Don't add `emoji: 'twemoji'`. It fetches every emoji from a CDN while rendering, and one timed-out
 * fetch fails the whole Netlify build. Without it, an emoji character renders as nothing, so draw
 * images with <img> instead of emoji.
 */
export function renderOg(node: ReactNode) {
    return new ImageResponse(node as React.ReactElement, OG_SIZE);
}

/** A jurisdiction's flag at the size an emoji of `size` px would take (Twemoji's square 36×36 box). */
export function Flag({ slug, size }: { slug: string; size: number }) {
    const src = flagImage(slug);
    return src ? <img src={src} width={size} height={size} alt="" style={{ flexShrink: 0 }} /> : null;
}

export { LogoMark };
