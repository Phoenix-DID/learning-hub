import { useEffect, useState } from "react";
import { Link } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { StatCard } from "@/components/shared/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch } from "@/lib/apiFetch";
import {
  useGetStudentStats,
  useListAnnouncements,
  useListResults,
  useGetMyCourses,
  useListAssignments,
} from "@workspace/api-client-react";
import {
  BookOpen,
  ClipboardList,
  CheckSquare,
  Award,
  Bell,
  ArrowRight,
  Calendar,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Prog {
  count: number; earned: number; totalMax: number; percent: number; letter: string; points: number; gpa: number; passed: boolean; classification: string;
  breakdown?: { tests: number; assignments: number; exams: number };
  courseName?: string | null; courseId?: number;
}
interface ProgressResp { studentId: number; overall: Prog; perCourse: (Prog & { courseId: number; courseName: string | null })[]; }

export default function StudentDashboard() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ProgressResp | null>(null);
  useEffect(() => {
    apiFetch<ProgressResp>("/progress").then(setProgress).catch(() => setProgress(null));
  }, []);
  const { data: stats, isLoading } = useGetStudentStats();
  const { data: announcements } = useListAnnouncements({});
  const { data: results } = useListResults({});
  const { data: myCourses } = useGetMyCourses();
  const { data: assignments } = useListAssignments({});

  const firstName = user?.name?.split(" ")[0] ?? "Student";
  const upcomingAssignments = (assignments ?? [])
    .filter((a) => new Date(a.dueDate) >= new Date())
    .slice(0, 4);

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
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-emerald-100 backdrop-blur-xs">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Student Learning Portal
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back, {firstName}
              </h1>
              <p className="mt-1 text-sm text-emerald-100/80">
                Track your enrolled courses, upcoming deliverables, and verified results in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/student/courses">
                <Button
                  size="sm"
                  className="rounded-xl bg-white text-[#144d2b] hover:bg-emerald-50 font-semibold shadow-sm"
                >
                  Browse Courses <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </Link>
              <Link href="/student/assignments">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  View Assignments
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl border bg-card h-28 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Enrolled Courses"
              value={stats?.enrolledCourses ?? 0}
              icon={BookOpen}
              tone="emerald"
              subtitle="Active this semester"
            />
            <StatCard
              label="Pending Assignments"
              value={stats?.pendingAssignments ?? 0}
              icon={ClipboardList}
              tone="amber"
              subtitle="Awaiting submission"
            />
            <StatCard
              label="Submitted"
              value={stats?.completedAssignments ?? 0}
              icon={CheckSquare}
              tone="sky"
              subtitle="Completed tasks"
            />
            <StatCard
              label="Average Score"
              value={stats?.averageScore ?? 0}
              icon={Award}
              tone="violet"
              subtitle="Out of 100"
            />
          </div>
        )}

        {/* Progress Tracker */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="font-display text-base font-bold text-foreground">Progress Tracker</h2>
            </div>
            <Link href="/student/progress" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Full tracker <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {(() => {
            const p = progress?.overall;
            if (!p || p.count === 0) return <p className="text-sm text-muted-foreground">No graded tests, assignments or exams yet.</p>;
            return (
              <>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold">{p.letter}</span>
                  <span className="text-2xl font-semibold text-primary">{p.percent}%</span>
                  <span className="text-sm text-muted-foreground mb-1">GPA {p.gpa}/5 · {p.classification}</span>
                </div>
                <div className="mt-3 h-2.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${Math.min(100, p.percent)}%` }} />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {p.count} graded item(s) · tests {p.breakdown?.tests ?? 0} · assignments {p.breakdown?.assignments ?? 0} · exams {p.breakdown?.exams ?? 0} · {p.earned}/{p.totalMax} marks · {p.passed ? "Passing" : "Below pass mark"}
                </p>
                {(progress?.perCourse?.length ?? 0) > 0 && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {progress!.perCourse.slice(0, 3).map(c => (
                      <Link key={c.courseId} href={`/student/course/${c.courseId}/progress`} className="rounded-xl border bg-background/60 p-3 hover:border-primary/40 transition-colors">
                        <p className="text-xs text-muted-foreground line-clamp-1">{c.courseName ?? `Course ${c.courseId}`}</p>
                        <p className="mt-1 text-lg font-bold">{c.letter} <span className="text-sm font-medium text-primary">{c.percent}%</span></p>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>

        {/* Middle Row: My Courses & Upcoming Deadlines */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Enrolled Courses */}
          <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-foreground">My Courses</h2>
                <p className="text-xs text-muted-foreground">Currently enrolled classes</p>
              </div>
              <Link
                href="/student/courses"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                All courses <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {!myCourses || myCourses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">You are not enrolled in any courses yet.</p>
                <Link href="/student/courses">
                  <Button size="sm" variant="outline" className="mt-3 rounded-xl">
                    Explore Course Catalog
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {myCourses.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-border bg-background/60 p-3.5 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                        {c.code}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {c.enrollmentCount ?? 0} peers
                      </span>
                    </div>
                    <p className="font-semibold text-sm text-foreground line-clamp-1">{c.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {c.lecturerName ?? "Lecturer TBA"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Assignments */}
          <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-foreground">Upcoming Deadlines</h2>
                <p className="text-xs text-muted-foreground">Next assignments due</p>
              </div>
              <Link
                href="/student/assignments"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {upcomingAssignments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">No upcoming deadlines right now.</p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {upcomingAssignments.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{a.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{a.courseName}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300 shrink-0">
                      <Calendar className="h-3 w-3" />
                      {new Date(a.dueDate).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Bottom Row: Announcements & Results */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-foreground">Recent Announcements</h2>
              <Link
                href="/student/announcements"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                All notices <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {!announcements || announcements.length === 0 ? (
              <p className="text-sm text-muted-foreground">No announcements.</p>
            ) : (
              <ul className="space-y-3">
                {announcements.slice(0, 4).map((a) => (
                  <li
                    key={a.id}
                    className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/50 p-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Bell className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{a.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {a.courseName ?? "General"} · {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-foreground">My Results</h2>
              <Link
                href="/student/results"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Full transcript <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {!results || results.length === 0 ? (
              <p className="text-sm text-muted-foreground">No results yet.</p>
            ) : (
              <ul className="space-y-3">
                {results.slice(0, 5).map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-background/50 px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{r.courseName}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="font-mono text-[11px] text-muted-foreground">{r.courseCode}</span>
                        <div className="h-1.5 flex-1 max-w-[120px] overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${Math.min(r.score, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-primary/12 px-2 font-display text-xs font-bold text-primary">
                        {r.grade}
                      </span>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{r.score}/100</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
