import AppLayout from "@/components/layout/AppLayout";
import { useGetStudentStats, useListAnnouncements, useListResults } from "@workspace/api-client-react";
import { BookOpen, ClipboardList, CheckSquare, Award, Bell } from "lucide-react";

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4">
      <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { data: stats, isLoading } = useGetStudentStats();
  const { data: announcements } = useListAnnouncements({});
  const { data: results } = useListResults({});

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Student Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome to your learning portal</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="rounded-xl border bg-white h-24 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Enrolled Courses" value={stats?.enrolledCourses ?? 0} icon={BookOpen} color="bg-primary" />
            <StatCard label="Pending Assignments" value={stats?.pendingAssignments ?? 0} icon={ClipboardList} color="bg-orange-500" />
            <StatCard label="Submitted" value={stats?.completedAssignments ?? 0} icon={CheckSquare} color="bg-blue-500" />
            <StatCard label="Average Score" value={stats?.averageScore ?? 0} icon={Award} color="bg-purple-500" />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold mb-4">Recent Announcements</h2>
            {!announcements || announcements.length === 0 ? (
              <p className="text-sm text-muted-foreground">No announcements.</p>
            ) : (
              <ul className="space-y-3">
                {announcements.slice(0, 4).map(a => (
                  <li key={a.id} className="flex items-start gap-3 border-b last:border-0 pb-3 last:pb-0">
                    <Bell className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{a.courseName ?? "General"} · {new Date(a.createdAt).toLocaleDateString()}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold mb-4">My Results</h2>
            {!results || results.length === 0 ? (
              <p className="text-sm text-muted-foreground">No results yet.</p>
            ) : (
              <ul className="space-y-2">
                {results.slice(0, 5).map(r => (
                  <li key={r.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{r.courseName}</p>
                      <p className="text-xs text-muted-foreground">{r.courseCode}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{r.grade}</p>
                      <p className="text-xs text-muted-foreground">{r.score}/100</p>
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
