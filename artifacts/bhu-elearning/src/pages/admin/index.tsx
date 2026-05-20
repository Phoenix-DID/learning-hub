import AppLayout from "@/components/layout/AppLayout";
import { useGetAdminStats, useListAnnouncements } from "@workspace/api-client-react";
import { Users, BookOpen, FileText, Bell, UserCheck, GraduationCap } from "lucide-react";

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number | string; icon: React.ElementType; color: string }) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
      <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetAdminStats();
  const { data: announcements } = useListAnnouncements({});

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome to BHU E-Learning Administration</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl border bg-white p-5 h-24 animate-pulse bg-gray-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard label="Total Students" value={stats?.totalStudents ?? 0} icon={GraduationCap} color="bg-blue-500" />
            <StatCard label="Total Lecturers" value={stats?.totalLecturers ?? 0} icon={Users} color="bg-purple-500" />
            <StatCard label="Total Courses" value={stats?.totalCourses ?? 0} icon={BookOpen} color="bg-primary" />
            <StatCard label="Submissions" value={stats?.totalSubmissions ?? 0} icon={FileText} color="bg-orange-500" />
            <StatCard label="Announcements" value={stats?.totalAnnouncements ?? 0} icon={Bell} color="bg-pink-500" />
            <StatCard label="Active Users" value={stats?.activeUsers ?? 0} icon={UserCheck} color="bg-emerald-500" />
          </div>
        )}

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold mb-4">Recent Announcements</h2>
          {!announcements || announcements.length === 0 ? (
            <p className="text-sm text-muted-foreground">No announcements yet.</p>
          ) : (
            <ul className="space-y-3">
              {announcements.slice(0, 5).map(a => (
                <li key={a.id} className="flex items-start gap-3 border-b last:border-0 pb-3 last:pb-0">
                  <Bell className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {a.createdByName} · {a.courseName ?? "General"} · {new Date(a.createdAt).toLocaleDateString()}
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
