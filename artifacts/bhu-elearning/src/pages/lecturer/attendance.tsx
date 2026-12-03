import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetMyCourses } from "@workspace/api-client-react";

export default function LecturerAttendance() {
  const { data: courses } = useGetMyCourses();
  const [courseId, setCourseId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState("present");
  const [msg, setMsg] = useState("");

  async function mark() {
    if (!courseId || !studentId) return;
    await apiFetch("/attendance", { method: "POST", body: JSON.stringify({ courseId: Number(courseId), studentId: Number(studentId), sessionDate: new Date(date).toISOString(), status }) });
    setMsg("Saved.");
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title="Attendance" description="Mark student attendance for a session" />
        <div className="rounded-2xl border bg-card p-5 space-y-3 max-w-lg">
          <select className="w-full rounded-xl border bg-background p-2 text-sm" value={courseId} onChange={e => setCourseId(e.target.value)}>
            <option value="">Select course</option>
            {(courses ?? []).map(c => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
          </select>
          <Input placeholder="Student ID" value={studentId} onChange={e => setStudentId(e.target.value)} />
          <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
          <select className="w-full rounded-xl border bg-background p-2 text-sm" value={status} onChange={e => setStatus(e.target.value)}>
            {["present", "absent", "late", "excused"].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <Button onClick={mark}>Mark attendance</Button>
          {msg && <p className="text-sm text-emerald-600">{msg}</p>}
        </div>
      </div>
    </AppLayout>
  );
}
