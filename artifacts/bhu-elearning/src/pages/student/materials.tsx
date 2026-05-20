import AppLayout from "@/components/layout/AppLayout";
import { useListMaterials } from "@workspace/api-client-react";
import { Download, FileText, ExternalLink } from "lucide-react";

const fileTypeColors: Record<string, string> = {
  pdf: "bg-red-100 text-red-700",
  doc: "bg-blue-100 text-blue-700",
  video: "bg-purple-100 text-purple-700",
  link: "bg-green-100 text-green-700",
  other: "bg-gray-100 text-gray-700",
};

export default function StudentMaterials() {
  const { data: materials, isLoading } = useListMaterials({});

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Course Materials</h1>
          <p className="text-sm text-muted-foreground mt-1">Download materials from your enrolled courses</p>
        </div>

        <div className="rounded-xl border bg-white shadow-sm">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading materials...</div>
          ) : (materials ?? []).length === 0 ? (
            <div className="p-12 text-center">
              <Download className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No materials available for your enrolled courses.</p>
              <p className="text-xs text-muted-foreground mt-1">Enroll in courses to see their materials here.</p>
            </div>
          ) : (
            <div className="divide-y">
              {(materials ?? []).map(m => (
                <div key={m.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors" data-testid={`row-material-${m.id}`}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{m.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{m.courseName}</span>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${fileTypeColors[m.fileType] ?? fileTypeColors.other}`}>
                          {m.fileType.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5 transition-colors"
                    data-testid={`button-download-${m.id}`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Open
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
