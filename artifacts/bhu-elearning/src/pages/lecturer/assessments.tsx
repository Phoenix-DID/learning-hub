import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetMyCourses } from "@workspace/api-client-react";

export default function LecturerAssessments({ kind }: { kind: "tests" | "exams" }) {
  const { data: courses } = useGetMyCourses();
  const [list, setList] = useState<{ id: number; title: string; courseId: number; maxScore: string }[]>([]);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [maxScore, setMaxScore] = useState("100");
  const [scheduledAt, setScheduledAt] = useState("");
  const [scoreFor, setScoreFor] = useState<number | null>(null);
  const [studentId, setStudentId] = useState("");
  const [score, setScore] = useState("");

  const load = () => apiFetch<{ id: number; title: string; courseId: number; maxScore: string }[]>(`/${kind}`).then(setList).catch(() => setList([]));
  useEffect(() => { load(); }, [kind]);

  async function create() {
    if (!courseId || !title) return;
    await apiFetch(`/${kind}`, { method: "POST", body: JSON.stringify({ courseId: Number(courseId), title, maxScore: Number(maxScore) || 100, scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null }) });
    setTitle(""); setScheduledAt(""); await load();
  }

  async function recordScore() {
    if (scoreFor == null || !studentId || !score) return;
    await apiFetch(`/${kind}/${scoreFor}/scores`, { method: "POST", body: JSON.stringify({ studentId: Number(studentId), score: Number(score) }) });
    setStudentId(""); setScore(""); setScoreFor(null);
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title={kind === "tests" ? "Tests" : "Exams"} description="Create assessments and record scores (Nigerian grading applied)" />
        <div className="rounded-2xl border bg-card p-5 space-y-3 max-w-lg">
          <h3 className="font-semibold text-sm">Create {kind === "tests" ? "test" : "exam"}</h3>
          <select className="w-full rounded-xl border bg-background p-2 text-sm" value={courseId} onChange={e => setCourseId(e.target.value)}>
            <option value="">Select course</option>
            {(courses ?? []).map(c => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
          </select>
          <Input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
          <Input placeholder="Max score" value={maxScore} onChange={e => setMaxScore(e.target.value)} />
          <Input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} />
          <Button onClick={create}>Create</Button>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-3 max-w-lg">
          <h3 className="font-semibold text-sm">Record score</h3>
          <select className="w-full rounded-xl border bg-background p-2 text-sm" value={scoreFor ?? ""} onChange={e => setScoreFor(e.target.value ? Number(e.target.value) : null)}>
            <option value="">Select {kind === "tests" ? "test" : "exam"}</option>
            {list.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <Input placeholder="Student ID" value={studentId} onChange={e => setStudentId(e.target.value)} />
          <Input placeholder="Score" value={score} onChange={e => setScore(e.target.value)} />
          <Button onClick={recordScore} disabled={scoreFor == null}>Save score</Button>
        </div>
      </div>
    </AppLayout>
  );
}
