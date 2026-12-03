import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { useListMaterials } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Download, FileText, ExternalLink, Search, Video, Link2, File } from "lucide-react";

const fileTypeStyles: Record<string, { badge: string; icon: React.ElementType }> = {
  pdf: { badge: "bg-rose-500/12 text-rose-700 dark:text-rose-300", icon: FileText },
  doc: { badge: "bg-sky-500/12 text-sky-700 dark:text-sky-300", icon: FileText },
  video: { badge: "bg-violet-500/12 text-violet-700 dark:text-violet-300", icon: Video },
  link: { badge: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300", icon: Link2 },
  other: { badge: "bg-muted text-muted-foreground", icon: File },
};

export default function StudentMaterials() {
  const { data: materials, isLoading } = useListMaterials({});
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filtered = (materials ?? []).filter((m) => {
    if (typeFilter !== "all" && m.fileType !== typeFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.title.toLowerCase().includes(q) ||
      (m.courseName ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Course Materials"
          description="Download lecture notes, slides, and study resources from your enrolled courses"
          badge={`${(materials ?? []).length} Files`}
        />

        {/* Search & Filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search materials or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-xl bg-card"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["all", "pdf", "doc", "video", "link", "other"].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold uppercase transition-colors cursor-pointer ${
                  typeFilter === t
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Loading materials...</div>
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Download}
                title="No materials found"
                description={
                  (materials ?? []).length === 0
                    ? "Enroll in courses to see lecture materials and resources here."
                    : "No resources match your current search or filter."
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((m) => {
                const style = fileTypeStyles[m.fileType] ?? fileTypeStyles.other;
                const Icon = style.icon;
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-muted/40 transition-colors"
                    data-testid={`row-material-${m.id}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{m.title}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs text-muted-foreground">{m.courseName}</span>
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${style.badge}`}
                          >
                            {m.fileType}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            · {new Date(m.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <a
                      href={m.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-primary hover:border-primary/40 hover:bg-primary/5 transition-colors"
                      data-testid={`button-download-${m.id}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Open Resource
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
