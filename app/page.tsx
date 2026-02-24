"use client";

import { useState, useEffect } from "react";

/* ─── constants ─── */

const ANALYSIS_SECTIONS = [
  { key: "growth", label: "Growth Opportunities", icon: "🎯", color: "#10b981" },
  { key: "comparison", label: "Competitor Comparison", icon: "⚔️", color: "#f59e0b" },
  { key: "ux", label: "UX & Content", icon: "🎨", color: "#a855f7" },
  { key: "seo", label: "SEO & Positioning", icon: "🔍", color: "#3b82f6" },
  { key: "pricing", label: "Pricing Strategy", icon: "💰", color: "#ef4444" },
];

const LOADING_STEPS = [
  "Fetching page content…",
  "Analyzing market positioning…",
  "Identifying growth opportunities…",
  "Evaluating competitive landscape…",
  "Generating strategic recommendations…",
];

const INDUSTRIES = [
  { value: "e-commerce", label: "E-commerce / Marketplace" },
  { value: "food-delivery", label: "Food Delivery" },
  { value: "quick-commerce", label: "Quick Commerce" },
  { value: "fintech", label: "Fintech / Payments" },
  { value: "travel", label: "Travel / Aviation" },
  { value: "saas", label: "SaaS / B2B Tech" },
  { value: "healthtech", label: "HealthTech" },
  { value: "edtech", label: "EdTech" },
  { value: "other", label: "Other" },
];

const MARKETS = [
  "UAE",
  "Saudi Arabia",
  "GCC (Gulf Region)",
  "MENA",
  "India",
  "Southeast Asia",
  "Europe",
  "North America",
  "Global",
];

/* ─── component ─── */

export default function Home() {
  const [view, setView] = useState<"form" | "loading" | "results">("form");
  const [url, setUrl] = useState("");
  const [competitorUrl, setCompetitorUrl] = useState("");
  const [showCompetitor, setShowCompetitor] = useState(false);
  const [industry, setIndustry] = useState("");
  const [market, setMarket] = useState("");
  const [context, setContext] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);
  const [report, setReport] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("growth");
  const [error, setError] = useState<string | null>(null);

  /* loading animation */
  useEffect(() => {
    if (view !== "loading") return;
    const interval = setInterval(() => {
      setLoadingStep((p) => (p < LOADING_STEPS.length - 1 ? p + 1 : p));
    }, 3000);
    return () => clearInterval(interval);
  }, [view]);

  /* submit */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setView("loading");
    setLoadingStep(0);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          competitorUrl,
          industry,
          market,
          context,
          showCompetitor,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Analysis failed");
      }

      setReport({ ...data.report, url, competitorUrl, industry, market });
      setActiveTab("growth");
      setView("results");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
      setView("form");
    }
  }

  function resetForm() {
    setView("form");
    setReport(null);
    setUrl("");
    setCompetitorUrl("");
    setContext("");
    setError(null);
  }

  /* ─── shared UI helpers ─── */

  const impactColor = (level: string) =>
    ({ High: "#10b981", Medium: "#f59e0b", Low: "#94a3b8" }[level] ?? "#94a3b8");
  const effortColor = (level: string) =>
    ({ High: "#ef4444", Medium: "#f59e0b", Low: "#10b981" }[level] ?? "#94a3b8");

  /* ─── FORM ─── */
  if (view === "form") {
    return (
      <Shell>
        {/* header */}
        <div className="text-center mb-12 animate-fade-in">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-5">
            AI-Powered Strategy
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50 tracking-tight leading-tight mb-3">
            Growth Opportunity
            <br />
            Finder
          </h1>
          <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed">
            Paste any URL — homepage, product page, or landing page — and get
            actionable growth insights powered by Claude&nbsp;AI.
          </p>
        </div>

        {/* card */}
        <div className="glass-card p-8 animate-fade-in-delay">
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* URL */}
            <Field label="Page URL *">
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.example.com/product-page"
                className="field-input"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                Any page — homepage, product listing, landing page, etc.
              </p>
            </Field>

            {/* competitor toggle */}
            <div
              className="flex items-center gap-3 mb-6 cursor-pointer select-none"
              onClick={() => setShowCompetitor(!showCompetitor)}
            >
              <div
                className={`w-11 h-6 rounded-full relative transition-colors ${
                  showCompetitor ? "bg-indigo-500" : "bg-slate-700"
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full bg-white absolute top-[3px] shadow transition-[left] ${
                    showCompetitor ? "left-[23px]" : "left-[3px]"
                  }`}
                  style={{ width: 18, height: 18 }}
                />
              </div>
              <span className="text-sm text-slate-300 font-medium">
                Compare with a competitor
              </span>
            </div>

            {showCompetitor && (
              <Field label="Competitor URL">
                <input
                  type="url"
                  value={competitorUrl}
                  onChange={(e) => setCompetitorUrl(e.target.value)}
                  placeholder="https://www.competitor.com"
                  className="field-input"
                />
              </Field>
            )}

            {/* industry + market */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <Field label="Industry *" className="!mb-0">
                <select
                  required
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="field-input"
                >
                  <option value="">Select…</option>
                  {INDUSTRIES.map((i) => (
                    <option key={i.value} value={i.value}>
                      {i.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Market *" className="!mb-0">
                <select
                  required
                  value={market}
                  onChange={(e) => setMarket(e.target.value)}
                  className="field-input"
                >
                  <option value="">Select…</option>
                  {MARKETS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* context */}
            <Field label="Additional Context" optional>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Business model details, key metrics, specific areas of interest…"
                rows={4}
                className="field-input resize-y"
              />
            </Field>

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold text-base tracking-wide shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all"
            >
              Analyze Growth Opportunities →
            </button>
          </form>
        </div>

        <Footer />
      </Shell>
    );
  }

  /* ─── LOADING ─── */
  if (view === "loading") {
    return (
      <Shell>
        <div className="glass-card p-16 text-center animate-fade-in">
          <div className="w-12 h-12 border-[3px] border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto mb-6" />
          <p className="text-xl font-semibold text-slate-100 mb-2">
            Analyzing…
          </p>
          <p className="text-slate-400 text-sm mb-6">
            {LOADING_STEPS[loadingStep]}
          </p>
          <div className="flex gap-1.5 justify-center">
            {LOADING_STEPS.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i < loadingStep
                    ? "bg-indigo-500"
                    : i === loadingStep
                    ? "bg-indigo-400"
                    : "bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>
      </Shell>
    );
  }

  /* ─── RESULTS ─── */
  if (view === "results" && report) {
    const availableTabs = ANALYSIS_SECTIONS.filter(
      (s) => !(s.key === "comparison" && !report.comparison)
    );

    return (
      <Shell wide>
        {/* header */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-6 animate-fade-in">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-50">
              {report.company_name || "Analysis"}
              {report.competitor_name && (
                <span className="text-base text-slate-500 font-normal">
                  {" "}
                  vs {report.competitor_name}
                </span>
              )}
            </h2>
            <div className="flex gap-2 mt-2 flex-wrap">
              <span className="chip">
                {INDUSTRIES.find((i) => i.value === report.industry)?.label ??
                  report.industry}
              </span>
              <span className="chip">{report.market}</span>
            </div>
          </div>
          <button onClick={resetForm} className="secondary-btn">
            ← New Analysis
          </button>
        </div>

        {/* executive summary */}
        {report.summary && (
          <div className="summary-box mb-7 animate-fade-in">
            <strong className="text-indigo-400 text-sm">
              Executive Summary
            </strong>
            <p className="mt-2 text-slate-300 leading-relaxed text-[15px]">
              {report.summary}
            </p>
          </div>
        )}

        {/* tab bar */}
        <div className="flex gap-1 mb-7 overflow-x-auto pb-1">
          {availableTabs.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveTab(s.key)}
              className="tab-btn"
              style={
                activeTab === s.key
                  ? {
                      background: `${s.color}15`,
                      color: s.color,
                      borderColor: `${s.color}40`,
                    }
                  : {}
              }
            >
              {s.icon} {s.label}
            </button>
          ))}
        </div>

        {/* tab content */}
        <div key={activeTab} className="animate-fade-in">
          {/* growth */}
          {activeTab === "growth" && report.growth_opportunities && (
            <Section title="🎯 Growth Opportunities">
              {report.growth_opportunities.map((opp: any, i: number) => (
                <Card key={i} delay={i}>
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                    <h4 className="text-base font-semibold text-slate-100">
                      {i + 1}. {opp.title}
                    </h4>
                    <div className="flex gap-1.5">
                      <Badge color={impactColor(opp.impact)}>
                        Impact: {opp.impact}
                      </Badge>
                      <Badge color={effortColor(opp.effort)}>
                        Effort: {opp.effort}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed mb-3">
                    {opp.description}
                  </p>
                  <div className="flex gap-6 flex-wrap text-sm">
                    <Stat label="Timeline" value={opp.timeline} />
                    <Stat
                      label="Revenue Impact"
                      value={opp.estimated_revenue_impact}
                      green
                    />
                  </div>
                </Card>
              ))}
            </Section>
          )}

          {/* comparison */}
          {activeTab === "comparison" && report.comparison && (
            <Section title="⚔️ Competitive Analysis">
              <div className="grid sm:grid-cols-2 gap-3">
                <CompBox
                  color="#10b981"
                  title="Your Strengths"
                  items={report.comparison.strengths_vs_competitor}
                  icon="✓"
                />
                <CompBox
                  color="#ef4444"
                  title="Weaknesses"
                  items={report.comparison.weaknesses_vs_competitor}
                  icon="✗"
                />
                <CompBox
                  color="#f59e0b"
                  title="Threats"
                  items={report.comparison.competitor_threats}
                  icon="⚠"
                />
                <CompBox
                  color="#818cf8"
                  title="Differentiation Opportunities"
                  items={report.comparison.differentiation_opportunities}
                  icon="◆"
                />
              </div>
            </Section>
          )}

          {/* ux */}
          {activeTab === "ux" && report.ux_suggestions && (
            <Section title="🎨 UX & Content Suggestions">
              {report.ux_suggestions.map((s: any, i: number) => (
                <Card key={i} delay={i}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-purple-400">
                      {s.area}
                    </span>
                    <Badge color={impactColor(s.priority)}>
                      {s.priority} Priority
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-400 mb-1">
                    <strong className="text-slate-200">Issue:</strong>{" "}
                    {s.issue}
                  </p>
                  <p className="text-sm text-slate-300">
                    <strong className="text-emerald-400">Fix:</strong>{" "}
                    {s.recommendation}
                  </p>
                </Card>
              ))}
            </Section>
          )}

          {/* seo */}
          {activeTab === "seo" && report.seo_gaps && (
            <Section title="🔍 SEO & Positioning Gaps">
              {report.seo_gaps.map((s: any, i: number) => (
                <Card key={i} delay={i}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                      {s.category}
                    </span>
                    <Badge color={impactColor(s.impact)}>
                      {s.impact} Impact
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-400 mb-1">
                    <strong className="text-slate-200">Finding:</strong>{" "}
                    {s.finding}
                  </p>
                  <p className="text-sm text-slate-300">
                    <strong className="text-emerald-400">Recommendation:</strong>{" "}
                    {s.recommendation}
                  </p>
                </Card>
              ))}
            </Section>
          )}

          {/* pricing */}
          {activeTab === "pricing" && report.pricing_analysis && (
            <Section title="💰 Pricing Strategy">
              <div className="summary-box mb-5">
                <strong className="text-indigo-400 text-sm">
                  Current Positioning
                </strong>
                <p className="mt-2 text-slate-300 text-[15px] leading-relaxed">
                  {report.pricing_analysis.current_positioning}
                </p>
              </div>
              {report.pricing_analysis.recommendations?.map(
                (r: any, i: number) => (
                  <Card key={i} delay={i}>
                    <h4 className="text-base font-semibold text-slate-100 mb-2">
                      {r.strategy}
                    </h4>
                    <p className="text-sm text-slate-400 leading-relaxed mb-2">
                      {r.description}
                    </p>
                    <p className="text-sm font-semibold text-emerald-400">
                      Expected Impact: {r.expected_impact}
                    </p>
                  </Card>
                )
              )}
            </Section>
          )}
        </div>

        <div className="flex justify-center mt-8">
          <button onClick={resetForm} className="secondary-btn">
            ← Run Another Analysis
          </button>
        </div>

        <Footer />
      </Shell>
    );
  }

  return null;
}

/* ─── small components ─── */

function Shell({
  children,
  wide,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-200">
      <div
        className={`mx-auto px-5 py-12 ${wide ? "max-w-3xl" : "max-w-2xl"}`}
      >
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  optional,
  children,
  className,
}: {
  label: string;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-6 ${className ?? ""}`}>
      <label className="block text-[13px] font-semibold text-slate-300 mb-2 tracking-wide">
        {label}
        {optional && (
          <span className="text-slate-500 font-normal ml-1">(optional)</span>
        )}
      </label>
      {children}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="text-xl font-bold text-slate-100 mb-5">{title}</h3>
      {children}
    </div>
  );
}

function Card({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <div
      className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/60 mb-3 animate-slide-in"
      style={{ animationDelay: `${delay * 50}ms` }}
    >
      {children}
    </div>
  );
}

function Badge({
  color,
  children,
}: {
  color: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold"
      style={{
        background: `${color}18`,
        color,
        border: `1px solid ${color}30`,
      }}
    >
      {children}
    </span>
  );
}

function Stat({
  label,
  value,
  green,
}: {
  label: string;
  value: string;
  green?: boolean;
}) {
  return (
    <div>
      <span className="text-[11px] text-slate-500 uppercase tracking-wider">
        {label}
      </span>
      <p
        className={`text-sm font-medium mt-0.5 ${
          green ? "text-emerald-400" : "text-slate-300"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function CompBox({
  color,
  title,
  items,
  icon,
}: {
  color: string;
  title: string;
  items: string[];
  icon: string;
}) {
  return (
    <div
      className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/60"
      style={{ borderLeftWidth: 3, borderLeftColor: color }}
    >
      <h4
        className="text-xs font-bold uppercase tracking-wider mb-3"
        style={{ color }}
      >
        {title}
      </h4>
      {items?.map((s: string, i: number) => (
        <p key={i} className="text-[13px] text-slate-300 mb-2 leading-relaxed">
          {icon} {s}
        </p>
      ))}
    </div>
  );
}

function Footer() {
  return (
    <p className="text-center mt-12 text-xs text-slate-600">
      Built by Jahnvi Thahirani · Powered by Claude AI
    </p>
  );
}
