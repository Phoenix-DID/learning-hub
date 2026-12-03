import { useEffect, useState } from "react";
import { useParams } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";

interface Row { id: number; sessionDate: string; status: string; note: string | null; }
interface Summary { total: number; present: number; late: number; absent: number; excused: number; rate: number; }

export default function Attendance() {
  const params = useParams();
  const courseId = params.id ?? null;
  const [rows, setRows] = useState<Row[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    const q = courseId ? `?courseId=${courseId}` : "";
    apiFetch<Row[]>(`/attendance${q}`).then(setRows).catch(() => setRows([]));
    apiFetch<Summary>(`/attendance/summary${q}`).then(setSummary).catch(() => setSummary(null));
  }, [courseId]);

  const badge = (s: string) => s === "present" ? "bg-emerald-500/12 text-emerald-700" : s === "late" ? "bg-amber-500/12 text-amber-700" : s === "excused" ? "bg-sky-500/12 text-sky-700" : "bg-rose-500/12 text-rose-700";

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title="Attendance" description="Your attendance record for this course" />
        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <Stat label="Sessions" value={summary.total} />
            <Stat label="Present" value={summary.present} />
            <Stat label="Late" value={summary.late} />
            <Stat label="Absent" value={summary.absent} />
            <Stat label="Rate" value={`${summary.rate}%`} />
          </div>
        )}
        <div className="rounded-2xl border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50"><tr className="text-left"><th className="p-3">Date</th><th className="p-3">Status</th><th className="p-3">Note</th></tr></thead>
            <tbody>
              {rows.length === 0 ? <tr><td className="p-3 text-muted-foreground" colSpan={3}>No attendance recorded.</td></tr> :
                rows.map(r => <tr key={r.id} className="border-t"><td className="p-3">{new Date(r.sessionDate).toLocaleDateString()}</td><td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${badge(r.status)}`}>{r.status}</span></td><td className="p-3 text-muted-foreground">{r.note ?? ""}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return <div className="rounded-xl border bg-card p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="text-xl font-bold">{value}</p></div>;
}
