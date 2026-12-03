import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useListMaterials,
  useCreateMaterial,
  useDeleteMaterial,
  useGetMyCourses,
  getListMaterialsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Plus, Trash2, ExternalLink } from "lucide-react";

const schema = z.object({
  courseId: z.string().min(1, "Select a course"),
  title: z.string().min(1),
  fileUrl: z.string().url("Enter a valid URL"),
  fileType: z.string().min(1, "Select a file type"),
});
type MForm = z.infer<typeof schema>;

const fileTypeIcons: Record<string, string> = {
  pdf: "PDF",
  doc: "DOC",
  video: "VID",
  link: "URL",
  other: "FILE",
};

export default function LecturerMaterials() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: materials, isLoading } = useListMaterials({});
  const { data: courses } = useGetMyCourses();
  const createMaterial = useCreateMaterial();
  const deleteMaterial = useDeleteMaterial();
  const [open, setOpen] = useState(false);

  const form = useForm<MForm>({
    resolver: zodResolver(schema),
    defaultValues: { courseId: "", title: "", fileUrl: "", fileType: "pdf" },
  });

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListMaterialsQueryKey() });
  }

  function onCreate(data: MForm) {
    createMaterial.mutate(
      {
        data: {
          courseId: parseInt(data.courseId),
          title: data.title,
          fileUrl: data.fileUrl,
          fileType: data.fileType,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Material uploaded" });
          setOpen(false);
          form.reset();
          invalidate();
        },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      }
    );
  }

  function onDelete(id: number) {
    if (!confirm("Delete material?")) return;
    deleteMaterial.mutate({ id }, { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); } });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Course Materials"
          description="Upload and organize lecture notes, slides, and links for your students"
          badge={`${(materials ?? []).length} Files`}
          actions={
            <Button onClick={() => setOpen(true)} className="rounded-xl" data-testid="button-upload-material">
              <Plus className="h-4 w-4 mr-2" /> Upload Material
            </Button>
          }
        />

        <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Loading materials...</div>
          ) : (materials ?? []).length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Upload}
                title="No materials uploaded yet"
                description="Share lecture notes, PDFs, or reference links with students in your courses."
                action={
                  <Button onClick={() => setOpen(true)} className="rounded-xl">
                    <Plus className="h-4 w-4 mr-2" /> Upload Material
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {(materials ?? []).map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-muted/40 transition-colors"
                  data-testid={`row-material-${m.id}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-mono text-xs font-bold">
                      {fileTypeIcons[m.fileType] ?? "FILE"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">{m.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {m.courseName} · {new Date(m.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <a
                      href={m.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-primary hover:border-primary/40 hover:bg-primary/5 transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View
                    </a>
                    <button
                      onClick={() => onDelete(m.id)}
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                      data-testid={`button-delete-${m.id}`}
                      aria-label="Delete material"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Upload Material</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl" data-testid="select-course">
                          <SelectValue placeholder="Select course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(courses ?? []).map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>
                            {c.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Material title" className="rounded-xl" data-testid="input-title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fileUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>File URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://..." className="rounded-xl" data-testid="input-url" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fileType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>File Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl" data-testid="select-type">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="pdf">PDF</SelectItem>
                        <SelectItem value="doc">Document</SelectItem>
                        <SelectItem value="video">Video</SelectItem>
                        <SelectItem value="link">Link</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={createMaterial.isPending} className="rounded-xl" data-testid="button-submit">
                  {createMaterial.isPending ? "Uploading..." : "Upload"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
