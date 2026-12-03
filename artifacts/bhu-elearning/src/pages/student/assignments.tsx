import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useListAssignments,
  useListSubmissions,
  useCreateSubmission,
  getListSubmissionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ClipboardList, Calendar, Upload, CheckCircle, MessageSquare } from "lucide-react";

const schema = z.object({
  fileUrl: z.string().url("Enter a valid URL"),
});
type SForm = z.infer<typeof schema>;

type StatusFilter = "all" | "pending" | "submitted" | "overdue";

export default function StudentAssignments() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: assignments, isLoading } = useListAssignments({});
  const { data: submissions } = useListSubmissions({});
  const createSubmission = useCreateSubmission();
  const [submitting, setSubmitting] = useState<number | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");

  const submittedIds = new Set((submissions ?? []).map((s) => s.assignmentId));

  const form = useForm<SForm>({
    resolver: zodResolver(schema),
    defaultValues: { fileUrl: "" },
  });

  function onSubmit(data: SForm) {
    if (!submitting) return;
    createSubmission.mutate(
      { data: { assignmentId: submitting, fileUrl: data.fileUrl } },
      {
        onSuccess: () => {
          toast({ title: "Assignment submitted" });
          setSubmitting(null);
          form.reset();
          qc.invalidateQueries({ queryKey: getListSubmissionsQueryKey() });
        },
        onError: () => toast({ title: "Error submitting", variant: "destructive" }),
      }
    );
  }

  const isPastDue = (dueDate: string) => new Date(dueDate) < new Date();

  const filtered = (assignments ?? []).filter((a) => {
    const isSubmitted = submittedIds.has(a.id);
    const pastDue = isPastDue(a.dueDate);
    if (filter === "submitted") return isSubmitted;
    if (filter === "pending") return !isSubmitted && !pastDue;
    if (filter === "overdue") return !isSubmitted && pastDue;
    return true;
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Assignments"
          description="Track deadlines, submit your work online, and review lecturer feedback"
          badge={`${(assignments ?? []).length} Total`}
        />

        {/* Filter Tabs */}
        <div className="inline-flex flex-wrap rounded-xl border border-border bg-card p-1">
          {(
            [
              { id: "all", label: "All" },
              { id: "pending", label: "Pending" },
              { id: "submitted", label: "Submitted" },
              { id: "overdue", label: "Past Due" },
            ] as { id: StatusFilter; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                filter === t.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
              Loading assignments...
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No assignments here"
              description={
                (assignments ?? []).length === 0
                  ? "Enroll in courses to view upcoming assignments."
                  : "No assignments match the selected status filter."
              }
            />
          ) : (
            filtered.map((a) => {
              const isSubmitted = submittedIds.has(a.id);
              const pastDue = isPastDue(a.dueDate);
              const submission = (submissions ?? []).find((s) => s.assignmentId === a.id);
              return (
                <div
                  key={a.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/25 hover:shadow-sm"
                  data-testid={`card-assignment-${a.id}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <ClipboardList className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display text-base font-bold text-foreground">
                            {a.title}
                          </h3>
                          {isSubmitted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-semibold">
                              <CheckCircle className="h-3 w-3" /> Submitted
                            </span>
                          )}
                          {submission?.grade && (
                            <span className="inline-flex items-center rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 px-2.5 py-0.5 font-mono text-xs font-semibold">
                              Grade: {submission.grade}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                          {a.description}
                        </p>
                        <div className="flex items-center gap-2.5 mt-3 flex-wrap">
                          <span className="rounded-lg bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                            {a.courseName}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
                              pastDue
                                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                                : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            }`}
                          >
                            <Calendar className="h-3 w-3" />
                            Due: {new Date(a.dueDate).toLocaleDateString()}
                            {pastDue && !isSubmitted && " (Past due)"}
                          </span>
                        </div>
                        {submission?.feedback && (
                          <div className="mt-3 flex items-start gap-2 rounded-xl border border-border bg-muted/50 p-3 text-xs text-foreground">
                            <MessageSquare className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold">Lecturer Feedback:</span>{" "}
                              {submission.feedback}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {!isSubmitted && (
                      <Button
                        size="sm"
                        onClick={() => setSubmitting(a.id)}
                        disabled={pastDue}
                        className="rounded-xl shrink-0"
                        data-testid={`button-submit-${a.id}`}
                      >
                        <Upload className="h-3.5 w-3.5 mr-1.5" /> Submit
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <Dialog open={submitting !== null} onOpenChange={() => setSubmitting(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Submit Assignment</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="fileUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>File URL</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://drive.google.com/..."
                        className="rounded-xl"
                        data-testid="input-file-url"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                    <p className="text-xs text-muted-foreground">
                      Paste a link to your Google Drive, Dropbox, or any accessible file.
                    </p>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitting(null)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createSubmission.isPending}
                  className="rounded-xl"
                  data-testid="button-confirm-submit"
                >
                  {createSubmission.isPending ? "Submitting..." : "Submit Assignment"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
