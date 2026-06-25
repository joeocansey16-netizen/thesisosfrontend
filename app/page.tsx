"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Project } from "@/lib/api";

export default function HomePage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listProjects()
      .then(setProjects)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <div className="mb-12">
        <h1 className="font-serif-text text-3xl text-ink">ThesisOS</h1>
        <p className="mt-2 text-ink-muted">
          Every sentence traces back to a real page, in a real source.
        </p>
      </div>

      <Link
        href="/new"
        className="inline-flex items-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:opacity-90"
      >
        New project
      </Link>

      <div className="mt-12 border-t border-hairline pt-8">
        <h2 className="text-sm font-medium text-ink-muted">Your projects</h2>

        {error && (
          <p className="mt-4 text-sm text-unverified">
            Couldn&apos;t reach the backend: {error}
          </p>
        )}

        {!error && projects === null && (
          <p className="mt-4 text-sm text-ink-faint">Loading…</p>
        )}

        {projects && projects.length === 0 && (
          <p className="mt-4 text-sm text-ink-faint">
            No projects yet. Create one to get started.
          </p>
        )}

        <ul className="mt-4 divide-y divide-hairline">
          {projects?.map((p) => (
            <li key={p.id}>
              <Link
                href={`/project/${p.id}`}
                className="block py-3 hover:bg-hairline/30 -mx-2 px-2 rounded-md"
              >
                <p className="text-sm font-medium text-ink">{p.title}</p>
                <p className="text-xs text-ink-faint mt-0.5">
                  {p.methodology.replace("_", " ")} · {p.evidence_chunks} evidence chunks
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
