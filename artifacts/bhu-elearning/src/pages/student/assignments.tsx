import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useListAssignments, useListSubmissions, useCreateSubmission, getListSubmissionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ClipboardList, Calendar, Upload, CheckCircle } from "lucide-react";

const schema = z.object({
  fileUrl: z.string().url("Enter a valid URL"),
});
type SForm = z.infer<typeof schema>;

export default function StudentAssignments() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: assignments, isLoading } = useListAssignments({});
  const { data: submissions } = useListSubmissions({});
  const createSubmission = useCreateSubmission();
  const [submitting, setSubmitting] = useState<number | null>(null);

  const submittedIds = new Set((submissions ?? []).map(s => s.assignmentId));

  const form = useForm<SForm>({
    resolver: zodResolver(schema),
    defaultValues: { fileUrl: "" },
  });

  function onSubmit(data: SForm) {
    if (!submitting) return;
    createSubmission.mutate({ data: { assignmentId: submitting, fileUrl: data.fileUrl } }, {
      onSuccess: () => {
        toast({ title: "Assignment submitted" });
        setSubmitting(null);
        form.reset();
        qc.invalidateQueries({ queryKey: getListSubmissionsQueryKey() });
      },
      onError: () => toast({ title: "Error submitting", variant: "destructive" }),
    });
  }

  const isPastDue = (dueDate: string) => new Date(dueDate) < new Date();

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Assignments</h1>
          <p className="text-sm text-muted-foreground mt-1">View and submit your assignments</p>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="rounded-xl border bg-white p-8 text-center text-muted-foreground">Loading assignments...</div>
          ) : (assignments ?? []).length === 0 ? (
            <div className="rounded-xl border bg-white p-12 text-center">
              <ClipboardList className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No assignments yet. Enroll in courses to see assignments.</p>
            </div>
          ) : (
            (assignments ?? []).map(a => {
              const isSubmitted = submittedIds.has(a.id);
              const pastDue = isPastDue(a.dueDate);
              const submission = (submissions ?? []).find(s => s.assignmentId === a.id);
              return (
                <div key={a.id} className="rounded-xl border bg-white p-5 shadow-sm" data-testid={`card-assignment-${a.id}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <ClipboardList className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold">{a.title}</h3>
                          {isSubmitted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 text-green-700 px-2 py-0.5 text-xs font-medium">
                              <CheckCircle className="h-3 w-3" /> Submitted
                            </span>
                          )}
                          {submission?.grade && (
                            <span className="inline-flex items-center rounded-full bg-blue-100 text-blue-700 px-2 py-0.5 text-xs font-medium">
                              Grade: {submission.grade}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{a.description}</p>
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{a.courseName}</span>
                          <span className={`flex items-center gap-1 text-xs ${pastDue ? "text-red-500" : "text-green-600"}`}>
                            <Calendar className="h-3 w-3" /> Due: {new Date(a.dueDate).toLocaleDateString()}
                            {pastDue && " (Past due)"}
                          </span>
                        </div>
                        {submission?.feedback && (
                          <p className="text-xs text-muted-foreground mt-2 bg-muted p-2 rounded italic">
                            Feedback: {submission.feedback}
                          </p>
                        )}
                      </div>
                    </div>
                    {!isSubmitted && (
                      <Button size="sm" onClick={() => setSubmitting(a.id)} disabled={pastDue} data-testid={`button-submit-${a.id}`}>
                        <Upload className="h-3.5 w-3.5 mr-1" /> Submit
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
        <DialogContent>
          <DialogHeader><DialogTitle>Submit Assignment</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="fileUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>File URL</FormLabel>
                  <FormControl><Input placeholder="https://drive.google.com/..." data-testid="input-file-url" {...field} /></FormControl>
                  <FormMessage />
                  <p className="text-xs text-muted-foreground">Paste a link to your Google Drive, Dropbox, or any accessible file.</p>
                </FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setSubmitting(null)}>Cancel</Button>
                <Button type="submit" disabled={createSubmission.isPending} data-testid="button-confirm-submit">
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
