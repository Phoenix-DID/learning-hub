import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useListCourses,
  useGetMyCourses,
  useEnroll,
  useUnenroll,
  getGetMyCoursesQueryKey,
  getListCoursesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BookOpen, Users, Check, Plus, Search, UserCheck, ArrowRight } from "lucide-react";

type CourseFilter = "all" | "enrolled" | "available";

const bannerAccents = [
  "from-emerald-600 to-teal-700",
  "from-sky-600 to-indigo-700",
  "from-amber-600 to-orange-700",
  "from-violet-600 to-purple-700",
];

export default function StudentCourses() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: allCourses, isLoading } = useListCourses();
  const { data: myCourses } = useGetMyCourses();
  const enroll = useEnroll();
  const unenroll = useUnenroll();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CourseFilter>("all");

  const enrolledIds = new Set((myCourses ?? []).map((c) => c.id));

  function onEnroll(courseId: number) {
    enroll.mutate(
      { data: { courseId } },
      {
        onSuccess: () => {
          toast({ title: "Enrolled successfully" });
          qc.invalidateQueries({ queryKey: getGetMyCoursesQueryKey() });
          qc.invalidateQueries({ queryKey: getListCoursesQueryKey() });
        },
        onError: () => toast({ title: "Already enrolled or error", variant: "destructive" }),
      }
    );
  }

  function onUnenroll(courseId: number) {
    unenroll.mutate(
      { courseId },
      {
        onSuccess: () => {
          toast({ title: "Unenrolled" });
          qc.invalidateQueries({ queryKey: getGetMyCoursesQueryKey() });
          qc.invalidateQueries({ queryKey: getListCoursesQueryKey() });
        },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      }
    );
  }

  const filteredCourses = (allCourses ?? []).filter((course) => {
    const isEnrolled = enrolledIds.has(course.id);
    if (filter === "enrolled" && !isEnrolled) return false;
    if (filter === "available" && isEnrolled) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      course.title.toLowerCase().includes(q) ||
      course.code.toLowerCase().includes(q) ||
      (course.lecturerName ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Courses"
          description="Browse and enroll in available university courses"
          badge={`${enrolledIds.size} Enrolled`}
        />

        {/* Search & Filter Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title, code, or lecturer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-xl bg-card"
            />
          </div>

          <div className="inline-flex rounded-xl border border-border bg-card p-1 self-start">
            {(
              [
                { id: "all", label: `All (${(allCourses ?? []).length})` },
                { id: "enrolled", label: `Enrolled (${enrolledIds.size})` },
                {
                  id: "available",
                  label: `Available (${Math.max(0, (allCourses ?? []).length - enrolledIds.size)})`,
                },
              ] as { id: CourseFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  filter === tab.id
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-2xl border bg-card h-52 animate-pulse" />
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No matching courses"
            description={
              (allCourses ?? []).length === 0
                ? "No courses are available in the catalog yet."
                : "Try adjusting your search or filter criteria."
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCourses.map((course, idx) => {
              const isEnrolled = enrolledIds.has(course.id);
              const gradient = bannerAccents[idx % bannerAccents.length];
              return (
                <div
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                  data-testid={`card-course-${course.id}`}
                >
                  <div className={`h-2 w-full bg-gradient-to-r ${gradient}`} />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                          {course.code}
                        </span>
                        {isEnrolled && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-semibold">
                            <Check className="h-3 w-3" /> Enrolled
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-foreground line-clamp-1">
                        {course.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-border/70">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <UserCheck className="h-3.5 w-3.5 text-primary/80" />
                          <span className="truncate max-w-[150px]">
                            {course.lecturerName ?? "TBA"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Users className="h-3.5 w-3.5" />
                          <span>{course.enrollmentCount ?? 0}</span>
                        </div>
                      </div>

                      {isEnrolled && (
                        <Link href={`/student/course/${course.id}`} className="mb-2 flex items-center justify-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold hover:border-primary/40 hover:bg-primary/5 transition-colors">
                          Open course <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}

                      {isEnrolled ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onUnenroll(course.id)}
                          className="w-full rounded-xl text-destructive border-destructive/25 hover:bg-destructive/10 hover:text-destructive"
                          data-testid={`button-unenroll-${course.id}`}
                        >
                          Unenroll
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => onEnroll(course.id)}
                          disabled={enroll.isPending}
                          className="w-full rounded-xl"
                          data-testid={`button-enroll-${course.id}`}
                        >
                          <Plus className="h-3.5 w-3.5 mr-1.5" /> Enroll in Course
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
