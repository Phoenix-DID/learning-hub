import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";
import { Bell, Star, Pin } from "lucide-react";

interface Ann { id: number; title: string; content: string; courseName: string | null; createdByName: string | null; isImportant: boolean; pinned: boolean; createdAt: string; }

export default function News() {
  const [items, setItems] = useState<Ann[]>([]);
  useEffect(() => { apiFetch<Ann[]>("/announcements").then(setItems).catch(() => setItems([])); }, []);

  const important = items.filter(i => i.isImportant || i.pinned);
  const rest = items.filter(i => !(i.isImportant || i.pinned));

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title="News & Updates" description="Important university and course announcements" />
        {items.length === 0 ? <p className="text-sm text-muted-foreground">No news yet.</p> : (
          <>
            {important.length > 0 && (
              <section className="space-y-3">
                <h3 className="font-semibold text-sm flex items-center gap-1.5 text-amber-600"><Star className="h-4 w-4" /> Important</h3>
                {important.map(a => <Card key={a.id} a={a} />)}
              </section>
            )}
            <section className="space-y-3">
              <h3 className="font-semibold text-sm flex items-center gap-1.5"><Bell className="h-4 w-4" /> All updates</h3>
              {rest.map(a => <Card key={a.id} a={a} />)}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}

function Card({ a }: { a: Ann }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="flex items-center gap-2">
        {a.pinned && <Pin className="h-3.5 w-3.5 text-primary" />}
        {a.isImportant && <Star className="h-3.5 w-3.5 text-amber-500" />}
        <h4 className="font-semibold">{a.title}</h4>
      </div>
      <p className="text-xs text-muted-foreground mt-0.5">{a.courseName ?? "University-wide"} · {a.createdByName ?? "Staff"} · {new Date(a.createdAt).toLocaleString()}</p>
      <p className="text-sm mt-2 whitespace-pre-wrap">{a.content}</p>
    </div>
  );
}
