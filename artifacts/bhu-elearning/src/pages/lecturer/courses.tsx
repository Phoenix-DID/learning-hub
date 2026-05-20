import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useGetMyCourses, useCreateCourse, useGetCourseStudents, getGetMyCoursesQueryKey } from "@workspace/api-client-react";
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
import { BookOpen, Plus, Users } from "lucide-react";

const schema = z.object({
  title: z.string().min(2),
  code: z.string().min(2),
  description: z.string().min(5),
});
type CForm = z.infer<typeof schema>;

function StudentsModal({ courseId, courseName, open, onClose }: { courseId: number; courseName: string; open: boolean; onClose: () => void }) {
  const { data: students, isLoading } = useGetCourseStudents(courseId, { query: { enabled: open, queryKey: [] } });
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>Students — {courseName}</DialogTitle></DialogHeader>
        {isLoading ? <p className="text-sm text-muted-foreground py-4">Loading...</p> :
          (students ?? []).length === 0 ? <p className="text-sm text-muted-foreground py-4">No students enrolled.</p> :
            <ul className="space-y-2 max-h-64 overflow-y-auto">
              {(students ?? []).map(s => (
                <li key={s.id} className="flex items-center gap-3 py-2 border-b last:border-0">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                    {s.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.email}</p>
                  </div>
                </li>
              ))}
            </ul>
        }
      </DialogContent>
    </Dialog>
  );
}

export default function LecturerCourses() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: courses, isLoading } = useGetMyCourses();
  const createCourse = useCreateCourse();
  const [open, setOpen] = useState(false);
  const [studentModal, setStudentModal] = useState<{ courseId: number; courseName: string } | null>(null);

  const form = useForm<CForm>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", code: "", description: "" },
  });

  function onCreate(data: CForm) {
    createCourse.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Course created" });
        setOpen(false);
        form.reset();
        qc.invalidateQueries({ queryKey: getGetMyCoursesQueryKey() });
      },
      onError: () => toast({ title: "Error", description: "Could not create course.", variant: "destructive" }),
    });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Courses</h1>
            <p className="text-sm text-muted-foreground mt-1">{(courses ?? []).length} courses</p>
          </div>
          <Button onClick={() => setOpen(true)} data-testid="button-create-course">
            <Plus className="h-4 w-4 mr-2" /> New Course
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(2)].map((_, i) => <div key={i} className="rounded-xl border bg-white h-36 animate-pulse" />)}
          </div>
        ) : (courses ?? []).length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No courses yet. Create your first course.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(courses ?? []).map(course => (
              <div key={course.id} className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-shadow" data-testid={`card-course-${course.id}`}>
                <div className="flex items-start justify-between mb-3">
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">{course.code}</span>
                  <button
                    onClick={() => setStudentModal({ courseId: course.id, courseName: course.title })}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                    data-testid={`button-view-students-${course.id}`}
                  >
                    <Users className="h-3.5 w-3.5" /> {course.enrollmentCount ?? 0} students
                  </button>
                </div>
                <h3 className="font-semibold">{course.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{course.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create New Course</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Course Title</FormLabel><FormControl><Input placeholder="e.g. Introduction to Computer Science" data-testid="input-title" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="code" render={({ field }) => (
                <FormItem><FormLabel>Course Code</FormLabel><FormControl><Input placeholder="e.g. CSC101" data-testid="input-code" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Course description..." rows={3} data-testid="input-description" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createCourse.isPending} data-testid="button-submit">
                  {createCourse.isPending ? "Creating..." : "Create Course"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {studentModal && (
        <StudentsModal
          courseId={studentModal.courseId}
          courseName={studentModal.courseName}
          open={true}
          onClose={() => setStudentModal(null)}
        />
      )}
    </AppLayout>
  );
}
