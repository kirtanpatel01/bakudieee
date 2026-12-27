import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { MotionConfig } from "motion/react";

import type { Route } from "./+types/root";
import { PwaUpdateBanner } from "~/components/layout";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=McLaren&family=Protest+Riot&family=Salsa&family=Sora:wght@400..800&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content="#17243B" />
        <meta name="background-color" content="#FFF8EC" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta name="apple-mobile-web-app-title" content="Bakudieee" />
        <meta name="format-detection" content="telephone=no" />
        <Meta />
        <Links />
      </head>
      <body>
        <MotionConfig reducedMotion="user">
          {children}
          <PwaUpdateBanner />
        </MotionConfig>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let heading = "Something slipped";
  let detail = "An unexpected error occurred while loading this page.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    heading = error.status === 404 ? "Page not found" : `Error ${error.status}`;
    detail =
      error.status === 404
        ? "This page is not part of the edition yet."
        : error.statusText || detail;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    detail = error.message;
    stack = error.stack;
  }

  return (
    <main className="editorial-surface flex min-h-[100dvh] w-full flex-col justify-center px-[var(--space-page-x)] py-[var(--space-page-y)]">
      <div className="mx-auto flex w-full max-w-[var(--space-story-max)] flex-col items-start gap-6">
        <p className="type-label">Issue note</p>
        <h1 className="type-display-lg">{heading}</h1>
        <p className="type-body max-w-prose">{detail}</p>
        <a
          href="/"
          className="inline-flex items-center font-[var(--font-display)] text-sm font-bold tracking-wide text-[var(--color-primary)] uppercase underline decoration-2 underline-offset-4 transition-opacity hover:opacity-80"
        >
          Back to start
        </a>
        {stack && (
          <pre className="mt-4 w-full overflow-x-auto border-t border-[var(--color-rule)] pt-4 text-xs text-[var(--color-foreground-muted)]">
            <code>{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
