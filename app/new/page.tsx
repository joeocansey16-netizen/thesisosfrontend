"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Methodology } from "@/lib/api";

const METHODOLOGIES: { value: Methodology; label: string; hint: string }[] = [
  { value: "quantitative", label: "Quantitative", hint: "Surveys, statistics, numeric data" },
  { value: "qualitative", label: "Qualitative", hint: "Interviews, themes, narrative analysis" },
  { value: "mixed_methods", label: "Mixed methods", hint: "Both, combined or compared" },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [keywords, setKeywords] = useState("");
  const [methodology, setMethodology] = useState<Methodology>("mixed_methods");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const project = await api.createProject({
        title,
        research_topic: topic,
        methodology,
        primary_keywords: keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
      });
      router.push(`/project/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-20">
      <h1 className="font-serif-text text-2xl text-ink mb-1">New project</h1>
      <p className="text-sm text-ink-muted mb-10">
        Step 1 of 2 — set the topic and methodology.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">
            Thesis title
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Impact of Telemedicine on Rural Healthcare in Ghana"
            className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">
            Research topic
          </label>
          <input
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="telemedicine adoption rural Ghana"
            className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <p className="mt-1 text-xs text-ink-faint">Used later to search for papers.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1.5">
            Primary keywords
          </label>
          <input
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="telemedicine, rural healthcare, Ghana"
            className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <p className="mt-1 text-xs text-ink-faint">Comma-separated.</p>
        </div>

        <fieldset>
          <legend className="block text-sm font-medium text-ink mb-1.5">
            Methodology
          </legend>
          <div className="grid grid-cols-1 gap-2">
            {METHODOLOGIES.map((m) => (
              <label
                key={m.value}
                className={`flex items-start gap-3 rounded-md border px-3 py-2.5 cursor-pointer transition-colors ${
                  methodology === m.value
                    ? "border-accent bg-verified-bg"
                    : "border-hairline hover:border-ink-faint"
                }`}
              >
                <input
                  type="radio"
                  name="methodology"
                  value={m.value}
                  checked={methodology === m.value}
                  onChange={() => setMethodology(m.value)}
                  className="mt-1 accent-[var(--accent)]"
                />
                <span>
                  <span className="block text-sm font-medium text-ink">{m.label}</span>
                  <span className="block text-xs text-ink-muted">{m.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && <p className="text-sm text-unverified">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-paper hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Creating…" : "Create project"}
        </button>
      </form>
    </main>
  );
}
