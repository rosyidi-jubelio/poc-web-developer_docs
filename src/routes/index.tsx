import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import Link from "fumadocs-core/link";
import SiteLayout from "@/components/SiteLayout";
import { pageMeta, siteTagline, siteTitle } from "@/lib/shared";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({ meta: pageMeta("Home", siteTagline) }),
});

function Arrow(): ReactNode {
  return (
    <svg className="size-[0.95rem] fill-none stroke-[#9aa5b1] stroke-2 transition-[transform,stroke] duration-150 [stroke-linecap:round] [stroke-linejoin:round] group-hover:translate-x-0.5 group-hover:stroke-fd-primary" viewBox="0 0 24 24" aria-hidden>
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
      <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-white">
        <header className="hero-glow relative flex items-center overflow-hidden before:hero-grid before:pointer-events-none before:absolute before:inset-0 lg:min-h-[52vh]">
          <div className="relative mx-auto flex w-full max-w-176 flex-col items-center px-5 py-14 text-center lg:px-8 lg:py-16">
            <h1 className="text-[clamp(1.9rem,3.8vw,2.6rem)] leading-normal font-extrabold tracking-[-0.02em]">
              {siteTitle}
            </h1>
            <p className="mx-auto mt-3 mb-7 max-w-136 text-[1.02rem] leading-[1.6] text-soft">
              Guides and API reference for building apps that merchants open
              inside the Jubelio App Store.
            </p>
            <Link className="inline-block rounded-[0.55rem] bg-fd-primary px-5 py-2.5 text-[0.92rem] font-bold text-white shadow-[0_6px_16px_rgba(75,104,239,0.22)] transition-[box-shadow,transform] duration-150 hover:-translate-y-px hover:bg-[#3255ed] hover:shadow-[0_8px_20px_rgba(75,104,239,0.28)]" href="/docs">
              Read the documentation
            </Link>
          </div>
        </header>
        <main className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-3.5 px-5 pt-8 pb-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4 lg:px-8 lg:pt-10 lg:pb-14">
          {cards.map((c) => (
            <Link key={c.title} href={c.to} className="group flex gap-3.5 rounded-[0.9rem] border border-line bg-white px-[1.2rem] py-[1.15rem] shadow-[0_4px_14px_rgba(22,58,80,0.04)] transition duration-150 hover:-translate-y-0.5 hover:border-[#c7d1fb] hover:shadow-[0_10px_26px_rgba(22,58,80,0.08)]">
              <svg className="size-[2.1rem] flex-none rounded-[0.55rem] bg-linear-135 from-[#e7ecff] to-[#f1f0ff] fill-none stroke-fd-primary stroke-[1.8] p-[0.42rem] [stroke-linecap:round] [stroke-linejoin:round]" viewBox="0 0 24 24" aria-hidden>
                {c.icon}
              </svg>
              <div>
                <h3 className="mb-[0.3rem] flex items-center gap-[0.35rem] text-[0.98rem] font-bold">
                  {c.title}
                  <Arrow />
                </h3>
                <p className="text-[0.85rem] leading-[1.55] text-fd-muted-foreground">{c.body}</p>
              </div>
            </Link>
          ))}
        </main>
      </div>
    </SiteLayout>
  );
}
