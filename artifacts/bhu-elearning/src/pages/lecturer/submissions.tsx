import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useListSubmissions, useGradeSubmission, getListSubmissionsQueryKey } from "@workspace/api-client-react";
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
import { FileText, Award } from "lucide-react";

const schema = z.object({
  grade: z.string().min(1),
  feedback: z.string().optional(),
});
type GForm = z.infer<typeof schema>;

export default function LecturerSubmissions() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: submissions, isLoading } = useListSubmissions({});
  const gradeSubmission = useGradeSubmission();
  const [grading, setGrading] = useState<number | null>(null);

  const form = useForm<GForm>({
    resolver: zodResolver(schema),
    defaultValues: { grade: "", feedback: "" },
  });

  function onGrade(data: GForm) {
    if (!grading) return;
    gradeSubmission.mutate({ id: grading, data: { grade: data.grade, feedback: data.feedback ?? "" } }, {
      onSuccess: () => {
        toast({ title: "Submission graded" });
        setGrading(null);
        form.reset();
        qc.invalidateQueries({ queryKey: getListSubmissionsQueryKey() });
      },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Submissions</h1>
          <p className="text-sm text-muted-foreground mt-1">Review and grade student submissions</p>
        </div>

        <div className="rounded-xl border bg-white shadow-sm">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading submissions...</div>
          ) : (submissions ?? []).length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No submissions yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Student</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Assignment</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Course</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Submitted</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Grade</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(submissions ?? []).map(s => (
                    <tr key={s.id} className="hover:bg-gray-50" data-testid={`row-submission-${s.id}`}>
                      <td className="px-4 py-3 font-medium">{s.studentName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{s.assignmentTitle}</td>
                      <td className="px-4 py-3 text-muted-foreground">{s.courseName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(s.submittedAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        {s.grade ? (
                          <span className="inline-flex items-center rounded-full bg-green-100 text-green-800 px-2.5 py-0.5 text-xs font-medium">{s.grade}</span>
                        ) : (
                          <span className="text-xs text-orange-500">Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <a href={s.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">View File</a>
                          <button
                            onClick={() => { setGrading(s.id); form.reset({ grade: s.grade ?? "", feedback: s.feedback ?? "" }); }}
                            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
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
        <DialogContent>
          <DialogHeader><DialogTitle>Grade Submission</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onGrade)} className="space-y-4">
              <FormField control={form.control} name="grade" render={({ field }) => (
                <FormItem><FormLabel>Grade</FormLabel><FormControl><Input placeholder="e.g. A, B+, 85/100" data-testid="input-grade" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="feedback" render={({ field }) => (
                <FormItem><FormLabel>Feedback (optional)</FormLabel><FormControl><Textarea placeholder="Feedback for student..." rows={3} data-testid="input-feedback" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setGrading(null)}>Cancel</Button>
                <Button type="submit" disabled={gradeSubmission.isPending} data-testid="button-submit-grade">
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
