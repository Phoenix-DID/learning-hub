import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useListSubmissions,
  useGradeSubmission,
  getListSubmissionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FileText, Award, ExternalLink, Search } from "lucide-react";

const schema = z.object({
  grade: z.string().min(1),
  feedback: z.string().optional(),
});
type GForm = z.infer<typeof schema>;

type ReviewFilter = "all" | "pending" | "graded";

export default function LecturerSubmissions() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: submissions, isLoading } = useListSubmissions({});
  const gradeSubmission = useGradeSubmission();
  const [grading, setGrading] = useState<number | null>(null);
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [search, setSearch] = useState("");

  const form = useForm<GForm>({
    resolver: zodResolver(schema),
    defaultValues: { grade: "", feedback: "" },
  });

  function onGrade(data: GForm) {
    if (!grading) return;
    gradeSubmission.mutate(
      { id: grading, data: { grade: data.grade, feedback: data.feedback ?? "" } },
      {
        onSuccess: () => {
          toast({ title: "Submission graded" });
          setGrading(null);
          form.reset();
          qc.invalidateQueries({ queryKey: getListSubmissionsQueryKey() });
        },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      }
    );
  }

  const filtered = (submissions ?? []).filter((s) => {
    if (filter === "pending" && s.grade) return false;
    if (filter === "graded" && !s.grade) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.studentName ?? "").toLowerCase().includes(q) ||
      (s.assignmentTitle ?? "").toLowerCase().includes(q) ||
      (s.courseName ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Submissions"
          description="Review student uploads and provide grades and constructive feedback"
          badge={`${(submissions ?? []).length} Total`}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search student, assignment, or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-xl bg-card"
            />
          </div>

          <div className="inline-flex rounded-xl border border-border bg-card p-1 self-start">
            {(
              [
                { id: "all", label: "All" },
                { id: "pending", label: "Needs Grading" },
                { id: "graded", label: "Graded" },
              ] as { id: ReviewFilter; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setFilter(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  filter === t.id
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Loading submissions...</div>
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={FileText}
                title="No submissions found"
                description="Student assignment submissions will appear here once uploaded."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Student
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Assignment
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Course
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Submitted
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Grade
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((s) => (
                    <tr
                      key={s.id}
                      className="hover:bg-muted/30 transition-colors"
                      data-testid={`row-submission-${s.id}`}
                    >
                      <td className="px-5 py-3.5 font-semibold text-foreground">{s.studentName}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{s.assignmentTitle}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{s.courseName}</td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">
                        {new Date(s.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        {s.grade ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 font-mono text-xs font-semibold">
                            {s.grade}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 text-xs font-semibold">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <a
                            href={s.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> View File
                          </a>
                          <button
                            onClick={() => {
                              setGrading(s.id);
                              form.reset({ grade: s.grade ?? "", feedback: s.feedback ?? "" });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition-colors cursor-pointer"
                            data-testid={`button-grade-${s.id}`}
                          >
                            <Award className="h-3.5 w-3.5" /> Grade
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={grading !== null} onOpenChange={() => setGrading(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Grade Submission</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onGrade)} className="space-y-4">
              <FormField
                control={form.control}
                name="grade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grade</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. A, B+, 85/100" className="rounded-xl" data-testid="input-grade" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="feedback"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Feedback (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Feedback for student..."
                        rows={3}
                        className="rounded-xl"
                        data-testid="input-feedback"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setGrading(null)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={gradeSubmission.isPending} className="rounded-xl" data-testid="button-submit-grade">
                  {gradeSubmission.isPending ? "Saving..." : "Save Grade"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
