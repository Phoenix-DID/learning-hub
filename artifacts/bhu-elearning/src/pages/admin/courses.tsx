import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { useListCourses, getListCoursesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CsvImportDialog } from "@/components/shared/CsvImportDialog";
import { apiFetch } from "@/lib/apiFetch";
import { BookOpen, Users, Search, UserCheck, Upload } from "lucide-react";

const bannerAccents = [
  "from-emerald-600 to-teal-700",
  "from-sky-600 to-indigo-700",
  "from-amber-600 to-orange-700",
  "from-violet-600 to-purple-700",
];

export default function AdminCourses() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: courses, isLoading } = useListCourses();
  const [search, setSearch] = useState("");
  const [csvOpen, setCsvOpen] = useState(false);

  const filtered = (courses ?? []).filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      (c.lecturerName ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="All Courses"
          description="Monitor every course offered across the university"
          badge={`${(courses ?? []).length} Courses`}
          actions={
            <Button variant="outline" onClick={() => setCsvOpen(true)} className="rounded-xl">
              <Upload className="h-4 w-4 mr-2" /> Import CSV
            </Button>
          }
        />

        <div className="relative max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses by title, code, or lecturer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-xl bg-card"
          />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-2xl border bg-card h-44 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses available"
            description="Courses created by lecturers will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((course, idx) => (
              <div
                key={course.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                data-testid={`card-course-${course.id}`}
              >
                <div className={`h-2 w-full bg-gradient-to-r ${bannerAccents[idx % bannerAccents.length]}`} />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <span className="inline-flex items-center rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                        {course.code}
                      </span>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        <span>{course.enrollmentCount ?? 0} students</span>
                      </div>
                    </div>
                    <h3 className="font-display text-base font-bold text-foreground mb-1">
                      {course.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border/70 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UserCheck className="h-3.5 w-3.5 text-primary/80" />
                    <span>
                      Lecturer:{" "}
                      <span className="font-semibold text-foreground">
                        {course.lecturerName ?? "Unassigned"}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CsvImportDialog
        open={csvOpen}
        onOpenChange={setCsvOpen}
        title="Bulk Import Courses (CSV)"
        description="Upload a CSV with columns: code, title, description, and optional lecturerEmail."
        sampleCsv={"code,title,description,lecturerEmail\nCS301,Operating Systems,Processes threads and memory management,dr.smith@bhu.edu\nCSC204,Discrete Mathematics,Logic sets and graph theory,dr.jones@bhu.edu"}
        onImport={async (rows) => {
          const res = await apiFetch<{ created: number; skipped: number; errors: string[] }>("/courses/bulk", {
            method: "POST",
            body: JSON.stringify({ courses: rows }),
          });
          toast({
            title: "Courses imported",
            description: `Created ${res.created}, skipped ${res.skipped}${res.errors.length ? `, ${res.errors.length} error(s)` : ""}.`,
          });
          qc.invalidateQueries({ queryKey: getListCoursesQueryKey() });
        }}
      />
    </AppLayout>
  );
}
