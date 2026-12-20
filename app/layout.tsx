import type { Metadata } from "next";
import "./globals.css";
import { PageShell } from "@/components/ui/page-shell";

export const metadata: Metadata = {
  title: "AI SLA & Margin Leakage Predictor",
  description: "Ingest contracts, hours, and tickets. Compute margin and SLA risk deterministically.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <html lang="en" className="h-full antialiased dark">
        <head>
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=TASA+Orbiter:wght@400;500;600;700&display=swap"
          />
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          />
        </head>
        <body className="min-h-full">
          <PageShell>{children}</PageShell>
        </body>
      </html>
    </>
  );
}
