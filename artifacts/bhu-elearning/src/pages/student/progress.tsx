import { useEffect, useState } from "react";
import { useParams } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch, NIGERIAN_GRADING } from "@/lib/apiFetch";

interface Prog {
  count: number; earned: number; totalMax: number; percent: number; letter: string; points: number; gpa: number; passed: boolean; classification: string;
  breakdown?: { tests: number; assignments: number; exams: number };
  courseName?: string | null; courseId?: number;
}
interface ProgressResp { studentId: number; overall: Prog; perCourse: (Prog & { courseId: number; courseName: string | null })[]; }

export default function Progress() {
  const params = useParams();
  const courseId = params.id ?? null;
  const [data, setData] = useState<ProgressResp | Prog | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const path = courseId ? `/progress/${courseId}` : `/progress`;
    apiFetch<ProgressResp | Prog>(path).then(setData).finally(() => setLoading(false));
  }, [courseId]);

  const gradeColor = (l: string) => l === "A" ? "text-emerald-600" : l === "B" ? "text-sky-600" : l === "C" ? "text-amber-600" : l === "F" ? "text-rose-600" : "text-foreground";

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title="Progress Tracker" description="Cumulative performance across tests, assignments and exams · Nigerian grading" />

        {loading ? <p className="text-sm text-muted-foreground">Calculating...</p> : !data ? <p className="text-sm text-muted-foreground">No data.</p> : (
          <>
            {"overall" in (data as ProgressResp) ? (
              <>
                <Card p={(data as ProgressResp).overall} title="Overall (all courses)" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(data as ProgressResp).perCourse.map(c => <Card key={c.courseId} p={c} title={c.courseName ?? `Course ${c.courseId}`} />)}
                </div>
              </>
            ) : <Card p={data as Prog} title={(data as Prog).courseName ?? "This course"} />}
          </>
        )}

        {/* Nigerian grading reference */}
        <div className="rounded-2xl border bg-card p-4">
          <h3 className="font-semibold text-sm mb-3">Nigerian University Grading System (5-point)</h3>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-muted-foreground"><th className="py-1">Marks</th><th>Grade</th><th>Points</th></tr></thead>
            <tbody>
              {NIGERIAN_GRADING.map(g => <tr key={g.letter} className="border-t"><td className="py-1.5">{g.range}</td><td className={`font-semibold ${gradeColor(g.letter)}`}>{g.letter}</td><td>{g.points}</td></tr>)}
            </tbody>
          </table>
          <p className="text-xs text-muted-foreground mt-3">Pass mark 40. Classification: 4.5–5.0 First Class · 3.5–4.49 2nd Upper · 2.5–3.49 2nd Lower · 1.5–2.49 3rd Class · 1.0–1.49 Pass · &lt;1.0 Fail.</p>
        </div>
      </div>
    </AppLayout>
  );
}

function Card({ p, title }: { p: Prog; title: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="flex items-end gap-3 mt-2">
        <span className="text-4xl font-bold">{p.letter}</span>
        <span className="text-2xl font-semibold text-primary">{p.percent}%</span>
      </div>
      <p className="text-sm text-muted-foreground mt-1">GPA {p.gpa}/5 · {p.classification}</p>
      <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-primary" style={{ width: `${Math.min(100, p.percent)}%` }} />
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        {p.count} graded item(s){p.breakdown ? ` · tests ${p.breakdown.tests} · assignments ${p.breakdown.assignments} · exams ${p.breakdown.exams}` : ""}
      </p>
      <p className="text-xs text-muted-foreground">{p.earned}/{p.totalMax} marks · {p.passed ? "Passing" : "Below pass mark"}</p>
    </div>
  );
}
