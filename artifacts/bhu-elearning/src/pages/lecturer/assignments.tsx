import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useListAssignments, useCreateAssignment, useDeleteAssignment, useGetMyCourses, getListAssignmentsQueryKey } from "@workspace/api-client-react";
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

  function invalidate() { qc.invalidateQueries({ queryKey: getListAssignmentsQueryKey() }); }

  function onCreate(data: AForm) {
    createAssignment.mutate({ data: { courseId: parseInt(data.courseId), title: data.title, description: data.description, dueDate: data.dueDate } }, {
      onSuccess: () => { toast({ title: "Assignment created" }); setOpen(false); form.reset(); invalidate(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  function onDelete(id: number) {
    if (!confirm("Delete this assignment?")) return;
    deleteAssignment.mutate({ id }, { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); } });
  }

  const isPastDue = (dueDate: string) => new Date(dueDate) < new Date();

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Assignments</h1>
            <p className="text-sm text-muted-foreground mt-1">{(assignments ?? []).length} assignments created</p>
          </div>
          <Button onClick={() => setOpen(true)} data-testid="button-create-assignment">
            <Plus className="h-4 w-4 mr-2" /> New Assignment
          </Button>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="rounded-xl border bg-white p-8 text-center text-muted-foreground">Loading...</div>
          ) : (assignments ?? []).length === 0 ? (
            <div className="rounded-xl border bg-white p-12 text-center">
              <ClipboardList className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No assignments yet.</p>
            </div>
          ) : (
            (assignments ?? []).map(a => (
              <div key={a.id} className="rounded-xl border bg-white p-5 shadow-sm flex items-start justify-between gap-4" data-testid={`card-assignment-${a.id}`}>
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <ClipboardList className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <h3 className="font-semibold">{a.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{a.courseName}</span>
                      <span className={`flex items-center gap-1 text-xs ${isPastDue(a.dueDate) ? "text-red-500" : "text-green-600"}`}>
                        <Calendar className="h-3 w-3" /> Due: {new Date(a.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <button onClick={() => onDelete(a.id)} className="text-red-400 hover:text-red-600 shrink-0" data-testid={`button-delete-${a.id}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Assignment</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField control={form.control} name="courseId" render={({ field }) => (
                <FormItem><FormLabel>Course</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger data-testid="select-course"><SelectValue placeholder="Select course" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {(courses ?? []).map(c => <SelectItem key={c.id} value={String(c.id)}>{c.title}</SelectItem>)}
                    </SelectContent>
                  </Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="Assignment title" data-testid="input-title" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Assignment instructions..." rows={3} data-testid="input-description" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="dueDate" render={({ field }) => (
                <FormItem><FormLabel>Due Date</FormLabel><FormControl><Input type="datetime-local" data-testid="input-due-date" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createAssignment.isPending} data-testid="button-submit">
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
