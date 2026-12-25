#!/usr/bin/env node
// SEO check: crawls the sitemap of a running server and fails if any URL
//   - does not return 200 (redirects count as failures),
//   - has a missing, generic or duplicate <title>,
//   - is missing a meta description, or has one over 155 characters,
//   - lacks a self-referencing canonical, or its canonical carries a query string,
//   - lacks an og:image that loads as an image, or the summary_large_image Twitter card tags,
//   - has JSON-LD using a type or property that is not in the schema.org vocabulary
//     (or a property not valid on its type, inherited properties included).
//
// Usage:  npm run build && npm start   (in another terminal)
//         BASE_URL=http://localhost:3000 npm run test:seo
// Env:    BASE_URL     server to test (default http://localhost:3000)
//         SKIP_SCHEMA=1  skip the schema.org check (it downloads the vocabulary, ~1.5MB)

const BASE = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const SITE = 'https://stablecoinatlas.app';
const MAX_DESCRIPTION = 155;
const GENERIC_TITLE = 'Stablecoin Atlas - Cryptocurrency, Finance & Digital Assets';
const SCHEMA_VOCAB = 'https://schema.org/version/latest/schemaorg-current-https.jsonld';
// Crawl as a search bot: Next.js streams metadata into <head> for bots.
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' };

const decode = (s) => s
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

const attr = (tag, name) => {
    const m = tag.match(new RegExp(`${name}="([^"]*)"`));
    return m ? decode(m[1]) : null;
};

function parsePage(html) {
    const title = html.match(/<title>([^<]*)<\/title>/);
    const desc = [...html.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0]).find((t) => /name="description"/.test(t));
    const canon = [...html.matchAll(/<link\b[^>]*>/g)].map((m) => m[0]).find((t) => /rel="canonical"/.test(t));
    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    const meta = (key, value) => {
        const tag = [...html.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0]).find((t) => t.includes(`${key}="${value}"`));
        return tag ? attr(tag, 'content') : null;
    };
    return {
        title: title ? decode(title[1]).trim() : null,
        description: desc ? attr(desc, 'content') : null,
        canonical: canon ? attr(canon, 'href') : null,
        ogImage: meta('property', 'og:image'),
        twitterCard: meta('name', 'twitter:card'),
        twitterImage: meta('name', 'twitter:image'),
        jsonLd,
    };
}

// ─── schema.org validation ───────────────────────────────────────────────────

async function loadVocabulary() {
    const res = await fetch(SCHEMA_VOCAB);
    if (!res.ok) throw new Error(`could not download schema.org vocabulary (HTTP ${res.status})`);
    const graph = (await res.json())['@graph'];
    const arr = (x) => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
    const parents = new Map();
    const domains = new Map();
    for (const n of graph) {
        const types = arr(n['@type']);
        if (types.includes('rdfs:Class')) parents.set(n['@id'], arr(n['rdfs:subClassOf']).map((x) => x['@id']));
        if (types.includes('rdf:Property')) domains.set(n['@id'].replace(/^schema:/, ''), new Set(arr(n['schema:domainIncludes']).map((x) => x['@id'])));
    }
    const memo = new Map();
    const ancestors = (id) => {
        if (memo.has(id)) return memo.get(id);
        const out = new Set([id]);
        memo.set(id, out);
        for (const p of parents.get(id) || []) for (const a of ancestors(p)) out.add(a);
        return out;
    };
    return { parents, domains, ancestors };
}

function validateNode(node, vocab, where, errors) {
    if (Array.isArray(node)) return node.forEach((n, i) => validateNode(n, vocab, `${where}[${i}]`, errors));
    if (!node || typeof node !== 'object') return;
    const types = node['@type'] === undefined ? [] : [].concat(node['@type']);
    const lineage = new Set();
    for (const t of types) {
        const id = `schema:${t}`;
        if (!vocab.parents.has(id)) errors.push(`${where}: unknown type "${t}"`);
        else for (const a of vocab.ancestors(id)) lineage.add(a);
    }
    for (const [key, value] of Object.entries(node)) {
        if (key.startsWith('@')) continue;
        const dom = vocab.domains.get(key);
        if (!dom) errors.push(`${where}: "${key}" is not a schema.org property`);
        else if (lineage.size > 0 && ![...dom].some((d) => lineage.has(d))) {
            errors.push(`${where}: "${key}" is not valid on ${types.join('/')}`);
        }
        // Google's ProfilePage rich result rejects date-only values ("Invalid datetime value").
        if (types.includes('ProfilePage') && (key === 'dateCreated' || key === 'dateModified')
            && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(String(value))) {
            errors.push(`${where}: ProfilePage ${key} "${value}" is not a full ISO datetime with timezone`);
        }
        if (value && typeof value === 'object') validateNode(value, vocab, `${where}.${key}`, errors);
    }
}

// ─── crawl ──────────────────────────────────────────────────────────────────

async function main() {
    const sitemapRes = await fetch(`${BASE}/sitemap.xml`, { headers: HEADERS });
    if (!sitemapRes.ok) throw new Error(`sitemap.xml returned HTTP ${sitemapRes.status}`);
    const locs = [...(await sitemapRes.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
    if (locs.length === 0) throw new Error('sitemap.xml has no <loc> entries');

    const vocab = process.env.SKIP_SCHEMA ? null : await loadVocabulary();
    const failures = [];
    const titles = new Map();
    const rows = [];

    for (const loc of locs) {
        const url = new URL(loc);
        const fail = (msg) => failures.push(`${url.pathname}${url.search}: ${msg}`);
        if (url.search) fail('sitemap URL has a query string');

        const res = await fetch(`${BASE}${url.pathname}${url.search}`, { headers: HEADERS, redirect: 'manual' });
        if (res.status !== 200) {
            fail(`HTTP ${res.status}${res.headers.get('location') ? ` -> ${res.headers.get('location')}` : ''}`);
            continue;
        }
        const page = parsePage(await res.text());

        if (!page.title) fail('missing <title>');
        else {
            if (page.title === GENERIC_TITLE) fail('uses the generic site title');
            titles.set(page.title, [...(titles.get(page.title) || []), url.pathname]);
        }
        if (!page.description) fail('missing meta description');
        else if (page.description.length > MAX_DESCRIPTION) fail(`description is ${page.description.length} chars (max ${MAX_DESCRIPTION})`);

        const expected = `${SITE}${url.pathname === '/' ? '' : url.pathname}`;
        if (!page.canonical) fail('missing canonical');
        else if (page.canonical.includes('?')) fail(`canonical has a query string: ${page.canonical}`);
        else if (page.canonical.replace(/\/$/, '') !== expected) fail(`canonical ${page.canonical} is not self-referencing (expected ${expected})`);

        // Social previews: an og:image that loads as a PNG, and a large-image Twitter card.
        if (!page.ogImage) fail('missing og:image');
        else {
            const img = new URL(page.ogImage);
            const imgRes = await fetch(`${BASE}${img.pathname}${img.search}`, { headers: HEADERS });
            const type = imgRes.headers.get('content-type') || '';
            if (imgRes.status !== 200 || !type.startsWith('image/')) fail(`og:image ${img.pathname} returned HTTP ${imgRes.status} (${type || 'no content-type'})`);
            await imgRes.arrayBuffer();
        }
        if (page.twitterCard !== 'summary_large_image') fail(`twitter:card is ${page.twitterCard ?? 'missing'} (want summary_large_image)`);
        if (!page.twitterImage) fail('missing twitter:image');

        if (vocab) {
            page.jsonLd.forEach((raw, i) => {
                let data;
                try { data = JSON.parse(raw); } catch { return fail(`JSON-LD block ${i} is not valid JSON`); }
                const errors = [];
                validateNode(data, vocab, `jsonld[${i}]`, errors);
                errors.forEach(fail);
            });
        }
        rows.push({ path: url.pathname, title: page.title, desc: page.description?.length ?? 0, jsonLd: page.jsonLd.length });
    }

    for (const [title, paths] of titles) {
        if (paths.length > 1) failures.push(`duplicate title "${title}" on ${paths.join(', ')}`);
    }

    console.log(`Checked ${rows.length}/${locs.length} sitemap URLs against ${BASE}${vocab ? ' (with schema.org validation)' : ''}`);
    if (process.env.VERBOSE) for (const r of rows) console.log(`  ${r.path.padEnd(34)} desc=${String(r.desc).padStart(3)} ld=${r.jsonLd}  ${r.title}`);
    if (failures.length > 0) {
        console.error(`\n${failures.length} problem(s):`);
        for (const f of failures) console.error(`  ✗ ${f}`);
        process.exit(1);
    }
    console.log('All checks passed.');
}

main().catch((err) => {
    console.error(`SEO check could not run: ${err.message}`);
    process.exit(2);
});
