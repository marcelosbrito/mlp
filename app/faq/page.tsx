"use client";

import { useState } from "react";

interface FaqItem {
  id: string;
  question: string;
  answer: React.ReactNode;
}

const faqs: FaqItem[] = [
  {
    id: "what-is-mtp",
    question: "What is the AI SLA & Margin Leakage Predictor?",
    answer: (
      <p>
        MTP is a portfolio application for Contact Center / Customer Experience (CX) systems integrators. It combines deterministic financial modeling with resilient, free-tier cloud AI document analysis to surface operational and financial risks — scope creep, margin erosion, and SLA penalty exposure — before they become monthly surprises. The app runs on Next.js, Supabase, and an OmniRoute AI gateway that routes requests exclusively through free-tier providers at zero cost.
      </p>
    ),
  },
  {
    id: "how-calculated",
    question: "How are margins, burn rate, and SLA risks calculated?",
    answer: (
      <p>
        All financial calculations are deterministic — pure TypeScript functions or SQL queries with no LLM involvement. Burn rate is computed as total engineering hours multiplied by the hourly rate, divided by months elapsed since project start. Gross margin is (revenue minus delivery cost) divided by revenue. SLA penalty exposure sums confirmed contract clauses weighted by breach probability derived from ticket history. Every calculation exposes its inputs and intermediate values for auditability.
      </p>
    ),
  },
  {
    id: "role-ai",
    question: "What role does AI play in the application?",
    answer: (
      <p>
        AI is used strictly for semantic extraction tasks: parsing SLA penalty clauses from uploaded PDF contracts and classifying support tickets for hidden scope creep. The app uses the OmniRoute gateway to route requests through free-tier cloud models (Google Gemini, Groq, OpenRouter) with automatic failover on quota exhaustion or service outages. AI never computes financial figures, and all extracted data starts in a pending_review state requiring human approval before affecting risk scores.
      </p>
    ),
  },
  {
    id: "why-approval",
    question: "Why do AI-extracted clauses require manual approval?",
    answer: (
      <p>
        Human-in-the-loop governance ensures that AI-extracted contractual rules — penalty rates, breach probabilities, contract values — are verified before they influence financial calculations. This prevents hallucinated or misinterpreted clauses from skewing margin and SLA exposure figures. Each extracted clause includes a source PDF page reference for traceability, and the dashboard provides confirm/reject actions so operators can review and approve only what is accurate.
      </p>
    ),
  },
  {
    id: "free-routing",
    question: "How does AI routing work without paid costs?",
    answer: (
      <p>
        The OmniRoute gateway maintains a pool of free-tier model providers: Google Gemini API (primary), Groq API (fallback 1), and OpenRouter free models (fallback 2). When the primary provider hits rate limits (HTTP 429) or experiences outages (HTTP 503), OmniRoute automatically rotates to the next eligible provider. If all free tiers are exhausted simultaneously, the UI degrades gracefully — deterministic financial analytics remain fully accessible while AI extraction shows a clear quota-exhausted message without crashing.
      </p>
    ),
  },
  {
    id: "test-without-upload",
    question: "Can I test the application without uploading private contracts?",
    answer: (
      <p>
        Yes. The application seeds four realistic CX integrator demo scenarios on first load — Healthy Project, Hidden Scope Creep, Senior Hour Margin Erosion, and Critical SLA Exposure — so you can explore the dashboard, financial engine, and contract review workflow immediately without any file uploads. A Reset Demo Data button in the header restores the initial state at any time.
      </p>
    ),
  },
];

export default function FaqPage() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-6">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-text-primary md:text-4xl">Frequently Asked Questions</h1>
      <p className="mb-10 text-base text-text-secondary">
        Common questions about the AI SLA &amp; Margin Leakage Predictor.
      </p>

      <div className="space-y-3" role="list">
        {faqs.map((faq) => (
          <div key={faq.id} className="overflow-hidden rounded-lg border border-border bg-card px-4">
            <button
              type="button"
              onClick={() => toggle(faq.id)}
              aria-expanded={openId === faq.id}
              aria-controls={`faq-answer-${faq.id}`}
              id={`faq-btn-${faq.id}`}
              className="flex w-full items-center justify-between py-4 text-left text-[15px] font-medium text-text-primary hover:text-text-secondary transition-colors"
            >
              <span>{faq.question}</span>
              <span className="ml-2 font-normal leading-none select-none">
                {openId === faq.id ? (
                  <span className="material-symbols-outlined text-[18px]">expand_less</span>
                ) : (
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                )}
              </span>
            </button>
            <div
              id={`faq-answer-${faq.id}`}
              role="region"
              hidden={openId !== faq.id}
              className="pb-4 text-[15px] leading-relaxed text-text-secondary"
            >
              {faq.answer}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 border-t pt-6 text-sm text-text-secondary">
        <p>
          Have a question not listed here? Reach out via{" "}
          <a
            href="https://x.com/_marcelo_brito"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            @marcelo_brito
          </a>
        </p>
      </div>
    </div>
  );
}
