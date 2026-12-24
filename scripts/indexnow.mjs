#!/usr/bin/env node
// Post-deploy IndexNow submission.
//
// Reads the LIVE sitemap, compares each URL's <lastmod> with the state saved by the previous run,
// and submits only URLs that are new or whose lastmod changed to api.indexnow.org (which shares
// them with Bing, Yandex, Seznam, Naver and other IndexNow engines). Logs every submitted URL.
// The first run (no saved state) submits every URL once.
//
// Usage:   npm run indexnow               (after a production deploy is live)
//          npm run indexnow -- --dry-run  (show what would be submitted; changes nothing)
// Env:     SITE_URL        default https://stablecoinatlas.app
//          INDEXNOW_STATE  state file, default .indexnow/state.json (log goes next to it)
//          INDEXNOW_KEY    defaults to the 32-hex key file in public/
// Netlify runs this automatically after each production deploy (netlify/plugins/indexnow).

import { mkdir, readFile, readdir, appendFile, writeFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH = 10000; // IndexNow's per-request limit
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function findKey() {
    if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY;
    const files = await readdir(path.join(ROOT, 'public'));
    const keyFile = files.find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
    if (!keyFile) throw new Error('no IndexNow key file (public/<32 hex>.txt) and INDEXNOW_KEY is unset');
    return keyFile.replace(/\.txt$/, '');
}

/** <url> entries from a sitemap: { loc, lastmod|null }. */
function parseSitemap(xml) {
    return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
        loc: (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1]?.trim(),
        lastmod: (m[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1]?.trim() ?? null,
    })).filter((u) => u.loc);
}

async function readState(file) {
    try {
        return JSON.parse(await readFile(file, 'utf8'));
    } catch {
        return null;
    }
}

export async function runIndexNow({
    site = process.env.SITE_URL || 'https://stablecoinatlas.app',
    stateFile = process.env.INDEXNOW_STATE || path.join(ROOT, '.indexnow', 'state.json'),
    dryRun = false,
    log = console.log,
} = {}) {
    site = site.replace(/\/$/, '');
    const host = new URL(site).host;
    const key = await findKey();
    const keyLocation = `${site}/${key}.txt`;

    // IndexNow rejects submissions unless the key file is live on the host.
    const keyRes = await fetch(keyLocation);
    const keyBody = keyRes.ok ? (await keyRes.text()).trim() : '';
    if (keyBody !== key) {
        const msg = `key file ${keyLocation} is not live (HTTP ${keyRes.status}); deploy it before submitting`;
        if (!dryRun) throw new Error(msg);
        log(`IndexNow: warning: ${msg}`);
    }

    const sitemapRes = await fetch(`${site}/sitemap.xml`);
    if (!sitemapRes.ok) throw new Error(`sitemap.xml returned HTTP ${sitemapRes.status}`);
    const urls = parseSitemap(await sitemapRes.text()).filter((u) => new URL(u.loc).host === host);

    const previous = await readState(stateFile);
    const before = previous?.lastmod ?? {};
    const changed = previous
        ? urls.filter((u) => !(u.loc in before) || before[u.loc] !== u.lastmod)
        : urls;

    log(`IndexNow: ${urls.length} URLs in ${site}/sitemap.xml; ${previous ? `last run ${previous.at}` : 'no previous run (first submission sends every URL)'}`);
    if (changed.length === 0) {
        log('IndexNow: nothing changed since the last run; nothing submitted.');
        return { submitted: [] };
    }
    for (const u of changed) log(`  ${u.loc in before ? 'changed' : 'new    '}  ${u.lastmod ?? '(no lastmod)'}  ${u.loc}`);

    if (dryRun) {
        log(`IndexNow: dry run, would submit ${changed.length} URL(s); state not updated.`);
        return { submitted: [], wouldSubmit: changed.map((u) => u.loc) };
    }

    const urlList = changed.map((u) => u.loc);
    for (let i = 0; i < urlList.length; i += BATCH) {
        const batch = urlList.slice(i, i + BATCH);
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({ host, key, keyLocation, urlList: batch }),
        });
        // 200 = accepted, 202 = accepted while the key is being validated.
        if (res.status !== 200 && res.status !== 202) {
            throw new Error(`api.indexnow.org returned HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
        }
        log(`IndexNow: submitted ${batch.length} URL(s), HTTP ${res.status}`);
    }

    const at = new Date().toISOString();
    await mkdir(path.dirname(stateFile), { recursive: true });
    await writeFile(stateFile, JSON.stringify({ at, site, lastmod: Object.fromEntries(urls.map((u) => [u.loc, u.lastmod])) }, null, 2));
    await appendFile(path.join(path.dirname(stateFile), 'log.jsonl'), `${JSON.stringify({ at, submitted: urlList })}\n`);
    return { submitted: urlList };
}

// CLI
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    runIndexNow({ dryRun: process.argv.includes('--dry-run') }).catch((err) => {
        console.error(`IndexNow: ${err.message}`);
        process.exit(1);
    });
}
