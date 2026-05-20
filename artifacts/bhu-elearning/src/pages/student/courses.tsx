import AppLayout from "@/components/layout/AppLayout";
import { useListCourses, useGetMyCourses, useEnroll, useUnenroll, getGetMyCoursesQueryKey, getListCoursesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, Check, Plus } from "lucide-react";

export default function StudentCourses() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: allCourses, isLoading } = useListCourses();
  const { data: myCourses } = useGetMyCourses();
  const enroll = useEnroll();
  const unenroll = useUnenroll();

  const enrolledIds = new Set((myCourses ?? []).map(c => c.id));

  function onEnroll(courseId: number) {
    enroll.mutate({ data: { courseId } }, {
      onSuccess: () => {
        toast({ title: "Enrolled successfully" });
        qc.invalidateQueries({ queryKey: getGetMyCoursesQueryKey() });
        qc.invalidateQueries({ queryKey: getListCoursesQueryKey() });
      },
      onError: () => toast({ title: "Already enrolled or error", variant: "destructive" }),
    });
  }

  function onUnenroll(courseId: number) {
    unenroll.mutate({ courseId }, {
      onSuccess: () => {
        toast({ title: "Unenrolled" });
        qc.invalidateQueries({ queryKey: getGetMyCoursesQueryKey() });
        qc.invalidateQueries({ queryKey: getListCoursesQueryKey() });
      },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Courses</h1>
          <p className="text-sm text-muted-foreground mt-1">Browse and enroll in available courses</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="rounded-xl border bg-white h-40 animate-pulse" />)}
          </div>
        ) : (allCourses ?? []).length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No courses available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(allCourses ?? []).map(course => {
              const isEnrolled = enrolledIds.has(course.id);
              return (
                <div key={course.id} className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-shadow" data-testid={`card-course-${course.id}`}>
                  <div className="flex items-start justify-between mb-3">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">{course.code}</span>
                    {isEnrolled && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 text-green-700 px-2 py-0.5 text-xs font-medium">
                        <Check className="h-3 w-3" /> Enrolled
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold mb-1">{course.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{course.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      <span>{course.enrollmentCount ?? 0} students</span>
                    </div>
                    {isEnrolled ? (
                      <button
                        onClick={() => onUnenroll(course.id)}
                        className="text-xs text-red-500 hover:text-red-700"
                        data-testid={`button-unenroll-${course.id}`}
                      >
                        Unenroll
                      </button>
                    ) : (
                      <Button size="sm" onClick={() => onEnroll(course.id)} disabled={enroll.isPending} data-testid={`button-enroll-${course.id}`}>
                        <Plus className="h-3.5 w-3.5 mr-1" /> Enroll
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 pt-2 border-t">Lecturer: {course.lecturerName ?? "TBA"}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
