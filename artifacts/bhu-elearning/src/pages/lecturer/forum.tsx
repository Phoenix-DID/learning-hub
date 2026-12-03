import { useState, useEffect, useCallback } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

interface Thread { id: number; title: string; body: string; authorName: string | null; authorRole?: string | null; replyCount: number; isImportant: boolean; createdAt: string; }
interface Post { id: number; body: string; authorName: string | null; authorRole: string | null; createdAt: string; }

export default function LecturerForum() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [active, setActive] = useState<(Thread & { posts: Post[] }) | null>(null);
  const [reply, setReply] = useState("");

  const load = useCallback(async () => setThreads(await apiFetch<Thread[]>("/forum/threads")), []);
  useEffect(() => { load(); }, [load]);

  async function openThread(id: number) { setActive(await apiFetch<Thread & { posts: Post[] }>(`/forum/threads/${id}`)); }

  async function postReply() {
    if (!active || !reply.trim()) return;
    await apiFetch(`/forum/threads/${active.id}/posts`, { method: "POST", body: JSON.stringify({ body: reply }) });
    setReply(""); await openThread(active.id); await load();
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title="Student Forum" description="Reply to students communicating with you" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            {threads.length === 0 ? <p className="text-sm text-muted-foreground">No discussions.</p> :
              threads.map(t => <button key={t.id} onClick={() => openThread(t.id)} className={`w-full text-left rounded-xl border p-3 hover:border-primary/40 ${active?.id === t.id ? "border-primary bg-primary/5" : "bg-card"}`}>
                <span className="font-medium text-sm line-clamp-1">{t.title}</span>
                <p className="text-xs text-muted-foreground mt-1">{t.authorName ?? "?"} {t.authorRole ? `· ${t.authorRole}` : ""} · {t.replyCount} replies</p>
              </button>)}
          </div>
          <div className="lg:col-span-2 rounded-2xl border bg-card p-4">
            {!active ? <p className="text-sm text-muted-foreground">Select a thread.</p> : (
              <div className="space-y-4">
                <div><h3 className="font-semibold">{active.title}</h3><p className="text-sm mt-1 whitespace-pre-wrap">{active.body}</p></div>
                <div className="border-t pt-3 space-y-3">
                  {active.posts.map(p => <div key={p.id} className="rounded-lg bg-muted/50 p-3"><p className="text-xs text-muted-foreground">{p.authorName} {p.authorRole ? `· ${p.authorRole}` : ""}</p><p className="text-sm mt-1 whitespace-pre-wrap">{p.body}</p></div>)}
                </div>
                <div className="flex gap-2">
                  <textarea className="flex-1 rounded-xl border bg-background p-2 text-sm" rows={2} placeholder="Reply..." value={reply} onChange={e => setReply(e.target.value)} />
                  <Button size="sm" onClick={postReply}><Send className="h-4 w-4" /></Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
