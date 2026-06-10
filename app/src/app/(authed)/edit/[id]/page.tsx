"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { EntryForm, useRecentMyHeroIds } from "@/components/EntryForm";
import type { Match, MatchInput } from "@/lib/types";

function apiError(data: unknown, fallback: string): string {
  if (data && typeof data === "object" && "error" in data) {
    const msg = (data as { error: unknown }).error;
    if (typeof msg === "string" && msg) return msg;
  }
  return fallback;
}

export default function EditMatchPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const recentMyHeroIds = useRecentMyHeroIds();
  const [match, setMatch] = useState<Match | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/matches/${id}`)
      .then(async (res) => {
        if (!alive) return;
        if (res.status === 404) {
          setNotFound(true);
          return;
        }
        if (!res.ok) {
          setLoadError(true);
          return;
        }
        const data = (await res.json()) as Match;
        if (alive) setMatch(data);
      })
      .catch(() => {
        if (alive) setLoadError(true);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const handleSave = async (input: MatchInput) => {
    setSaveError(null);
    try {
      const res = await fetch(`/api/matches/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        setSaveError(apiError(data, "Could not save the changes."));
        return;
      }
      router.push(`/?highlight=${id}`);
    } catch {
      setSaveError("Could not save the changes — network error.");
    }
  };

  if (notFound) {
    return (
      <div className="empty-state">
        Match not found. <Link href="/">Back to matches</Link>
      </div>
    );
  }
  if (loadError) {
    return <div className="empty-state">Could not load the match. Check your connection and try again.</div>;
  }
  if (!match) return null;

  return (
    <EntryForm
      editMatch={match}
      recentMyHeroIds={recentMyHeroIds}
      onSave={handleSave}
      onCancel={() => router.push("/")}
      saveError={saveError}
    />
  );
}
