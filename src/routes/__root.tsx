import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { SeasonalDecoration } from "../components/site/Christmas";
import { MotionConfig } from "framer-motion";
import { SiteNav } from "@/components/site/SiteNav";
import { Button } from "@/components/ui/button";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="min-h-screen bg-background"><SiteNav /><div className="flex min-h-[70svh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Pagina nu a fost găsită</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Linkul e greșit sau pagina s-a mutat.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="press inline-flex items-center justify-center rounded-full bg-cobalt px-4 py-2 text-sm font-medium text-cobalt-foreground transition-colors hover:bg-cobalt/90"
          >
            Înapoi acasă
          </Link>
        </div>
      </div>
    </div></div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="min-h-screen bg-background"><SiteNav /><div className="flex min-h-[70svh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">
          Ceva n-a mers
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Încearcă din nou sau întoarce-te acasă.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button variant="cobalt"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="press inline-flex items-center justify-center rounded-full bg-cobalt px-4 py-2 text-sm font-medium text-cobalt-foreground transition-colors hover:bg-cobalt/90"
          >
            Încearcă din nou
          </Button>
          <a
            href="/"
            className="press inline-flex items-center justify-center press rounded-full border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Înapoi acasă
          </a>
        </div>
      </div>
    </div></div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "theme-color", content: "#fcfcfd", media: "(prefers-color-scheme: light)" },
      { name: "theme-color", content: "#0f1115", media: "(prefers-color-scheme: dark)" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Stkbarbershop" },
      { name: "description", content: "Barbershop premium în București." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;600;700&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ro">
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
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <MotionConfig reducedMotion="user">
        <SeasonalDecoration />
        <Outlet />
      </MotionConfig>
    </QueryClientProvider>
  );
}
