import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { useListAnnouncements } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Bell, Globe, BookOpen, Search } from "lucide-react";

export default function StudentAnnouncements() {
  const { data: announcements, isLoading } = useListAnnouncements({});
  const [search, setSearch] = useState("");

  const filtered = (announcements ?? []).filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q) ||
      (a.courseName ?? "").toLowerCase().includes(q)
    );
  });

  const general = filtered.filter((a) => !a.courseId);
  const courseSpecific = filtered.filter((a) => a.courseId);

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Announcements"
          description="Official university notices and updates from your course lecturers"
          badge={`${(announcements ?? []).length} Notices`}
        />

        <div className="relative max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search announcements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-xl bg-card"
          />
        </div>

        {isLoading ? (
          <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
            Loading announcements...
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No announcements found"
            description="Check back later for campus updates and course notices."
          />
        ) : (
          <div className="space-y-8">
            {general.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="h-4 w-4 text-primary" />
                  <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    University-Wide Notices
                  </h2>
                </div>
                <div className="space-y-3">
                  {general.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/25"
                      data-testid={`card-announcement-${a.id}`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <Bell className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base font-bold text-foreground">
                            {a.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                            {a.content}
                          </p>
                          <p className="text-xs text-muted-foreground mt-3">
                            Posted by <span className="font-medium text-foreground">{a.createdByName}</span> ·{" "}
                            {new Date(a.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {courseSpecific.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="h-4 w-4 text-sky-500" />
                  <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    Course Announcements
                  </h2>
                </div>
                <div className="space-y-3">
                  {courseSpecific.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-sky-500/30"
                      data-testid={`card-course-announcement-${a.id}`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                          <Bell className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-display text-base font-bold text-foreground">
                              {a.title}
                            </h3>
                            <span className="inline-flex items-center rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 px-2.5 py-0.5 text-xs font-semibold">
                              {a.courseName}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                            {a.content}
                          </p>
                          <p className="text-xs text-muted-foreground mt-3">
                            Posted by <span className="font-medium text-foreground">{a.createdByName}</span> ·{" "}
                            {new Date(a.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
