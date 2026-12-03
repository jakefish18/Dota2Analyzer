"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EntryForm, useEntryHistory } from "@/components/EntryForm";
import type { Match, MatchInput } from "@/lib/types";

function apiError(data: unknown, fallback: string): string {
  if (data && typeof data === "object" && "error" in data) {
    const msg = (data as { error: unknown }).error;
    if (typeof msg === "string" && msg) return msg;
  }
  return fallback;
}

export default function NewEntryPage() {
  const router = useRouter();
  const history = useEntryHistory();
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = async (input: MatchInput) => {
    setSaveError(null);
    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        setSaveError(apiError(data, "Could not save the match."));
        return;
      }
      const created = data as Match;
      router.push(`/?highlight=${created.id}`);
    } catch {
      setSaveError("Could not save the match — network error.");
    }
  };

  return (
    <EntryForm
      editMatch={null}
      {...history}
      onSave={handleSave}
      onCancel={() => router.push("/")}
      saveError={saveError}
    />
  );
}
