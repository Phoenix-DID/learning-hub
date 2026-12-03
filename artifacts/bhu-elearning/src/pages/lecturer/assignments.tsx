import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useListAssignments,
  useCreateAssignment,
  useDeleteAssignment,
  useGetMyCourses,
  getListAssignmentsQueryKey,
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClipboardList, Plus, Trash2, Calendar } from "lucide-react";

const schema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  dueDate: z.string().min(1),
});
type AForm = z.infer<typeof schema>;

export default function LecturerAssignments() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: assignments, isLoading } = useListAssignments({});
  const { data: courses } = useGetMyCourses();
  const createAssignment = useCreateAssignment();
  const deleteAssignment = useDeleteAssignment();
  const [open, setOpen] = useState(false);

  const form = useForm<AForm>({
    resolver: zodResolver(schema),
    defaultValues: { courseId: "", title: "", description: "", dueDate: "" },
  });

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListAssignmentsQueryKey() });
  }

  function onCreate(data: AForm) {
    createAssignment.mutate(
      {
        data: {
          courseId: parseInt(data.courseId),
          title: data.title,
          description: data.description,
          dueDate: data.dueDate,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Assignment created" });
          setOpen(false);
          form.reset();
          invalidate();
        },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      }
    );
  }

  function onDelete(id: number) {
    if (!confirm("Delete this assignment?")) return;
    deleteAssignment.mutate({ id }, { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); } });
  }

  const isPastDue = (dueDate: string) => new Date(dueDate) < new Date();

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Assignments"
          description="Publish coursework briefs and manage submission deadlines"
          badge={`${(assignments ?? []).length} Created`}
          actions={
            <Button onClick={() => setOpen(true)} className="rounded-xl" data-testid="button-create-assignment">
              <Plus className="h-4 w-4 mr-2" /> New Assignment
            </Button>
          }
        />

        <div className="space-y-3">
          {isLoading ? (
            <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">Loading...</div>
          ) : (assignments ?? []).length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No assignments yet"
              description="Create an assignment for one of your courses to start receiving student submissions."
              action={
                <Button onClick={() => setOpen(true)} className="rounded-xl">
                  <Plus className="h-4 w-4 mr-2" /> Create Assignment
                </Button>
              }
            />
          ) : (
            (assignments ?? []).map((a) => {
              const pastDue = isPastDue(a.dueDate);
              return (
                <div
                  key={a.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-start justify-between gap-4 hover:border-primary/25 transition-colors"
                  data-testid={`card-assignment-${a.id}`}
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <ClipboardList className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold text-foreground">{a.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.description}</p>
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
                          <Calendar className="h-3 w-3" /> Due: {new Date(a.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onDelete(a.id)}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0 transition-colors cursor-pointer"
                    data-testid={`button-delete-${a.id}`}
                    aria-label="Delete assignment"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Create Assignment</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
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
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Assignment title" className="rounded-xl" data-testid="input-title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Assignment instructions..."
                        rows={3}
                        className="rounded-xl"
                        data-testid="input-description"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" className="rounded-xl" data-testid="input-due-date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={createAssignment.isPending} className="rounded-xl" data-testid="button-submit">
                  {createAssignment.isPending ? "Creating..." : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
