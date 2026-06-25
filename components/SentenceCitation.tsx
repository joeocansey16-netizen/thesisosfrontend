"use client";

import { useState } from "react";
import { VerifiedSentence } from "@/lib/api";

export function SentenceCitation({ sentence }: { sentence: VerifiedSentence }) {
  const [open, setOpen] = useState(false);

  const statusColor = sentence.verified
    ? "decoration-verified hover:bg-verified-bg"
    : "decoration-unverified hover:bg-unverified-bg";

  return (
    <span className="inline">
      <span
        role="button"
        tabIndex={0}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => e.key === "Enter" && setOpen((v) => !v)}
        className={`cursor-pointer underline decoration-2 underline-offset-2 rounded-sm transition-colors ${statusColor}`}
      >
        {sentence.text}
      </span>{" "}
      {open && (
        <span className="reveal block my-3 rounded-md border border-hairline bg-paper px-4 py-3 text-sm font-sans not-italic">
          {sentence.verified ? (
            <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-verified">
              <span className="h-1.5 w-1.5 rounded-full bg-verified" />
              Verified — {sentence.sources.length} source
              {sentence.sources.length > 1 ? "s" : ""}
            </span>
          ) : (
            <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-unverified">
              <span className="h-1.5 w-1.5 rounded-full bg-unverified" />
              Citation could not be verified
            </span>
          )}

          {sentence.sources.map((s, i) => (
            <div key={s.chunk_id} className={i > 0 ? "mt-3 pt-3 border-t border-hairline" : ""}>
              <p className="text-xs font-medium text-ink">
                {s.source_label} · p. {s.page}, para. {s.paragraph}
              </p>
              <p className="mt-1 text-ink-muted text-xs leading-relaxed">
                &ldquo;{s.text}&rdquo;
              </p>
            </div>
          ))}

          {sentence.invalid_chunk_ids.length > 0 && (
            <p className="mt-2 text-xs text-unverified">
              {sentence.invalid_chunk_ids.length} citation
              {sentence.invalid_chunk_ids.length > 1 ? "s" : ""} did not match any source in the
              evidence library.
            </p>
          )}
        </span>
      )}
    </span>
  );
}
