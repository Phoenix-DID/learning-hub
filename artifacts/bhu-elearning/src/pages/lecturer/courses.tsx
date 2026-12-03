import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useGetMyCourses,
  useCreateCourse,
  useGetCourseStudents,
  getGetMyCoursesQueryKey,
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
import { BookOpen, Plus, Users } from "lucide-react";

const schema = z.object({
  title: z.string().min(2),
  code: z.string().min(2),
  description: z.string().min(5),
});
type CForm = z.infer<typeof schema>;

function StudentsModal({
  courseId,
  courseName,
  open,
  onClose,
}: {
  courseId: number;
  courseName: string;
  open: boolean;
  onClose: () => void;
}) {
  const { data: students, isLoading } = useGetCourseStudents(courseId, {
    query: { enabled: open, queryKey: [] },
  });
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display">Enrolled Students — {courseName}</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Loading roster...</p>
        ) : (students ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No students enrolled yet.</p>
        ) : (
          <ul className="divide-y divide-border max-h-72 overflow-y-auto">
            {(students ?? []).map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-display text-xs font-bold">
                  {s.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{s.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{s.email}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}

const bannerAccents = [
  "from-emerald-600 to-teal-700",
  "from-sky-600 to-indigo-700",
  "from-amber-600 to-orange-700",
  "from-violet-600 to-purple-700",
];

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
    createCourse.mutate(
      { data },
      {
        onSuccess: () => {
          toast({ title: "Course created" });
          setOpen(false);
          form.reset();
          qc.invalidateQueries({ queryKey: getGetMyCoursesQueryKey() });
        },
        onError: () =>
          toast({ title: "Error", description: "Could not create course.", variant: "destructive" }),
      }
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="My Courses"
          description="Create courses and inspect your enrolled student rosters"
          badge={`${(courses ?? []).length} Courses`}
          actions={
            <Button onClick={() => setOpen(true)} className="rounded-xl" data-testid="button-create-course">
              <Plus className="h-4 w-4 mr-2" /> New Course
            </Button>
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-2xl border bg-card h-44 animate-pulse" />
            ))}
          </div>
        ) : (courses ?? []).length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses created yet"
            description="Create your first course to start uploading lecture materials and assignments."
            action={
              <Button onClick={() => setOpen(true)} className="rounded-xl">
                <Plus className="h-4 w-4 mr-2" /> Create First Course
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(courses ?? []).map((course, idx) => (
              <div
                key={course.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                data-testid={`card-course-${course.id}`}
              >
                <div className={`h-2 w-full bg-gradient-to-r ${bannerAccents[idx % bannerAccents.length]}`} />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="inline-flex items-center rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                        {course.code}
                      </span>
                      <button
                        onClick={() => setStudentModal({ courseId: course.id, courseName: course.title })}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors cursor-pointer"
                        data-testid={`button-view-students-${course.id}`}
                      >
                        <Users className="h-3.5 w-3.5" /> {course.enrollmentCount ?? 0} students
                      </button>
                    </div>
                    <h3 className="font-display text-base font-bold text-foreground">{course.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Create New Course</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Introduction to Computer Science"
                        className="rounded-xl"
                        data-testid="input-title"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. CSC101" className="rounded-xl font-mono" data-testid="input-code" {...field} />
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
                        placeholder="Course description..."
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
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={createCourse.isPending} className="rounded-xl" data-testid="button-submit">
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
