import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { apiFetch } from "@/lib/apiFetch";
import { useListUsers, useListCourses } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Plus, CheckCircle2, Clock, AlertCircle, Users } from "lucide-react";

interface AdminFee {
  id: number;
  studentId: number;
  studentName?: string | null;
  studentEmail?: string | null;
  courseId?: number | null;
  courseName?: string | null;
  title: string;
  amount: string;
  currency: string;
  dueDate: string | null;
  paidAt: string | null;
  status: string;
}

const naira = (n: number) =>
  `₦${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const statusBadge: Record<string, string> = {
  paid: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  unpaid: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  overdue: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
  waived: "bg-slate-500/12 text-slate-700 dark:text-slate-300",
};

export default function AdminFees() {
  const { toast } = useToast();
  const { data: users } = useListUsers({});
  const { data: courses } = useListCourses();
  const [fees, setFees] = useState<AdminFee[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unpaid" | "paid" | "overdue">("all");
  const [open, setOpen] = useState(false);

  const [mode, setMode] = useState<"single" | "all_students" | "course_students">("single");
  const [studentId, setStudentId] = useState<string>("");
  const [courseId, setCourseId] = useState<string>("none");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const students = (users ?? []).filter((u) => u.role === "student");

  async function load() {
    setLoading(true);
    try {
      const rows = await apiFetch<AdminFee[]>("/fees");
      setFees(rows);
    } catch {
      setFees([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !amount) return;
    setSubmitting(true);
    try {
      const cid = courseId !== "none" ? Number(courseId) : null;
      if (mode === "single") {
        if (!studentId) {
          toast({ title: "Select a student", variant: "destructive" });
          return;
        }
        await apiFetch("/fees", {
          method: "POST",
          body: JSON.stringify({
            studentId: Number(studentId),
            courseId: cid,
            title: title.trim(),
            amount: Number(amount),
            dueDate: dueDate || null,
          }),
        });
        toast({ title: "Fee assigned to student" });
      } else {
        const res = await apiFetch<{ created: number }>("/fees/bulk", {
          method: "POST",
          body: JSON.stringify({
            target: mode,
            courseId: cid,
            title: title.trim(),
            amount: Number(amount),
            dueDate: dueDate || null,
          }),
        });
        toast({ title: `Assigned fee to ${res.created} student(s)` });
      }
      setOpen(false);
      setTitle("");
      setAmount("");
      setDueDate("");
      await load();
    } catch {
      toast({ title: "Failed to assign fee", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id: number, status: string) {
    await apiFetch(`/fees/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    toast({ title: `Fee marked ${status}` });
    await load();
  }

  const filtered = fees.filter((f) => (filter === "all" ? true : f.status === filter));
  const totalCollected = fees
    .filter((f) => f.status === "paid")
    .reduce((sum, f) => sum + Number(f.amount), 0);
  const totalOutstanding = fees
    .filter((f) => f.status === "unpaid" || f.status === "overdue")
    .reduce((sum, f) => sum + Number(f.amount), 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Fees & Billing"
          description="Assign tuition or course fees and monitor student payment status"
          badge={`${fees.length} Records`}
          actions={
            <Button onClick={() => setOpen(true)} className="rounded-xl">
              <Plus className="h-4 w-4 mr-2" /> Assign Fee
            </Button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Total Collected" value={naira(totalCollected)} icon={CheckCircle2} tone="emerald" />
          <StatCard label="Outstanding Balance" value={naira(totalOutstanding)} icon={Clock} tone="amber" />
          <StatCard label="Total Billed Records" value={fees.length} icon={CreditCard} tone="sky" />
        </div>

        <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="inline-flex rounded-xl border border-border bg-background p-1">
              {(["all", "unpaid", "paid", "overdue"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    filter === tab ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Loading fees...</div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No fee records found"
              description="Assign a fee to a student or all students to get started."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="p-3.5">Student</th>
                    <th className="p-3.5">Fee Item</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5">Due Date</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((fee) => (
                    <tr key={fee.id} className="border-t border-border/70">
                      <td className="p-3.5">
                        <p className="font-medium text-foreground">{fee.studentName ?? `Student #${fee.studentId}`}</p>
                        <p className="text-xs text-muted-foreground">{fee.studentEmail ?? ""}</p>
                      </td>
                      <td className="p-3.5">
                        <p className="font-medium">{fee.title}</p>
                        {fee.courseName && <p className="text-xs text-muted-foreground">{fee.courseName}</p>}
                      </td>
                      <td className="p-3.5 font-semibold">{naira(Number(fee.amount))}</td>
                      <td className="p-3.5 text-muted-foreground">
                        {fee.dueDate ? new Date(fee.dueDate).toLocaleDateString() : "—"}
                      </td>
                      <td className="p-3.5">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusBadge[fee.status] ?? ""}`}>
                          {fee.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        {fee.status !== "paid" && (
                          <Button size="sm" variant="outline" onClick={() => updateStatus(fee.id, "paid")}>
                            Mark Paid
                          </Button>
                        )}
                        {fee.status === "unpaid" && (
                          <Button size="sm" variant="ghost" onClick={() => updateStatus(fee.id, "waived")}>
                            Waive
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" /> Assign Fee
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Assign To</label>
              <Select value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single Student</SelectItem>
                  <SelectItem value="all_students">All Students</SelectItem>
                  <SelectItem value="course_students">All Students in a Course</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {mode === "single" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Student</label>
                <Select value={studentId} onValueChange={setStudentId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a student" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>
                        {s.name} ({s.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Course (Optional)</label>
              <Select value={courseId} onValueChange={setCourseId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">General / University-wide</SelectItem>
                  {(courses ?? []).map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.code} — {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Fee Title</label>
              <Input
                placeholder="e.g. Tuition Fee — 2026/2027 Session"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Amount (NGN)</label>
                <Input
                  type="number"
                  min="1"
                  placeholder="50000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Due Date</label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Assigning..." : "Assign Fee"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
