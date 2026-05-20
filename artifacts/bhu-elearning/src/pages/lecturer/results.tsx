import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useListResults, useCreateResult, useUpdateResult, useGetMyCourses, useGetCourseStudents, getListResultsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Award, Plus } from "lucide-react";

const schema = z.object({
  courseId: z.string().min(1),
  studentId: z.string().min(1),
  score: z.string().min(1),
  grade: z.string().min(1),
});
type RForm = z.infer<typeof schema>;

export default function LecturerResults() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: results, isLoading } = useListResults({});
  const { data: courses } = useGetMyCourses();
  const createResult = useCreateResult();
  const [open, setOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const { data: students } = useGetCourseStudents(selectedCourseId ?? 0, {
    query: { enabled: !!selectedCourseId, queryKey: [] }
  });

  const form = useForm<RForm>({
    resolver: zodResolver(schema),
    defaultValues: { courseId: "", studentId: "", score: "", grade: "" },
  });

  function invalidate() { qc.invalidateQueries({ queryKey: getListResultsQueryKey() }); }

  function onCreate(data: RForm) {
    createResult.mutate({ data: { courseId: parseInt(data.courseId), studentId: parseInt(data.studentId), score: parseFloat(data.score), grade: data.grade } }, {
      onSuccess: () => { toast({ title: "Result entered" }); setOpen(false); form.reset(); invalidate(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  const gradeColor: Record<string, string> = { A: "text-green-600", B: "text-blue-600", C: "text-yellow-600", D: "text-orange-600", F: "text-red-600" };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Results</h1>
            <p className="text-sm text-muted-foreground mt-1">Enter and manage student results</p>
          </div>
          <Button onClick={() => setOpen(true)} data-testid="button-enter-result">
            <Plus className="h-4 w-4 mr-2" /> Enter Result
          </Button>
        </div>

        <div className="rounded-xl border bg-white shadow-sm overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading results...</div>
          ) : (results ?? []).length === 0 ? (
            <div className="p-12 text-center">
              <Award className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No results entered yet.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Student</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Course</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Code</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Score</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(results ?? []).map(r => (
                  <tr key={r.id} className="hover:bg-gray-50" data-testid={`row-result-${r.id}`}>
                    <td className="px-4 py-3 font-medium">{r.studentName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.courseName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.courseCode}</td>
                    <td className="px-4 py-3">{r.score}</td>
                    <td className="px-4 py-3 font-bold">
                      <span className={gradeColor[r.grade] ?? "text-foreground"}>{r.grade}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Enter Student Result</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField control={form.control} name="courseId" render={({ field }) => (
                <FormItem><FormLabel>Course</FormLabel>
                  <Select onValueChange={(v) => { field.onChange(v); setSelectedCourseId(parseInt(v)); }} value={field.value}>
                    <FormControl><SelectTrigger data-testid="select-course"><SelectValue placeholder="Select course" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {(courses ?? []).map(c => <SelectItem key={c.id} value={String(c.id)}>{c.title}</SelectItem>)}
                    </SelectContent>
                  </Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="studentId" render={({ field }) => (
                <FormItem><FormLabel>Student</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={!selectedCourseId}>
                    <FormControl><SelectTrigger data-testid="select-student"><SelectValue placeholder="Select student" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {(students ?? []).map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="score" render={({ field }) => (
                <FormItem><FormLabel>Score</FormLabel><FormControl><Input type="number" placeholder="e.g. 85" min="0" max="100" data-testid="input-score" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="grade" render={({ field }) => (
                <FormItem><FormLabel>Grade</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger data-testid="select-grade"><SelectValue placeholder="Select grade" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                      <SelectItem value="D">D</SelectItem>
                      <SelectItem value="F">F</SelectItem>
                    </SelectContent>
                  </Select><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createResult.isPending} data-testid="button-submit">
                  {createResult.isPending ? "Saving..." : "Save Result"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
