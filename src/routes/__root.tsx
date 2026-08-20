import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import favicon from "../assets/favicon.png?url";
import favicon32 from "../assets/favicon-32.png?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "AquaWash Kensington | Laundry Care in Kensington" },
      {
        name: "description",
        content:
          "AquaWash Kensington provides professional laundry care from Kensington, Victoria. Fresh. Reliable. Professional.",
      },
      { name: "author", content: "AquaWash Kensington" },
      {
        name: "keywords",
        content:
          "laundry service, wash dry fold, ironing, Kensington, Melbourne, AquaWash Kensington",
      },
      { property: "og:title", content: "AquaWash Kensington | Fresh. Reliable. Professional." },
      {
        property: "og:description",
        content: "Professional laundry care from AquaWash Kensington in Kensington, Victoria.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://aquawashservices.com.au" },
      { property: "og:site_name", content: "AquaWash Kensington" },
      { property: "og:locale", content: "en_AU" },
      { name: "twitter:card", content: "summary" },
      {
        name: "twitter:title",
        content: "AquaWash Kensington | Fresh. Reliable. Professional.",
      },
      {
        name: "twitter:description",
        content: "Professional laundry care from AquaWash Kensington in Kensington, Victoria.",
      },
    ],
    links: [
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: favicon32,
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "256x256",
        href: favicon,
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return <Outlet />;
}
