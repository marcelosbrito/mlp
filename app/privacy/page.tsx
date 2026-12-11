export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-6">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-text-primary md:text-4xl">Privacy</h1>
      <p className="mb-10 text-base text-text-secondary">
        How the AI SLA &amp; Margin Leakage Predictor handles your data.
      </p>

      {/* Advisory */}
      <div className="mb-10 rounded-lg border border-[--status-amber] bg-[rgba(245,158,11,0.06)] px-5 py-4 text-[15px] leading-relaxed text-text-secondary dark:bg-[rgba(245,158,11,0.08)]">
        <strong className="text-status-amber dark:text-[#fbbf24]">Important:</strong>{" "}
        This is a portfolio demonstration environment. Do not upload confidential production client contracts, sensitive personal data, or any information you are not comfortable sharing publicly. The application is designed for testing and exploration with demo data only.
      </div>

      {/* Demonstration Data */}
      <section className="mb-10">
        <h2 className="mb-3 text-xl font-semibold text-text-primary">Demonstration Data</h2>
        <p className="text-[15px] leading-relaxed text-text-secondary">
          On first load, the application seeds four synthetic CX integrator scenarios (Healthy Project, Hidden Scope Creep, Senior Hour Margin Erosion, Critical SLA Exposure) into your Supabase database. These records are generated locally and contain no real client information. You can reset all seeded data at any time using the Reset Demo Data button on the dashboard header.
        </p>
      </section>

      {/* Uploaded Files */}
      <section className="mb-10">
        <h2 className="mb-3 text-xl font-semibold text-text-primary">Uploaded PDF &amp; CSV Files</h2>
        <p className="text-[15px] leading-relaxed text-text-secondary">
          When you upload a PDF contract or CSV/JSON data file, the file is stored in Supabase object storage associated with your project. The application uses the OmniRoute AI gateway to extract SLA clauses from PDFs and classify support tickets for scope creep. These files are processed exclusively through free-tier cloud models — no third-party analytics, tracking cookies, or external data brokers are involved.
        </p>
      </section>

      {/* AI Request Routing */}
      <section className="mb-10">
        <h2 className="mb-3 text-xl font-semibold text-text-primary">AI Request Routing</h2>
        <p className="text-[15px] leading-relaxed text-text-secondary">
          All AI requests are routed through the OmniRoute gateway to a pool of free-tier model providers: Google Gemini API (primary), Groq API (fallback 1), and OpenRouter free models (fallback 2). Requests are never sent to paid models or local inference servers. If all free providers exhaust their quotas simultaneously, AI extraction degrades gracefully while deterministic financial analytics remain fully accessible.
        </p>
      </section>

      {/* Local Storage */}
      <section className="mb-10">
        <h2 className="mb-3 text-xl font-semibold text-text-primary">Local Storage</h2>
        <p className="text-[15px] leading-relaxed text-text-secondary">
          The application stores your Night Mode preference (light or dark theme) in the browser&apos;s localStorage under the key &quot;mtp-theme&quot;. This data never leaves your device and is not transmitted to any server. No other persistent client-side storage is used beyond standard browser session cookies required by Next.js.
        </p>
      </section>

      {/* Summary */}
      <div className="mt-12 border-t pt-6 text-sm text-text-secondary">
        <p>
          This privacy notice applies only to this portfolio demonstration application. It does not cover any production deployment or enterprise instance that may have additional data-handling policies.
        </p>
      </div>
    </div>
  );
}
