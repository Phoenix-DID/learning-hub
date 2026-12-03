import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useListAnnouncements,
  useCreateAnnouncement,
  useDeleteAnnouncement,
  useListCourses,
  getListAnnouncementsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, Plus, Trash2 } from "lucide-react";

const schema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  courseId: z.string().optional(),
});
type AForm = z.infer<typeof schema>;

export default function AdminAnnouncements() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: announcements, isLoading } = useListAnnouncements({});
  const { data: courses } = useListCourses();
  const createAnnouncement = useCreateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();
  const [open, setOpen] = useState(false);

  const form = useForm<AForm>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", content: "", courseId: "none" },
  });

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() });
  }

  function onCreate(data: AForm) {
    const courseId = data.courseId && data.courseId !== "none" ? parseInt(data.courseId) : null;
    createAnnouncement.mutate(
      { data: { title: data.title, content: data.content, courseId } },
      {
        onSuccess: () => {
          toast({ title: "Announcement created" });
          setOpen(false);
          form.reset();
          invalidate();
        },
        onError: () => toast({ title: "Error", variant: "destructive" }),
      }
    );
  }

  function onDelete(id: number) {
    if (!confirm("Delete announcement?")) return;
    deleteAnnouncement.mutate({ id }, { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); } });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Announcements"
          description="Publish university-wide notices and manage course announcements"
          badge={`${(announcements ?? []).length} Notices`}
          actions={
            <Button onClick={() => setOpen(true)} className="rounded-xl" data-testid="button-create-announcement">
              <Plus className="h-4 w-4 mr-2" /> New Announcement
            </Button>
          }
        />

        <div className="space-y-3">
          {isLoading ? (
            <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">Loading...</div>
          ) : (announcements ?? []).length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No announcements yet"
              description="Broadcast your first general or course-specific notice to the campus."
              action={
                <Button onClick={() => setOpen(true)} className="rounded-xl">
                  <Plus className="h-4 w-4 mr-2" /> Post Announcement
                </Button>
              }
            />
          ) : (
            (announcements ?? []).map((a) => (
              <div
                key={a.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-start justify-between gap-4 hover:border-primary/25 transition-colors"
                data-testid={`card-announcement-${a.id}`}
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-base font-bold text-foreground">{a.title}</h3>
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {a.courseName ? a.courseName : "General"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{a.content}</p>
                    <p className="text-xs text-muted-foreground mt-2.5">
                      By <span className="font-medium text-foreground">{a.createdByName}</span> ·{" "}
                      {new Date(a.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onDelete(a.id)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0 transition-colors cursor-pointer"
                  data-testid={`button-delete-announcement-${a.id}`}
                  aria-label="Delete announcement"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">New Announcement</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Announcement title" className="rounded-xl" data-testid="input-title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Announcement content..."
                        rows={4}
                        className="rounded-xl"
                        data-testid="input-content"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target (optional)</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl" data-testid="select-course">
                          <SelectValue placeholder="General (all users)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">General (all users)</SelectItem>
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
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={createAnnouncement.isPending} className="rounded-xl" data-testid="button-submit">
                  {createAnnouncement.isPending ? "Posting..." : "Post Announcement"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
