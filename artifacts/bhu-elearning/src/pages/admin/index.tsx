import { Link } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { StatCard } from "@/components/shared/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { useGetAdminStats, useListAnnouncements } from "@workspace/api-client-react";
import {
  Users,
  BookOpen,
  FileText,
  Bell,
  UserCheck,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = useGetAdminStats();
  const { data: announcements } = useListAnnouncements({});

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Admin Overview Hero */}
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
                <ShieldCheck className="h-3 w-3 text-amber-300" />
                System Administration
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Admin Dashboard
              </h1>
              <p className="mt-1 text-sm text-emerald-100/80">
                Signed in as {user?.name ?? "Administrator"} · Full oversight of Bingham University E-Learning.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/admin/users">
                <Button
                  size="sm"
                  className="rounded-xl bg-white text-[#144d2b] hover:bg-emerald-50 font-semibold shadow-sm"
                >
                  Manage Users <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </Link>
              <Link href="/admin/announcements">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  Post Announcement
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl border bg-card h-28 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              label="Total Students"
              value={stats?.totalStudents ?? 0}
              icon={GraduationCap}
              tone="sky"
              subtitle="Registered learners"
              testId="stat-total-students"
            />
            <StatCard
              label="Total Lecturers"
              value={stats?.totalLecturers ?? 0}
              icon={Users}
              tone="violet"
              subtitle="Faculty accounts"
              testId="stat-total-lecturers"
            />
            <StatCard
              label="Total Courses"
              value={stats?.totalCourses ?? 0}
              icon={BookOpen}
              tone="emerald"
              subtitle="Active catalog"
              testId="stat-total-courses"
            />
            <StatCard
              label="Submissions"
              value={stats?.totalSubmissions ?? 0}
              icon={FileText}
              tone="amber"
              subtitle="Assignments received"
              testId="stat-submissions"
            />
            <StatCard
              label="Announcements"
              value={stats?.totalAnnouncements ?? 0}
              icon={Bell}
              tone="rose"
              subtitle="Published notices"
              testId="stat-announcements"
            />
            <StatCard
              label="Active Users"
              value={stats?.activeUsers ?? 0}
              icon={UserCheck}
              tone="emerald"
              subtitle="Enabled accounts"
              testId="stat-active-users"
            />
          </div>
        )}

        {/* Recent Announcements */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-foreground">Recent Announcements</h2>
            <Link
              href="/admin/announcements"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Manage all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {!announcements || announcements.length === 0 ? (
            <p className="text-sm text-muted-foreground">No announcements yet.</p>
          ) : (
            <ul className="space-y-3">
              {announcements.slice(0, 5).map((a) => (
                <li
                  key={a.id}
                  className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/50 p-3.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {a.createdByName} · {a.courseName ?? "General"} ·{" "}
                      {new Date(a.createdAt).toLocaleDateString()}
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
