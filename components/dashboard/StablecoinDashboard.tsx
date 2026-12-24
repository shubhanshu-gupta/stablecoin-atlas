'use client';

import React, { useState, useEffect } from 'react';
import useSWR from 'swr';
import styles from './dashboard.module.css';

import { KPIStrip, KPIStripSkeleton } from './KPIStrip';
import { SupplyChart, SupplyChartSkeleton } from './SupplyChart';
import { IssuerLeaderboard, IssuerLeaderboardSkeleton } from './IssuerLeaderboard';
import { ChainDistribution, ChainDistributionSkeleton } from './ChainDistribution';
import { PegHealthMonitor, PegHealthMonitorSkeleton } from './PegHealthMonitor';

// Throw on an error status or a malformed body so SWR reports an error, instead of handing
// `{ error }` to the modules as data (which crashed the whole homepage on data.kpis.totalSupply).
const fetcher = async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Dashboard API returned HTTP ${res.status}`);
    const json = await res.json();
    if (!json?.kpis || !Array.isArray(json.supplyHistory)) throw new Error('Dashboard API returned an unexpected payload');
    return json;
};

export function StablecoinDashboard() {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    const { data, error, isValidating } = useSWR('/api/dashboard', fetcher, {
        refreshInterval: 60 * 60 * 1000, // 60 minutes
        revalidateOnFocus: false, // Don't constantly ping on tab focus
    });

    const isLoading = !data && !error;
    // A failed hourly refresh keeps showing the last good data; the error message is only for "never loaded".
    const failed = Boolean(error) && !data;

    return (
        <section className={styles.dashboardSection} id="market-snapshot">

            {/* Section Header */}
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Market Snapshot</h2>
                    <p className={styles.subtitle}>
                        Live data on stablecoin supply, issuers, and network distribution. Updated hourly.
                    </p>
                </div>
                {data?.lastUpdatedAt && (
                    <div className={styles.timestamp} suppressHydrationWarning>
                        {mounted ? `Last updated: ${Math.floor((new Date().getTime() - new Date(data.lastUpdatedAt).getTime()) / 60000)} min ago` : 'Last updated: just now'}
                    </div>
                )}
            </div>

            {failed ? (
                <div className={styles.error}>
                    <p>Data temporarily unavailable. Refresh to try again.</p>
                </div>
            ) : (
                <div className={styles.grid}>
                    {/* Module 1: KPI Strip */}
                    {isLoading ? <KPIStripSkeleton /> : <KPIStrip data={data.kpis} />}

                    {/* Module 2 & 3: Chart and Leaderboard (Side-by-side on desktop) */}
                    <div className={styles.middleRow}>
                        {isLoading ? <SupplyChartSkeleton /> : <SupplyChart data={data.supplyHistory} />}
                        {isLoading ? <IssuerLeaderboardSkeleton /> : <IssuerLeaderboard data={data.leaderboard} />}
                    </div>

                    {/* Module 4 & 5: Chain Distribution and Peg Health (50/50 on desktop) */}
                    <div className={styles.bottomRow}>
                        {isLoading ? <ChainDistributionSkeleton /> : <ChainDistribution data={data.chainDistribution} />}
                        {isLoading ? <PegHealthMonitorSkeleton /> : <PegHealthMonitor data={data.pegHealth} lastUpdatedAt={data.lastUpdatedAt} />}
                    </div>
                </div>
            )}

            {/* Attribution */}
            <div className={styles.disclaimer} style={{ marginTop: '2rem' }}>
                Market data powered by <a href="https://defillama.com" target="_blank" rel="noopener noreferrer">DeFiLlama</a> &middot; Updated hourly &middot; Not financial advice
            </div>
        </section>
    );
}
