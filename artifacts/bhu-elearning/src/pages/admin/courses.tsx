import AppLayout from "@/components/layout/AppLayout";
import { useListCourses } from "@workspace/api-client-react";
import { BookOpen, Users } from "lucide-react";

export default function AdminCourses() {
  const { data: courses, isLoading } = useListCourses();

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">All Courses</h1>
          <p className="text-sm text-muted-foreground mt-1">{(courses ?? []).length} courses in the system</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="rounded-xl border bg-white h-36 animate-pulse" />)}
          </div>
        ) : (courses ?? []).length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No courses available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(courses ?? []).map(course => (
              <div key={course.id} className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-shadow" data-testid={`card-course-${course.id}`}>
                <div className="flex items-start justify-between mb-3">
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {course.code}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="h-3.5 w-3.5" />
                    <span>{course.enrollmentCount ?? 0} students</span>
                  </div>
                </div>
                <h3 className="font-semibold text-foreground mb-1">{course.title}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">{course.description}</p>
                <p className="text-xs text-muted-foreground mt-3 pt-3 border-t">
                  Lecturer: <span className="font-medium">{course.lecturerName ?? "Unassigned"}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
