import AppLayout from "@/components/layout/AppLayout";
import { useListResults } from "@workspace/api-client-react";
import { Award } from "lucide-react";

const gradeColors: Record<string, string> = {
  A: "bg-green-100 text-green-700",
  B: "bg-blue-100 text-blue-700",
  C: "bg-yellow-100 text-yellow-700",
  D: "bg-orange-100 text-orange-700",
  F: "bg-red-100 text-red-700",
};

export default function StudentResults() {
  const { data: results, isLoading } = useListResults({});

  const averageScore = results && results.length > 0
    ? (results.reduce((sum, r) => sum + r.score, 0) / results.length).toFixed(1)
    : null;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Results</h1>
            <p className="text-sm text-muted-foreground mt-1">View your academic results and grades</p>
          </div>
          {averageScore && (
            <div className="rounded-xl border bg-white px-5 py-3 shadow-sm text-center">
              <p className="text-2xl font-bold text-primary">{averageScore}</p>
              <p className="text-xs text-muted-foreground">Average Score</p>
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-white shadow-sm overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading results...</div>
          ) : (results ?? []).length === 0 ? (
            <div className="p-12 text-center">
              <Award className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No results recorded yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Your lecturer will enter results after assessments.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Course</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Code</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Score</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Grade</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(results ?? []).map(r => (
                  <tr key={r.id} className="hover:bg-gray-50" data-testid={`row-result-${r.id}`}>
                    <td className="px-4 py-3 font-medium">{r.courseName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.courseCode}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 rounded-full bg-gray-100">
                          <div
                            className="h-1.5 rounded-full bg-primary"
                            style={{ width: `${Math.min(r.score, 100)}%` }}
                          />
                        </div>
                        <span className="font-medium">{r.score}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${gradeColors[r.grade] ?? "bg-gray-100 text-gray-700"}`}>
                        {r.grade}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
