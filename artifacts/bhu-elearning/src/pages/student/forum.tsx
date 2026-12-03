import { useState, useEffect, useCallback } from "react";
import { useParams } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Send, Star } from "lucide-react";

interface Thread { id: number; title: string; body: string; courseId: number | null; authorName: string | null; authorRole?: string | null; replyCount: number; isImportant: boolean; createdAt: string; updatedAt: string; }
interface Post { id: number; body: string; authorName: string | null; authorRole: string | null; createdAt: string; }

export default function Forum() {
  const params = useParams();
  const courseId = params.id ?? null;
  const [threads, setThreads] = useState<Thread[]>([]);
  const [active, setActive] = useState<(Thread & { posts: Post[] }) | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = courseId ? `?courseId=${courseId}` : "";
      setThreads(await apiFetch<Thread[]>(`/forum/threads${q}`));
    } finally { setLoading(false); }
  }, [courseId]);

  useEffect(() => { load(); }, [load]);

  async function openThread(id: number) {
    setActive(await apiFetch<Thread & { posts: Post[] }>(`/forum/threads/${id}`));
  }

  async function createThread() {
    if (!title.trim() || !body.trim()) return;
    await apiFetch(`/forum/threads`, { method: "POST", body: JSON.stringify({ title, body, courseId: courseId ? Number(courseId) : null }) });
    setTitle(""); setBody(""); await load();
  }

  async function postReply() {
    if (!active || !reply.trim()) return;
    await apiFetch(`/forum/threads/${active.id}/posts`, { method: "POST", body: JSON.stringify({ body: reply }) });
    setReply(""); await openThread(active.id); await load();
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title="Forum" description="Communicate with lecturers and classmates" badge="Student ↔ Lecturer" />

        <div className="rounded-2xl border bg-card p-4 space-y-3">
          <h3 className="font-semibold text-sm">Start a new discussion</h3>
          <Input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className="w-full rounded-xl border bg-background p-3 text-sm" rows={3} placeholder="Ask a question or share something..." value={body} onChange={e => setBody(e.target.value)} />
          <Button size="sm" onClick={createThread}><MessageSquare className="h-4 w-4 mr-1.5" /> Post</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-1 space-y-2">
            {loading ? <p className="text-sm text-muted-foreground">Loading...</p> :
              threads.length === 0 ? <p className="text-sm text-muted-foreground">No discussions yet.</p> :
              threads.map(t => (
                <button key={t.id} onClick={() => openThread(t.id)} className={`w-full text-left rounded-xl border p-3 hover:border-primary/40 transition-all ${active?.id === t.id ? "border-primary bg-primary/5" : "bg-card"}`}>
                  <div className="flex items-center gap-1.5">
                    {t.isImportant && <Star className="h-3.5 w-3.5 text-amber-500" />}
                    <span className="font-medium text-sm line-clamp-1">{t.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{t.authorName ?? "?"} · {t.replyCount} replies</p>
                </button>
              ))}
          </div>

          <div className="lg:col-span-2 rounded-2xl border bg-card p-4">
            {!active ? <p className="text-sm text-muted-foreground">Select a thread to view.</p> : (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">{active.title}</h3>
                  <p className="text-xs text-muted-foreground">{active.authorName} {active.authorRole ? `· ${active.authorRole}` : ""}</p>
                  <p className="text-sm mt-2 whitespace-pre-wrap">{active.body}</p>
                </div>
                <div className="border-t pt-3 space-y-3">
                  {active.posts.map(p => (
                    <div key={p.id} className="rounded-lg bg-muted/50 p-3">
                      <p className="text-xs text-muted-foreground">{p.authorName} {p.authorRole ? `· ${p.authorRole}` : ""} · {new Date(p.createdAt).toLocaleString()}</p>
                      <p className="text-sm mt-1 whitespace-pre-wrap">{p.body}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <textarea className="flex-1 rounded-xl border bg-background p-2 text-sm" rows={2} placeholder="Write a reply..." value={reply} onChange={e => setReply(e.target.value)} />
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
