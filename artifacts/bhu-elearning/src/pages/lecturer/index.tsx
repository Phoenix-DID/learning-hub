import { Link } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { StatCard } from "@/components/shared/StatCard";
import { useAuth } from "@/hooks/useAuth";
import {
  useGetLecturerStats,
  useListAnnouncements,
  useGetMyCourses,
  useListSubmissions,
} from "@workspace/api-client-react";
import {
  BookOpen,
  Users,
  FileText,
  Upload,
  Bell,
  ArrowRight,
  Sparkles,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LecturerDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useGetLecturerStats();
  const { data: announcements } = useListAnnouncements({});
  const { data: myCourses } = useGetMyCourses();
  const { data: submissions } = useListSubmissions({});

  const pendingReview = (submissions ?? []).filter((s) => !s.grade).slice(0, 4);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Welcome Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-[#0e3e22] via-[#175b33] to-[#1f7542] p-6 text-white shadow-lg">
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-emerald-100">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Faculty Teaching Workspace
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome, {user?.name ?? "Lecturer"}
              </h1>
              <p className="mt-1 text-sm text-emerald-100/80">
                Manage your courses, publish lecture materials, and grade student submissions.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/lecturer/courses">
                <Button
                  size="sm"
                  className="rounded-xl bg-white text-[#144d2b] hover:bg-emerald-50 font-semibold shadow-sm"
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" /> Manage Courses
                </Button>
              </Link>
              <Link href="/lecturer/submissions">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  Review Submissions
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl border bg-card h-28 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="My Courses"
              value={stats?.myCourses ?? 0}
              icon={BookOpen}
              tone="emerald"
              subtitle="Courses taught"
            />
            <StatCard
              label="Total Students"
              value={stats?.totalStudents ?? 0}
              icon={Users}
              tone="sky"
              subtitle="Across your courses"
            />
            <StatCard
              label="Pending Submissions"
              value={stats?.pendingSubmissions ?? 0}
              icon={FileText}
              tone="amber"
              subtitle="Awaiting grade"
            />
            <StatCard
              label="Materials Uploaded"
              value={stats?.totalMaterials ?? 0}
              icon={Upload}
              tone="violet"
              subtitle="Shared resources"
            />
          </div>
        )}

        {/* Courses & Pending Grading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-foreground">My Courses</h2>
              <Link
                href="/lecturer/courses"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {!myCourses || myCourses.length === 0 ? (
              <p className="text-sm text-muted-foreground">No courses created yet.</p>
            ) : (
              <div className="space-y-2.5">
                {myCourses.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-background/60 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                          {c.code}
                        </span>
                        <p className="truncate text-sm font-semibold text-foreground">{c.title}</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground shrink-0 ml-2">
                      {c.enrollmentCount ?? 0} students
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-foreground">Submissions Needing Review</h2>
              <Link
                href="/lecturer/submissions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Gradebook <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {pendingReview.length === 0 ? (
              <p className="text-sm text-muted-foreground">All caught up — no pending submissions.</p>
            ) : (
              <div className="space-y-2.5">
                {pendingReview.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{s.studentName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {s.assignmentTitle} · {s.courseName}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Announcements */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-foreground">Recent Announcements</h2>
            <Link
              href="/lecturer/announcements"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Post / manage <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {!announcements || announcements.length === 0 ? (
            <p className="text-sm text-muted-foreground">No announcements.</p>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {announcements.slice(0, 4).map((a) => (
                <li
                  key={a.id}
                  className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/50 p-3.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {a.courseName ?? "General"} · {new Date(a.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
