import Link from "next/link";
import type { Metadata } from "next";
import styles from "./page.module.css";
import { StablecoinDashboard } from "../components/dashboard/StablecoinDashboard";
import { InlineSubscribe } from "../components/NewsletterWidget";
import { RegulatoryPulse } from "../components/dashboard/RegulatoryPulse";

// The Regulatory Pulse lists upcoming deadlines relative to today, so re-render daily.
export const revalidate = 86400;

export const metadata: Metadata = {
  // Brand-first on the homepage only, so it skips the "| Stablecoin Atlas" template.
  title: { absolute: "Stablecoin Atlas: Stablecoin Regulation, Reserves and Market Data" },
  description: "Which stablecoins are regulated, what backs them and where the rules stand in 7 jurisdictions, with live supply data and primary sources.",
  alternates: { canonical: "https://stablecoinatlas.app" },
};

export default function Home() {
  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <main className={styles.main}>

        {/* Background Glow */}
        <div className={styles.glow}></div>

        <div className={styles.heroContent}>
          <div className={styles.badge}>
            The Global Stablecoin Ecosystem
          </div>

          <h1 className={`${styles.title} text-gradient`}>
            Your Guide to the <br />
            Future of Money
          </h1>

          <p className={styles.subtitle}>
            Understand the latest developments, learn how stablecoins work,
            explore career opportunities, and use them in real life.
            Stablecoin Atlas is your personal guide.
          </p>

          <div className={styles.actions}>
            <Link
              href="/learning"
              className={styles.primaryBtn}
            >
              Start Learning
            </Link>
            <Link
              href="/latest"
              className={styles.secondaryBtn}
            >
              Latest News
            </Link>
          </div>
        </div>

        {/* Dashboard Section */}
        <StablecoinDashboard />

        {/* Regulatory Pulse Section */}
        <RegulatoryPulse />

        {/* Newsletter Inline Widget */}
        <div style={{ maxWidth: "800px", margin: "4rem auto 0", width: "100%", padding: "0 1rem" }}>
          <InlineSubscribe />
        </div>

        {/* Feature Grid */}
        <div className={styles.featureGrid}>
            {[
              { title: "Stablecoins", desc: "Browse regulated stablecoins, reserve attestations and regulatory status.", href: "/stablecoins", icon: "🪙", highlight: true },
              { title: "Learn", desc: "Master from the basics to advanced mechanics of stablecoins.", href: "/learning", icon: "📖", highlight: false },
              { title: "Latest", desc: "Get the latest pulse, news, and ecosystem developments.", href: "/latest", icon: "📰", highlight: false },
              { title: "Careers", desc: "Find your next role in the growing stablecoin industry.", href: "/careers", icon: "💼", highlight: false }
            ].map((feature, i) => (
            <Link href={feature.href} key={i} className={`glass-panel ${styles.featureCard} ${feature.highlight ? styles.featureCardHighlight : ''}`}>
              <span className={styles.featureIcon}>{feature.icon}</span>
              <h3 className={styles.featureTitle}>
                {feature.title} <span className={styles.arrow}>&rarr;</span>
              </h3>
              <p className={styles.featureDesc}>{feature.desc}</p>
            </Link>
          ))}
        </div>
      </main>

      {/* Footer moved to layout.tsx */}
    </div>
  );
}
