import AppLayout from "@/components/layout/AppLayout";
import { useListAnnouncements } from "@workspace/api-client-react";
import { Bell, Globe, BookOpen } from "lucide-react";

export default function StudentAnnouncements() {
  const { data: announcements, isLoading } = useListAnnouncements({});

  const general = (announcements ?? []).filter(a => !a.courseId);
  const courseSpecific = (announcements ?? []).filter(a => a.courseId);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Announcements</h1>
          <p className="text-sm text-muted-foreground mt-1">Stay updated with the latest announcements</p>
        </div>

        {isLoading ? (
          <div className="rounded-xl border bg-white p-8 text-center text-muted-foreground">Loading...</div>
        ) : (announcements ?? []).length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No announcements yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {general.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">General</h2>
                </div>
                <div className="space-y-3">
                  {general.map(a => (
                    <div key={a.id} className="rounded-xl border bg-white p-5 shadow-sm" data-testid={`card-announcement-${a.id}`}>
                      <div className="flex items-start gap-3">
                        <Bell className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-semibold">{a.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{a.content}</p>
                          <p className="text-xs text-muted-foreground mt-2">By {a.createdByName} · {new Date(a.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {courseSpecific.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="h-4 w-4 text-blue-500" />
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Course Announcements</h2>
                </div>
                <div className="space-y-3">
                  {courseSpecific.map(a => (
                    <div key={a.id} className="rounded-xl border bg-white p-5 shadow-sm" data-testid={`card-course-announcement-${a.id}`}>
                      <div className="flex items-start gap-3">
                        <Bell className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold">{a.title}</h3>
                            <span className="inline-flex items-center rounded-full bg-blue-100 text-blue-700 px-2 py-0.5 text-xs font-medium">{a.courseName}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{a.content}</p>
                          <p className="text-xs text-muted-foreground mt-2">By {a.createdByName} · {new Date(a.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
