import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { useListResults } from "@workspace/api-client-react";
import { Award, TrendingUp, BookOpen } from "lucide-react";

const gradeColors: Record<string, string> = {
  A: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  B: "bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25",
  C: "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  D: "bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/25",
  F: "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25",
};

export default function StudentResults() {
  const { data: results, isLoading } = useListResults({});

  const list = results ?? [];
  const averageScore =
    list.length > 0
      ? (list.reduce((sum, r) => sum + r.score, 0) / list.length).toFixed(1)
      : null;

  const highestScore =
    list.length > 0 ? Math.max(...list.map((r) => r.score)) : null;

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="My Results"
          description="View your verified course scores, letter grades, and academic performance"
        />

        {list.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Average Score
                </p>
                <p className="mt-1.5 font-display text-3xl font-extrabold text-primary">
                  {averageScore}%
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Highest Score
                </p>
                <p className="mt-1.5 font-display text-3xl font-extrabold text-foreground">
                  {highestScore}%
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Award className="h-5 w-5" />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Graded Courses
                </p>
                <p className="mt-1.5 font-display text-3xl font-extrabold text-foreground">
                  {list.length}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Loading results...</div>
          ) : list.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Award}
                title="No results recorded yet"
                description="Your lecturer will publish your course scores and grades here after assessments."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Course
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Code
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Score
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Grade
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Recorded
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {list.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-muted/30 transition-colors"
                      data-testid={`row-result-${r.id}`}
                    >
                      <td className="px-5 py-4 font-semibold text-foreground">{r.courseName}</td>
                      <td className="px-5 py-4 font-mono text-xs text-muted-foreground">
                        {r.courseCode}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-28 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-500"
                              style={{ width: `${Math.min(r.score, 100)}%` }}
                            />
                          </div>
                          <span className="font-mono font-semibold text-foreground">{r.score}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 font-display text-xs font-bold ${
                            gradeColors[r.grade] ?? "bg-muted text-foreground border-border"
                          }`}
                        >
                          {r.grade}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
