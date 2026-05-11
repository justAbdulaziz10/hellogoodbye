"use client";

import { useEffect, useState } from "react";
import { Archive, Check, Loader2, RefreshCw, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

type Priority = "urgent" | "reply" | "fyi" | "noise";

interface BriefingItem {
  id: string;
  threadId: string;
  from: string;
  to: string;
  subject: string;
  priority: Priority;
  reason: string;
  draftReply: string | null;
  messageIdHeader: string;
  references: string;
  sentAt?: number;
  archivedAt?: number;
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

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function Briefing() {
  const [data, setData] = useState<BriefingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(force = false) {
    if (force) setRegenerating(true);
    else setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`/api/briefing${force ? "?force=1" : ""}`, { cache: "no-store" });
      if (!resp.ok) {
        const body = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Failed to load briefing");
      }
      setData((await resp.json()) as BriefingData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
      setRegenerating(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function patchItem(id: string, patch: Partial<BriefingItem>) {
    setData((d) =>
      d ? { ...d, items: d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) } : d,
    );
  }

  async function archiveAllNoise() {
    if (!data) return;
    const ids = data.items.filter((i) => i.priority === "noise" && !i.archivedAt).map((i) => i.id);
    if (ids.length === 0) return;
    await fetch("/api/gmail/archive", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ briefingDate: todayKey(), itemIds: ids }),
    });
    setData((d) =>
      d
        ? {
            ...d,
            items: d.items.map((i) =>
              ids.includes(i.id) ? { ...i, archivedAt: Date.now() } : i,
            ),
          }
        : d,
    );
  }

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
        <button onClick={() => load()} className="ml-3 underline">
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const actionable = data.items.filter((i) => i.priority !== "noise");
  const noiseRemaining = data.items.filter((i) => i.priority === "noise" && !i.archivedAt).length;

  return (
    <section className="mt-10 space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent-2" />
          {new Date(data.generatedAt).toLocaleString()}
        </div>
        <p className="mt-3 text-xl font-medium tracking-tight">{data.summary}</p>
        <p className="mt-2 text-sm text-muted">
          {actionable.length} need you · {data.noiseCount} flagged as noise
        </p>
      </div>

      <ul className="space-y-3">
        {actionable.map((item) => (
          <ItemCard key={item.id} item={item} onChange={(p) => patchItem(item.id, p)} />
        ))}
      </ul>

      {noiseRemaining > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-border bg-surface/40 px-5 py-4 text-sm">
          <span className="text-muted">
            {noiseRemaining} email{noiseRemaining === 1 ? "" : "s"} flagged as noise
          </span>
          <Button variant="secondary" size="sm" onClick={archiveAllNoise}>
            <Archive className="h-3.5 w-3.5" />
            Archive all
          </Button>
        </div>
      )}

      <div className="pt-2">
        <Button variant="secondary" size="sm" onClick={() => load(true)} disabled={regenerating}>
          {regenerating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          {regenerating ? "Regenerating…" : "Regenerate"}
        </Button>
      </div>
    </section>
  );
}

function ItemCard({
  item,
  onChange,
}: {
  item: BriefingItem;
  onChange: (patch: Partial<BriefingItem>) => void;
}) {
  const [draft, setDraft] = useState(item.draftReply ?? "");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  async function send() {
    if (!draft.trim()) return;
    setSending(true);
    setSendError(null);
    try {
      const resp = await fetch("/api/gmail/reply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ briefingDate: todayKey(), itemId: item.id, body: draft }),
      });
      if (!resp.ok) {
        const body = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Send failed");
      }
      onChange({ sentAt: Date.now(), draftReply: draft });
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Send failed");
    } finally {
      setSending(false);
    }
  }

  const sent = Boolean(item.sentAt);

  return (
    <li className="rounded-xl border border-border bg-surface/40 p-5">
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

          {item.draftReply !== null && (
            <div className="mt-4">
              <p className="mb-2 text-[11px] uppercase tracking-widest text-accent-2">
                Drafted reply
              </p>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={sent || sending}
                rows={Math.max(3, Math.min(10, draft.split("\n").length + 1))}
                className="w-full resize-y rounded-lg border border-border bg-bg/60 p-4 text-sm leading-relaxed text-fg/90 focus:border-accent/60 focus:outline-none disabled:opacity-60"
              />
              <div className="mt-3 flex items-center gap-3">
                {sent ? (
                  <span className="inline-flex items-center gap-2 text-sm text-accent-2">
                    <Check className="h-4 w-4" />
                    Sent
                  </span>
                ) : (
                  <Button size="sm" onClick={send} disabled={sending || !draft.trim()}>
                    {sending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    {sending ? "Sending…" : "Send reply"}
                  </Button>
                )}
                {sendError && <span className="text-xs text-red-300">{sendError}</span>}
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
