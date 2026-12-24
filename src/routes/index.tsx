import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import Link from "fumadocs-core/link";
import SiteLayout from "@/components/SiteLayout";
import { pageMeta, siteTagline, siteTitle } from "@/lib/shared";

import styles from "@/components/Home/styles.module.css";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({ meta: pageMeta("Home", siteTagline) }),
});

function Arrow(): ReactNode {
  return (
    <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const cards = [
  {
    title: "Getting started",
    to: "/docs/getting-started/create-an-app",
    body: "Create an app in the Dev Console and make your first API call.",
    icon: <path d="M12 5v14M5 12h14" />,
  },
  {
    title: "Embedded apps",
    to: "/docs/embedded-apps",
    body: "Run your app inside the Jubelio App Store and verify the ID token.",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18" />
      </>
    ),
  },
  {
    title: "Authentication",
    to: "/docs/authentication",
    body: "Exchange the install code for tokens and keep them refreshed.",
    icon: (
      <>
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </>
    ),
  },
  {
    title: "API Reference",
    to: "/docs/api",
    body: "Every Open API endpoint with its scope, parameters and response.",
    icon: <path d="M8 7 3 12l5 5M16 7l5 5-5 5" />,
  },
];

function Home(): ReactNode {
  return (
    <SiteLayout>
      <div className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <h1 className={styles.title}>
              {siteTitle}
            </h1>
            <p className={styles.lead}>
              Guides and API reference for building apps that merchants open
              inside the Jubelio App Store.
            </p>
            <Link className={styles.button} href="/docs">
              Read the documentation
            </Link>
          </div>
        </header>
        <main className={styles.cards}>
          {cards.map((c) => (
            <Link key={c.title} href={c.to} className={styles.card}>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden>
                {c.icon}
              </svg>
              <div>
                <h3>
                  {c.title}
                  <Arrow />
                </h3>
                <p>{c.body}</p>
              </div>
            </Link>
          ))}
        </main>
      </div>
    </SiteLayout>
  );
}
