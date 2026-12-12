import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";

export const metadata: Metadata = {
  title: "AI SLA & Margin Leakage Predictor",
  description: "Ingest contracts, hours, and tickets. Compute margin and SLA risk deterministically.",
};

function ThemeInitializer() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(){var t=localStorage.getItem("mtp-theme");if(t==="dark")document.documentElement.classList.add("dark");else if(t==="light")document.documentElement.classList.remove("dark");})();`,
      }}
    />
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <html lang="en" className="h-full antialiased">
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
        <body className="flex min-h-full flex-col">
          <Header />
          <main className="flex-1 pt-[60px]">{children}</main>
          <Footer />
        </body>
      </html>
    </>
  );
}
