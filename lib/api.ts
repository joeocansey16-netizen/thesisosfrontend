// Thin client for the ThesisOS FastAPI backend.
// Set NEXT_PUBLIC_API_URL in .env.local to your Render URL.

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type Methodology = "quantitative" | "qualitative" | "mixed_methods";

export interface Project {
  id: string;
  title: string;
  research_topic: string;
  methodology: Methodology;
  primary_keywords: string[];
  progress_percent: number;
  papers_found: number;
  papers_selected: number;
  evidence_chunks: number;
}

export interface EvidenceChunk {
  chunk_id: string;
  source_label: string;
  page: number;
  paragraph: number;
  text: string;
  project_id: string;
}

export interface SourceCitation {
  chunk_id: string;
  source_label: string;
  page: number;
  paragraph: number;
  text: string;
}

export interface VerifiedSentence {
  text: string;
  verified: boolean;
  sources: SourceCitation[];
  invalid_chunk_ids: string[];
}

export interface ParagraphResult {
  project_id: string;
  prompt: string;
  sentences: VerifiedSentence[];
  coverage: {
    total_sentences: number;
    verified_sentences: number;
    citation_verification_rate: number;
  };
}

export interface PaperSearchResult {
  openalex_id: string;
  title: string;
  doi: string | null;
  publication_year: number | null;
  cited_by_count: number | null;
  authors: string[];
  open_access_pdf_url: string | null;
  host_venue: string | null;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options?.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...options?.headers,
    },
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      detail = body.detail ? JSON.stringify(body.detail) : detail;
    } catch {
      // response wasn't JSON, keep the generic message
    }
    throw new Error(detail);
  }

  return res.json();
}

export const api = {
  createProject(payload: {
    title: string;
    research_topic: string;
    methodology: Methodology;
    primary_keywords: string[];
  }) {
    return request<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getProject(projectId: string) {
    return request<Project>(`/projects/${projectId}`);
  },

  listProjects() {
    return request<Project[]>("/projects");
  },

  searchPapers(query: string, limit = 25) {
    return request<{ query: string; count: number; results: PaperSearchResult[] }>(
      `/papers/search?q=${encodeURIComponent(query)}&limit=${limit}`
    );
  },

  uploadPdf(projectId: string, sourceLabel: string, file: File) {
    const form = new FormData();
    form.append("project_id", projectId);
    form.append("source_label", sourceLabel);
    form.append("file", file);
    return request<{
      project_id: string;
      source_label: string;
      chunks_created: number;
      chunks: EvidenceChunk[];
    }>("/evidence/upload", {
      method: "POST",
      body: form,
    });
  },

  getEvidenceLibrary(projectId: string) {
    return request<{ project_id: string; total_chunks: number; chunks: EvidenceChunk[] }>(
      `/evidence/library/${projectId}`
    );
  },

  generateParagraph(projectId: string, prompt: string) {
    return request<ParagraphResult>("/paragraphs/generate", {
      method: "POST",
      body: JSON.stringify({ project_id: projectId, prompt }),
    });
  },
};
