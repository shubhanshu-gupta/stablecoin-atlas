// Netlify build plugin: after a production deploy succeeds, submit changed URLs to IndexNow.
// State (each URL's last-submitted lastmod) persists between deploys in Netlify's build cache.
import { runIndexNow } from '../../../scripts/indexnow.mjs';

const STATE_FILE = '.indexnow/state.json';

export const onSuccess = async ({ utils }) => {
    // Only the live site: deploy previews and branch deploys must not submit URLs.
    if (process.env.CONTEXT !== 'production') {
        console.log(`IndexNow: skipped (deploy context "${process.env.CONTEXT}")`);
        return;
    }
    await utils.cache.restore(STATE_FILE);
    try {
        await runIndexNow({ site: process.env.URL || 'https://stablecoinatlas.app', stateFile: STATE_FILE });
        await utils.cache.save(STATE_FILE);
    } catch (err) {
        // Never fail a deploy over search-engine notification; report it in the deploy summary instead.
        utils.status.show({ title: 'IndexNow submission failed', summary: err.message });
        console.error(`IndexNow: ${err.message}`);
    }
};
