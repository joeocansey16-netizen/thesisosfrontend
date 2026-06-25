"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  api,
  EvidenceChunk,
  PaperSearchResult,
  Project,
  ParagraphResult,
} from "@/lib/api";
import { SentenceCitation } from "@/components/SentenceCitation";

type Tab = "write" | "papers" | "library";

export default function ProjectWorkspace() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  const [project, setProject] = useState<Project | null>(null);
  const [tab, setTab] = useState<Tab>("write");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getProject(projectId)
      .then(setProject)
      .catch((e) => setError(e.message));
  }, [projectId]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-8">
        {project ? (
          <>
            <h1 className="font-serif-text text-2xl text-ink">{project.title}</h1>
            <p className="mt-1 text-sm text-ink-muted">
              {project.methodology.replace("_", " ")} · {project.evidence_chunks} evidence
              chunks
            </p>
          </>
        ) : error ? (
          <p className="text-sm text-unverified">{error}</p>
        ) : (
          <p className="text-sm text-ink-faint">Loading…</p>
        )}
      </header>

      <nav className="mb-8 flex gap-1 border-b border-hairline">
        {(
          [
            ["write", "Write"],
            ["papers", "Search papers"],
            ["library", "Evidence library"],
          ] as [Tab, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === value
                ? "border-accent text-ink"
                : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "write" && <WriteTab projectId={projectId} />}
      {tab === "papers" && <PapersTab />}
      {tab === "library" && <LibraryTab projectId={projectId} />}
    </main>
  );
}

function WriteTab({ projectId }: { projectId: string }) {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<ParagraphResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const r = await api.generateParagraph(projectId, prompt);
      setResult(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          placeholder="What should this paragraph cover?"
          className="flex-1 rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? "Writing…" : "Generate paragraph"}
        </button>
      </div>

      {error && (
        <p className="mt-4 text-sm text-unverified">
          {error.includes("No evidence chunks")
            ? "No evidence yet — upload a PDF in the Evidence library tab first."
            : error}
        </p>
      )}

      {result && (
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-medium text-ink-muted">
              {result.coverage.verified_sentences} of {result.coverage.total_sentences}{" "}
              sentences verified
            </p>
            <p className="text-xs font-medium text-ink-muted">
              {Math.round(result.coverage.citation_verification_rate * 100)}% citation
              verification rate
            </p>
          </div>

          <div className="font-serif-text text-[17px] leading-[1.85] text-ink">
            {result.sentences.map((s, i) => (
              <SentenceCitation key={i} sentence={s} />
            ))}
          </div>

          <p className="mt-6 text-xs text-ink-faint">
            Click any sentence to see the exact page and quote it came from.
          </p>
        </div>
      )}
    </div>
  );
}

function PapersTab() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PaperSearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const r = await api.searchPapers(query);
      setResults(r.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search OpenAlex for real papers"
          className="flex-1 rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </div>

      {error && <p className="mt-4 text-sm text-unverified">{error}</p>}

      {results && results.length === 0 && (
        <p className="mt-6 text-sm text-ink-faint">No papers found for that query.</p>
      )}

      <ul className="mt-6 divide-y divide-hairline">
        {results?.map((p) => (
          <li key={p.openalex_id} className="py-4">
            <p className="text-sm font-medium text-ink">{p.title}</p>
            <p className="mt-1 text-xs text-ink-muted">
              {p.authors.slice(0, 3).join(", ")}
              {p.authors.length > 3 ? " et al." : ""} · {p.publication_year ?? "n.d."} ·{" "}
              {p.host_venue ?? "Unknown venue"}
            </p>
            <p className="mt-1 text-xs text-ink-faint">
              {p.cited_by_count ?? 0} citations
              {p.open_access_pdf_url && (
                <>
                  {" · "}
                  <a
                    href={p.open_access_pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent underline"
                  >
                    Open access PDF
                  </a>
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LibraryTab({ projectId }: { projectId: string }) {
  const [chunks, setChunks] = useState<EvidenceChunk[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  async function refresh() {
    try {
      const r = await api.getEvidenceLibrary(projectId);
      setChunks(r.chunks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const r = await api.getEvidenceLibrary(projectId);
        if (!cancelled) setChunks(r.chunks);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Something went wrong");
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  async function handleUpload() {
    if (!file || !sourceLabel.trim()) return;
    setUploading(true);
    setError(null);
    try {
      await api.uploadPdf(projectId, sourceLabel, file);
      setSourceLabel("");
      setFile(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="rounded-md border border-hairline p-4">
        <p className="text-sm font-medium text-ink mb-3">Upload a PDF</p>
        <div className="space-y-3">
          <input
            value={sourceLabel}
            onChange={(e) => setSourceLabel(e.target.value)}
            placeholder="Source label, e.g. Mensah et al. (2022)"
            className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm text-ink-muted"
          />
          <button
            onClick={handleUpload}
            disabled={uploading || !file || !sourceLabel.trim()}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:opacity-90 disabled:opacity-50"
          >
            {uploading ? "Uploading…" : "Upload & chunk"}
          </button>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-unverified">{error}</p>}

      <div className="mt-8">
        <p className="text-xs font-medium text-ink-muted mb-3">
          {chunks?.length ?? 0} evidence chunks
        </p>
        <ul className="divide-y divide-hairline">
          {chunks?.map((c) => (
            <li key={c.chunk_id} className="py-3">
              <p className="text-xs font-medium text-ink">
                {c.source_label} · p. {c.page}, para. {c.paragraph}
              </p>
              <p className="mt-1 text-xs text-ink-muted line-clamp-2">{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
