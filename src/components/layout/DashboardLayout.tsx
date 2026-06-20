import type { ReactNode } from "react";
import Link from "next/link";

type DashboardLayoutProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
};

const navigationItems = [
  { href: "/", label: "Dashboard" },
  { href: "/onboarding", label: "Calculator" },
  { href: "/actions", label: "Actions" },
  { href: "/insights", label: "Insights" }
];

export function DashboardLayout({
  children,
  title = "Dashboard",
  subtitle = "Track your footprint and build lower-carbon habits.",
  actions
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-carbon-mist text-carbon-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-carbon-line bg-white px-6 py-7 lg:block">
        <Link href="/" className="block rounded-md focus:outline-none focus:ring-2 focus:ring-inset focus:ring-carbon-leaf">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-carbon-leaf">
            Carbon MVP
          </span>
          <span className="mt-3 block text-2xl font-semibold leading-tight text-carbon-ink">
            Footprint Awareness
          </span>
        </Link>

        <nav className="mt-10 space-y-1" aria-label="Primary navigation">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-md px-3 py-2 text-sm font-medium text-carbon-muted transition hover:bg-carbon-mist hover:text-carbon-ink focus:outline-none focus:ring-2 focus:ring-inset focus:ring-carbon-leaf"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-7 left-6 right-6 rounded-lg border border-carbon-line bg-carbon-mist p-4">
          <p className="text-sm font-semibold text-carbon-ink">Weekly goal</p>
          <p className="mt-1 text-sm leading-6 text-carbon-muted">
            Reduce your footprint one practical action at a time.
          </p>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-carbon-line bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-carbon-leaf lg:hidden">
                Carbon MVP
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-normal text-carbon-ink sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-carbon-muted">
                {subtitle}
              </p>
            </div>

            {actions ? (
              <div className="flex flex-wrap items-center gap-2">{actions}</div>
            ) : null}
          </div>

          <nav
            className="flex gap-2 overflow-x-auto border-t border-carbon-line px-4 py-2 sm:px-6 lg:hidden"
            aria-label="Mobile navigation"
          >
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-carbon-muted hover:bg-carbon-mist hover:text-carbon-ink focus:outline-none focus:ring-2 focus:ring-inset focus:ring-carbon-leaf"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
