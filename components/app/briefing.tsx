"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

type Priority = "urgent" | "reply" | "fyi" | "noise";

interface BriefingItem {
  id: string;
  threadId: string;
  from: string;
  subject: string;
  priority: Priority;
  reason: string;
  draftReply: string | null;
}

interface BriefingData {
  generatedAt: number;
  summary: string;
  items: BriefingItem[];
  noiseCount: number;
}

const tagColor: Record<Priority, string> = {
  urgent: "bg-red-500/15 text-red-300 border-red-500/30",
  reply: "bg-accent/15 text-violet-200 border-accent/30",
  fyi: "bg-surface text-fg/80 border-border",
  noise: "bg-surface text-muted border-border",
};

const tagLabel: Record<Priority, string> = {
  urgent: "Urgent",
  reply: "Reply",
  fyi: "FYI",
  noise: "Noise",
};

export function Briefing() {
  const [data, setData] = useState<BriefingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/briefing", { cache: "no-store" });
      if (!resp.ok) {
        const body = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Failed to load briefing");
      }
      const body = (await resp.json()) as BriefingData;
      setData(body);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="mt-10 flex items-center gap-3 text-muted">
        <Loader2 className="h-4 w-4 animate-spin" />
        Reading your inbox…
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-10 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
        {error}
        <button onClick={load} className="ml-3 underline">
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const actionable = data.items.filter((i) => i.priority !== "noise");

  return (
    <section className="mt-10 space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent-2" />
          {new Date(data.generatedAt).toLocaleString()}
        </div>
        <p className="mt-3 text-xl font-medium tracking-tight">{data.summary}</p>
        <p className="mt-2 text-sm text-muted">
          {actionable.length} need you · {data.noiseCount} archived as noise
        </p>
      </div>

      <ul className="space-y-3">
        {actionable.map((item) => (
          <li key={item.id} className="rounded-xl border border-border bg-surface/40 p-5">
            <div className="flex items-start gap-3">
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide ${tagColor[item.priority]}`}
              >
                {tagLabel[item.priority]}
              </span>
              <div className="flex-1">
                <p className="text-sm text-fg/90">
                  <span className="font-medium">{item.from}</span>{" "}
                  <span className="text-muted">— {item.subject}</span>
                </p>
                <p className="mt-1 text-xs text-muted">{item.reason}</p>
                {item.draftReply && (
                  <div className="mt-4 rounded-lg border border-border bg-bg/60 p-4">
                    <p className="mb-2 text-[11px] uppercase tracking-widest text-accent-2">
                      Drafted reply
                    </p>
                    <p className="whitespace-pre-wrap text-sm text-fg/90">
                      {item.draftReply}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="pt-2">
        <Button variant="secondary" size="sm" onClick={load}>
          Regenerate briefing
        </Button>
      </div>
    </section>
  );
}
