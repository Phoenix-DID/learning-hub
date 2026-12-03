import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useListResults,
  useCreateResult,
  useGetMyCourses,
  useGetCourseStudents,
  getListResultsQueryKey,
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Award, Plus } from "lucide-react";

const schema = z.object({
  courseId: z.string().min(1),
  studentId: z.string().min(1),
  score: z.string().min(1),
  grade: z.string().min(1),
});
type RForm = z.infer<typeof schema>;

const gradeBadge: Record<string, string> = {
  A: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  B: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  C: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  D: "bg-orange-500/12 text-orange-700 dark:text-orange-300",
  F: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
};

export default function LecturerResults() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: results, isLoading } = useListResults({});
  const { data: courses } = useGetMyCourses();
  const createResult = useCreateResult();
  const [open, setOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const { data: students } = useGetCourseStudents(selectedCourseId ?? 0, {
    query: { enabled: !!selectedCourseId, queryKey: [] },
  });

  const form = useForm<RForm>({
    resolver: zodResolver(schema),
    defaultValues: { courseId: "", studentId: "", score: "", grade: "" },
  });

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListResultsQueryKey() });
  }

  function onCreate(data: RForm) {
    createResult.mutate(
      {
        data: {
          courseId: parseInt(data.courseId),
          studentId: parseInt(data.studentId),
          score: parseFloat(data.score),
          grade: data.grade,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Result entered" });
          setOpen(false);
          form.reset();
          invalidate();
        },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      }
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Results"
          description="Record and review final course scores and letter grades"
          badge={`${(results ?? []).length} Records`}
          actions={
            <Button onClick={() => setOpen(true)} className="rounded-xl" data-testid="button-enter-result">
              <Plus className="h-4 w-4 mr-2" /> Enter Result
            </Button>
          }
        />

        <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Loading results...</div>
          ) : (results ?? []).length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Award}
                title="No results entered yet"
                description="Enter assessment scores and letter grades for enrolled students."
                action={
                  <Button onClick={() => setOpen(true)} className="rounded-xl">
                    <Plus className="h-4 w-4 mr-2" /> Enter Result
                  </Button>
                }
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
                      Course
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Code
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Score
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Grade
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(results ?? []).map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-muted/30 transition-colors"
                      data-testid={`row-result-${r.id}`}
                    >
                      <td className="px-5 py-3.5 font-semibold text-foreground">{r.studentName}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{r.courseName}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                        {r.courseCode}
                      </td>
                      <td className="px-5 py-3.5 font-mono font-semibold text-foreground">{r.score}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-lg px-2.5 py-0.5 font-display text-xs font-bold ${
                            gradeBadge[r.grade] ?? "bg-muted text-foreground"
                          }`}
                        >
                          {r.grade}
                        </span>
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
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Enter Student Result</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course</FormLabel>
                    <Select
                      onValueChange={(v) => {
                        field.onChange(v);
                        setSelectedCourseId(parseInt(v));
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="rounded-xl" data-testid="select-course">
                          <SelectValue placeholder="Select course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(courses ?? []).map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>
                            {c.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="studentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedCourseId}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl" data-testid="select-student">
                          <SelectValue placeholder="Select student" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(students ?? []).map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Score</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g. 85"
                        min="0"
                        max="100"
                        className="rounded-xl"
                        data-testid="input-score"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="grade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grade</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl" data-testid="select-grade">
                          <SelectValue placeholder="Select grade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="A">A</SelectItem>
                        <SelectItem value="B">B</SelectItem>
                        <SelectItem value="C">C</SelectItem>
                        <SelectItem value="D">D</SelectItem>
                        <SelectItem value="F">F</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={createResult.isPending} className="rounded-xl" data-testid="button-submit">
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
