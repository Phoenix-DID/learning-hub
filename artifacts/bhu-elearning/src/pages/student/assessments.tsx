import { useEffect, useState } from "react";
import { useParams } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";

interface Item { id: number; title: string; description: string; maxScore: string; weight: string; scheduledAt: string | null; durationMinutes: number | null; venue?: string | null; }
interface Score { studentId: number; score: string; letter: string; points: number; }

export default function Assessments({ kind }: { kind: "tests" | "exams" }) {
  const params = useParams();
  const courseId = params.id ?? null;
  const [items, setItems] = useState<Item[]>([]);
  const [scores, setScores] = useState<Record<number, Score>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = courseId ? `?courseId=${courseId}` : "";
    apiFetch<Item[]>(`/${kind}${q}`).then(async list => {
      setItems(list);
      const userId = Number(JSON.parse(localStorage.getItem("bhu_user") || "{}").id ?? 0);
      const entries = await Promise.all(list.map(async it => {
        try {
          const s = await apiFetch<Score[]>(`/${kind}/${it.id}/scores`);
          const mine = s.find(x => x.studentId === userId);
          return [it.id, mine ? { studentId: mine.studentId, score: mine.score, letter: mine.letter, points: mine.points } : null] as const;
        } catch { return [it.id, null] as const; }
      }));
      setScores(Object.fromEntries(entries.filter(e => e[1])) as unknown as Record<number, Score>);
    }).finally(() => setLoading(false));
  }, [kind, courseId]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title={kind === "tests" ? "Tests" : "Exams"} description={kind === "tests" ? "Continuous assessment & short tests" : "Scheduled exams & results"} />
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> :
          items.length === 0 ? <p className="text-sm text-muted-foreground">No {kind} scheduled for this course.</p> :
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map(it => (
              <div key={it.id} className="rounded-2xl border bg-card p-5">
                <h3 className="font-semibold">{it.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{it.description}</p>
                <div className="mt-3 text-xs space-y-1 text-muted-foreground">
                  <p>Max score: {it.maxScore} · Weight: {it.weight}</p>
                  {it.scheduledAt && <p>When: {new Date(it.scheduledAt).toLocaleString()}</p>}
                  {it.durationMinutes != null && <p>Duration: {it.durationMinutes} min</p>}
                  {kind === "exams" && it.venue && <p>Venue: {it.venue}</p>}
                </div>
                {scores[it.id] && <p className="mt-3 text-sm font-semibold text-primary">Score: {scores[it.id].score} · Grade {scores[it.id].letter}</p>}
              </div>
            ))}
          </div>}
      </div>
    </AppLayout>
  );
}
